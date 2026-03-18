import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { resolvePhotoLocalPath } from '../../common/local-asset-paths';
import { MockDatabaseService } from '../../database/mock-database.service';

interface RecognitionScriptResult {
  modelRepo: string;
  galleryCount: number;
  photoCount: number;
  results: Array<{
    photoId: number;
    fileName: string;
    faces: Array<{
      box: { x: number; y: number; width: number; height: number };
      matchedPersonId: number | null;
      similarity: number;
      status: 'MATCHED' | 'PENDING';
    }>;
    recognizedPersonIds: number[];
    pendingPersonIds: number[];
  }>;
}

@Injectable()
export class LocalFaceRecognitionService {
  constructor(private readonly db: MockDatabaseService) {}

  async recognizeAlbum(albumId: number) {
    const album = this.db.getAlbumById(albumId);
    if (!album) {
      throw new InternalServerErrorException('目标相册不存在');
    }

    const galleryInputs = this.db.persons
      .filter((person) => person.status === 'ACTIVE')
      .flatMap((person) =>
        person.samplePhotos
          .map((sampleUrl, sampleIndex) => ({
            personId: person.id,
            sampleIndex,
            localPath: resolvePhotoLocalPath(sampleUrl),
          }))
          .filter(
            (
              sample,
            ): sample is {
              personId: number;
              sampleIndex: number;
              localPath: string;
            } => Boolean(sample.localPath && existsSync(sample.localPath)),
          )
          .map((sample) => ({
            personId: sample.personId,
            sampleIndex: sample.sampleIndex,
            fileName: basename(sample.localPath),
            localPath: sample.localPath,
          })),
      );

    if (!galleryInputs.length) {
      throw new InternalServerErrorException('未找到可用于识别的员工底库样本');
    }

    const photoInputs = this.db
      .getPhotosByAlbumId(albumId)
      .map((photo) => ({
        photoId: photo.id,
        fileName: photo.fileName,
        localPath: resolvePhotoLocalPath(photo.fileUrl),
      }))
      .filter(
        (
          photo,
        ): photo is {
          photoId: number;
          fileName: string;
          localPath: string;
        } => Boolean(photo.localPath && existsSync(photo.localPath)),
      );

    if (!photoInputs.length) {
      throw new InternalServerErrorException('当前相册没有可用于本地识别的照片文件');
    }

    const scriptResult = await this.runRecognitionScript({
      gallery: galleryInputs,
      photos: photoInputs,
    });

    const updatedPhotos = this.db.applyRecognitionResults(albumId, scriptResult.results);

    return {
      albumId,
      albumName: album.name,
      modelRepo: scriptResult.modelRepo,
      galleryCount: scriptResult.galleryCount,
      photoCount: scriptResult.photoCount,
      updatedPhotoCount: updatedPhotos.length,
      matchedPhotoCount: updatedPhotos.filter((photo) => photo.recognizedPeople.length > 0).length,
      faceCount: scriptResult.results.reduce((sum, item) => sum + item.faces.length, 0),
      matchedFaceCount: scriptResult.results.reduce(
        (sum, item) => sum + item.faces.filter((face) => face.status === 'MATCHED').length,
        0,
      ),
      updatedPhotos,
    };
  }

  private runRecognitionScript(input: {
    gallery: Array<{ personId: number; sampleIndex: number; fileName: string; localPath: string }>;
    photos: Array<{ photoId: number; fileName: string; localPath: string }>;
  }) {
    const scriptPath = resolve(process.cwd(), 'python', 'face_recognition_runner.py');
    const modelDir = resolve(process.cwd(), 'models', 'arcface');
    mkdirSync(modelDir, { recursive: true });

    const tempDir = mkdtempSync(join(tmpdir(), 'photo-recognition-'));
    const configPath = join(tempDir, 'config.json');
    writeFileSync(
      configPath,
      JSON.stringify(
        {
          gallery: input.gallery,
          photos: input.photos,
          modelDir,
          matchThreshold: 0.34,
          candidateThreshold: 0.24,
        },
        null,
        2,
      ),
      'utf-8',
    );

    return new Promise<RecognitionScriptResult>((resolvePromise, rejectPromise) => {
      execFile(
        'python',
        ['-X', 'utf8', scriptPath, '--config', configPath],
        {
          timeout: 10 * 60 * 1000,
          maxBuffer: 20 * 1024 * 1024,
          encoding: 'utf8',
          env: {
            ...process.env,
            PYTHONIOENCODING: 'utf-8',
          },
        },
        (error, stdout, stderr) => {
          rmSync(tempDir, { recursive: true, force: true });

          if (error) {
            rejectPromise(
              new InternalServerErrorException(
                `本地识别脚本执行失败: ${stderr || error.message}`,
              ),
            );
            return;
          }

          try {
            resolvePromise(JSON.parse(stdout.trim()) as RecognitionScriptResult);
          } catch (parseError) {
            rejectPromise(
              new InternalServerErrorException(
                `无法解析识别结果: ${stderr || stdout || String(parseError)}`,
              ),
            );
          }
        },
      );
    });
  }
}
