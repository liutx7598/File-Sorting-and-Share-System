import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { useParams } from 'react-router-dom';
import { platformApi } from '../api/services';
import { FaceRecognitionResultPanel } from '../components/face-recognition-result-panel';
import { PageContainer } from '../components/page-container';
import { TagChipGroup } from '../components/tag-chip-group';
import { formatDate, formatFileSize } from '../utils/format';

export function PhotoDetailPage() {
  const { id } = useParams();
  const photoId = Number(id);

  const { data: photo } = useQuery({
    queryKey: ['photo', photoId],
    queryFn: () => platformApi.getPhoto(photoId),
    enabled: Number.isFinite(photoId),
  });
  const { data: aiResult } = useQuery({
    queryKey: ['photo-ai-tag', photoId],
    queryFn: () => platformApi.tagPhoto(photoId),
    enabled: Number.isFinite(photoId),
  });

  if (!photo) {
    return <PageContainer title="照片详情" subtitle="正在加载照片详情..." actions={null}><div /></PageContainer>;
  }

  return (
    <PageContainer
      title="照片详情"
      subtitle="查看原图、标签、识别人物和活动信息。"
      actions={
        <Button variant="contained" startIcon={<DownloadRoundedIcon />} href={photo.fileUrl} target="_blank">
          下载原图
        </Button>
      }
    >
      <Stack
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', xl: '1.2fr 0.8fr' },
        }}
      >
        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Stack
                component="img"
                src={photo.fileUrl}
                alt={photo.fileName}
                sx={{ width: '100%', borderRadius: 4, objectFit: 'cover' }}
              />
              <Typography variant="h5">{photo.description}</Typography>
            </Stack>
          </CardContent>
        </Card>

        <Stack spacing={2}>
          <Card>
            <CardContent>
              <Stack spacing={1.5}>
                <Typography variant="h6">基础信息</Typography>
                <Typography color="text.secondary">相册：{photo.albumName}</Typography>
                <Typography color="text.secondary">活动类型：{photo.eventType}</Typography>
                <Typography color="text.secondary">所属部门：{photo.departmentName}</Typography>
                <Typography color="text.secondary">拍摄时间：{formatDate(photo.shotTime)}</Typography>
                <Typography color="text.secondary">文件大小：{formatFileSize(photo.fileSize)}</Typography>
                <Typography color="text.secondary">上传人：{photo.uploadedByName}</Typography>
                <TagChipGroup tags={photo.tags} />
                <TagChipGroup tags={photo.recognizedPeopleNames} color="primary" />
                {aiResult && (
                  <Typography color="text.secondary">
                    AI 标签：{aiResult.tags.join(' / ')} · 待确认人脸：{aiResult.pendingFaces}
                  </Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
          <FaceRecognitionResultPanel photo={photo} />
        </Stack>
      </Stack>
    </PageContainer>
  );
}
