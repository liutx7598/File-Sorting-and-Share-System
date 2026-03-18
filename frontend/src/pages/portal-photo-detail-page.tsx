import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { platformApi } from '../api/services';
import { TagChipGroup } from '../components/tag-chip-group';
import { formatDate, formatFileSize } from '../utils/format';

export function PortalPhotoDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const photoId = Number(id);

  const { data: photo } = useQuery({
    queryKey: ['photo', photoId],
    queryFn: () => platformApi.getPhoto(photoId),
    enabled: Number.isFinite(photoId),
  });

  if (!photo) {
    return null;
  }

  return (
    <Stack spacing={3}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1.5}>
        <Button
          variant="text"
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => navigate(-1)}
        >
          返回
        </Button>
        <Button
          variant="contained"
          startIcon={<DownloadRoundedIcon />}
          href={photo.fileUrl}
          target="_blank"
        >
          下载原图
        </Button>
      </Stack>

      <Stack
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', xl: '1.3fr 0.7fr' },
        }}
      >
        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Box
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
                <Typography variant="h6">照片信息</Typography>
                <Typography color="text.secondary">相册：{photo.albumName}</Typography>
                <Typography color="text.secondary">活动：{photo.eventType}</Typography>
                <Typography color="text.secondary">部门：{photo.departmentName}</Typography>
                <Typography color="text.secondary">拍摄时间：{formatDate(photo.shotTime)}</Typography>
                <Typography color="text.secondary">大小：{formatFileSize(photo.fileSize)}</Typography>
                <Typography color="text.secondary">上传人：{photo.uploadedByName}</Typography>
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Stack spacing={1.5}>
                <Typography variant="h6">识别人物</Typography>
                <TagChipGroup
                  tags={photo.recognizedPeopleNames.length ? photo.recognizedPeopleNames : ['暂无识别人物']}
                  color="primary"
                />
                <Typography variant="body2" color="text.secondary">
                  当前展示的是 AI 自动标签结果，后续仍可由管理员进行人工修正。
                </Typography>
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Stack spacing={1.5}>
                <Typography variant="h6">标签</Typography>
                <TagChipGroup tags={photo.tags} />
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Stack>
    </Stack>
  );
}
