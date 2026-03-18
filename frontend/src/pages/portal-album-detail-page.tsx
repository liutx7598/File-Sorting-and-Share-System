import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { platformApi } from '../api/services';
import { EmptyState } from '../components/empty-state';
import { PhotoGrid } from '../components/photo-grid';
import { formatShortDate } from '../utils/format';

export function PortalAlbumDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const albumId = Number(id);

  const { data: album } = useQuery({
    queryKey: ['album', albumId],
    queryFn: () => platformApi.getAlbum(albumId),
    enabled: Number.isFinite(albumId),
  });

  const downloadMutation = useMutation({
    mutationFn: platformApi.batchDownload,
    onSuccess: (result) => {
      window.open(result.archiveUrl, '_blank');
    },
  });

  if (!album) {
    return <EmptyState title="没有找到相册" description="请返回活动相册列表后重新进入。" />;
  }

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={1.5}>
        <Stack spacing={1}>
          <Button
            variant="text"
            startIcon={<ArrowBackRoundedIcon />}
            onClick={() => navigate('/portal/albums')}
            sx={{ alignSelf: 'flex-start' }}
          >
            返回活动相册
          </Button>
          <Typography variant="h4">{album.name}</Typography>
          <Typography color="text.secondary">{album.description}</Typography>
        </Stack>
        <Button
          variant="contained"
          startIcon={<DownloadRoundedIcon />}
          onClick={() => downloadMutation.mutate((album.photos ?? []).map((photo) => photo.id))}
          disabled={!(album.photos ?? []).length}
        >
          批量下载本相册
        </Button>
      </Stack>

      <Card>
        <CardContent>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={album.eventType} color="primary" />
            <Chip label={album.departmentName} variant="outlined" />
            <Chip label={album.location} variant="outlined" />
            <Chip label={formatShortDate(album.eventDate)} variant="outlined" />
            <Chip label={`${album.photoCount} 张照片`} variant="outlined" />
          </Stack>
        </CardContent>
      </Card>

      <PhotoGrid
        photos={album.photos ?? []}
        onOpen={(photo) => navigate(`/portal/photos/${photo.id}`)}
        emptyTitle="相册里暂时没有照片"
        emptyDescription="请确认该活动相册已成功导入。"
      />
    </Stack>
  );
}
