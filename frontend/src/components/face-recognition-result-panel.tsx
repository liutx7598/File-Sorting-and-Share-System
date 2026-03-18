import FaceRetouchingNaturalRoundedIcon from '@mui/icons-material/FaceRetouchingNaturalRounded';
import { Card, CardContent, LinearProgress, Stack, Typography } from '@mui/material';
import type { FaceResult, Photo } from '../types';

function FaceRow({ face, names }: { face: FaceResult; names: string[] }) {
  const personName = face.matchedPersonId ? names[0] ?? `人员 ${face.matchedPersonId}` : '待确认';
  return (
    <Stack spacing={0.75}>
      <Stack direction="row" justifyContent="space-between">
        <Typography variant="body2">{personName}</Typography>
        <Typography variant="body2" color="text.secondary">
          {(face.similarityScore * 100).toFixed(0)}%
        </Typography>
      </Stack>
      <LinearProgress variant="determinate" value={face.similarityScore * 100} />
    </Stack>
  );
}

export function FaceRecognitionResultPanel({ photo }: { photo: Photo }) {
  return (
    <Card>
      <CardContent>
        <Stack spacing={2}>
          <Stack direction="row" spacing={1} alignItems="center">
            <FaceRetouchingNaturalRoundedIcon color="primary" />
            <Typography variant="h6">AI 人脸识别结果</Typography>
          </Stack>
          {photo.faces.map((face, index) => (
            <FaceRow key={`${photo.id}-${index}`} face={face} names={photo.recognizedPeopleNames} />
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}
