import argparse
import json
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort
from huggingface_hub import hf_hub_download


MODEL_REPO = "onnx-community/arcface-onnx"
MODEL_FILE = "arcface.onnx"


def ensure_model(model_dir: Path) -> Path:
    model_dir.mkdir(parents=True, exist_ok=True)
    model_path = model_dir / MODEL_FILE
    if model_path.exists():
        return model_path

    downloaded = hf_hub_download(
        repo_id=MODEL_REPO,
        filename=MODEL_FILE,
        local_dir=str(model_dir),
        local_dir_use_symlinks=False,
    )
    return Path(downloaded)


def load_image(path: str):
    return cv2.imdecode(np.fromfile(path, dtype=np.uint8), cv2.IMREAD_COLOR)


def build_detector():
    cascade_path = Path(cv2.data.haarcascades) / "haarcascade_frontalface_default.xml"
    detector = cv2.CascadeClassifier(str(cascade_path))
    if detector.empty():
        raise RuntimeError(f"Failed to load face detector: {cascade_path}")
    return detector


def detect_faces(image, detector):
    if image is None:
        return []

    height, width = image.shape[:2]
    scale = 1.0
    max_side = max(height, width)
    resized = image
    if max_side > 1600:
        scale = 1600.0 / max_side
        resized = cv2.resize(image, (int(width * scale), int(height * scale)))

    gray = cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY)
    faces = detector.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(36, 36),
    )

    results = []
    for x, y, w, h in faces:
        results.append(
            (
                int(x / scale),
                int(y / scale),
                int(w / scale),
                int(h / scale),
            )
        )

    return results


def expand_square_box(box, width, height, pad_ratio=0.25):
    x, y, w, h = box
    size = int(max(w, h) * (1 + pad_ratio * 2))
    cx = x + w / 2
    cy = y + h / 2
    x1 = max(0, int(cx - size / 2))
    y1 = max(0, int(cy - size / 2))
    x2 = min(width, x1 + size)
    y2 = min(height, y1 + size)
    x1 = max(0, x2 - size)
    y1 = max(0, y2 - size)
    return x1, y1, x2 - x1, y2 - y1


def preprocess_face(image, box):
    x, y, w, h = box
    face = image[y : y + h, x : x + w]
    if face.size == 0:
        return None

    face = cv2.cvtColor(face, cv2.COLOR_BGR2RGB)
    face = cv2.resize(face, (112, 112))
    face = (face.astype(np.float32) - 127.5) / 128.0
    return np.expand_dims(face, axis=0)


def normalized_embedding(session, input_name, output_name, face_tensor):
    embedding = session.run([output_name], {input_name: face_tensor})[0][0]
    norm = np.linalg.norm(embedding)
    if norm == 0:
        return embedding
    return embedding / norm


def percent_box(box, width, height):
    x, y, w, h = box
    return {
        "x": round(x * 100 / width, 2),
        "y": round(y * 100 / height, 2),
        "width": round(w * 100 / width, 2),
        "height": round(h * 100 / height, 2),
    }


def build_gallery(session, input_name, output_name, detector, gallery_entries):
    gallery = []

    for entry in gallery_entries:
        image = load_image(entry["localPath"])
        if image is None:
            continue

        height, width = image.shape[:2]
        boxes = detect_faces(image, detector)
        if not boxes:
            boxes = [(0, 0, width, height)]

        box = max(boxes, key=lambda item: item[2] * item[3])
        box = expand_square_box(box, width, height, 0.18)
        tensor = preprocess_face(image, box)
        if tensor is None:
            continue

        embedding = normalized_embedding(session, input_name, output_name, tensor)
        gallery.append(
            {
                "personId": entry["personId"],
                "sampleIndex": entry.get("sampleIndex", 0),
                "fileName": entry["fileName"],
                "embedding": embedding,
            }
        )

    return gallery


def recognize_photos(
    session,
    input_name,
    output_name,
    detector,
    gallery,
    photos,
    match_threshold,
    candidate_threshold,
):
    gallery_matrix = (
        np.stack([item["embedding"] for item in gallery])
        if gallery
        else np.empty((0, 512), dtype=np.float32)
    )
    gallery_person_ids = [item["personId"] for item in gallery]
    results = []

    for photo in photos:
        image = load_image(photo["localPath"])
        if image is None:
            results.append(
                {
                    "photoId": photo["photoId"],
                    "fileName": photo["fileName"],
                    "faces": [],
                    "recognizedPersonIds": [],
                    "pendingPersonIds": [],
                }
            )
            continue

        height, width = image.shape[:2]
        boxes = detect_faces(image, detector)
        photo_faces = []
        recognized_person_ids = []
        pending_person_ids = []

        for raw_box in boxes:
            box = expand_square_box(raw_box, width, height, 0.22)
            tensor = preprocess_face(image, box)
            if tensor is None:
                continue

            embedding = normalized_embedding(session, input_name, output_name, tensor)
            matched_person_id = None
            similarity = 0.0
            status = "PENDING"

            if gallery_matrix.size:
                similarities = np.dot(gallery_matrix, embedding)
                best_index = int(np.argmax(similarities))
                similarity = float(similarities[best_index])
                candidate_person_id = gallery_person_ids[best_index]

                if similarity >= match_threshold:
                    matched_person_id = candidate_person_id
                    status = "MATCHED"
                    recognized_person_ids.append(candidate_person_id)
                elif similarity >= candidate_threshold:
                    matched_person_id = candidate_person_id
                    status = "PENDING"
                    pending_person_ids.append(candidate_person_id)

            photo_faces.append(
                {
                    "box": percent_box(box, width, height),
                    "matchedPersonId": matched_person_id,
                    "similarity": round(similarity, 4),
                    "status": status,
                }
            )

        results.append(
            {
                "photoId": photo["photoId"],
                "fileName": photo["fileName"],
                "faces": photo_faces,
                "recognizedPersonIds": sorted(set(recognized_person_ids)),
                "pendingPersonIds": sorted(set(pending_person_ids)),
            }
        )

    return results


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", required=True)
    args = parser.parse_args()

    with open(args.config, "r", encoding="utf-8") as file:
        config = json.load(file)

    model_dir = Path(config["modelDir"])
    model_path = ensure_model(model_dir)
    detector = build_detector()
    session = ort.InferenceSession(str(model_path), providers=["CPUExecutionProvider"])
    input_name = session.get_inputs()[0].name
    output_name = session.get_outputs()[0].name

    gallery = build_gallery(
        session,
        input_name,
        output_name,
        detector,
        config.get("gallery", []),
    )
    if not gallery:
        raise RuntimeError("No employee gallery embeddings were created.")

    photo_results = recognize_photos(
        session,
        input_name,
        output_name,
        detector,
        gallery,
        config["photos"],
        config.get("matchThreshold", 0.34),
        config.get("candidateThreshold", 0.24),
    )

    payload = {
        "modelRepo": MODEL_REPO,
        "galleryCount": len(gallery),
        "photoCount": len(photo_results),
        "results": photo_results,
    }
    print(json.dumps(payload, ensure_ascii=False))


if __name__ == "__main__":
    main()
