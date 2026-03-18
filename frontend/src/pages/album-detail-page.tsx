import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import PermMediaRoundedIcon from '@mui/icons-material/PermMediaRounded';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { platformApi } from '../api/services';
import { EmptyState } from '../components/empty-state';
import { LoadingOverlay } from '../components/loading-overlay';
import { PageContainer } from '../components/page-container';
import { PhotoGrid } from '../components/photo-grid';
import { formatShortDate } from '../utils/format';

export function AlbumDetailPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams();
  const albumId = Number(id);

  const { data: album } = useQuery({
    queryKey: ['album', albumId],
    queryFn: () => platformApi.getAlbum(albumId),
    enabled: Number.isFinite(albumId),
  });

  const recognitionMutation = useMutation({
    mutationFn: platformApi.recognizeAlbum,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['album', albumId] });
      queryClient.invalidateQueries({ queryKey: ['albums'] });
      queryClient.invalidateQueries({ queryKey: ['photos'] });
    },
  });

  return (
    <PageContainer
      title={album?.name ?? '相册详情'}
      subtitle={album ? '查看相册内的活动照片和基础信息。' : '正在加载相册内容...'}
      actions={
        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" startIcon={<ArrowBackRoundedIcon />} onClick={() => navigate('/albums')}>
            返回相册列表
          </Button>
          {album && (
            <>
              <Button
                variant="outlined"
                startIcon={<AutoAwesomeRoundedIcon />}
                onClick={() => recognitionMutation.mutate(album.id)}
              >
                AI 识别本相册
              </Button>
              <Button
                variant="contained"
                startIcon={<PermMediaRoundedIcon />}
                onClick={() => navigate(`/photos?albumId=${album.id}`)}
              >
                在照片管理中查看
              </Button>
            </>
          )}
        </Stack>
      }
    >
      {album ? (
        <Stack spacing={3}>
          {recognitionMutation.data && (
            <Alert severity="success">
              已完成识别：使用 {recognitionMutation.data.modelRepo}，扫描 {recognitionMutation.data.photoCount} 张照片，
              检测到 {recognitionMutation.data.faceCount} 张人脸，成功匹配 {recognitionMutation.data.matchedFaceCount} 张人脸。
            </Alert>
          )}

          <Card>
            <CardContent>
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip label={album.eventType} color="primary" />
                  <Chip label={album.visibility} variant="outlined" />
                  <Chip label={`${album.photoCount} 张照片`} variant="outlined" />
                </Stack>
                <Typography color="text.secondary">
                  {album.departmentName} · {album.location} · {formatShortDate(album.eventDate)}
                </Typography>
                <Typography color="text.secondary">{album.description}</Typography>
              </Stack>
            </CardContent>
          </Card>

          <PhotoGrid
            photos={album.photos ?? []}
            onOpen={(photo) => navigate(`/photos/${photo.id}`)}
            emptyTitle="当前相册暂无照片"
            emptyDescription="导入完成后，这里会显示活动照片。"
          />
        </Stack>
      ) : (
        <EmptyState title="没有找到相册" description="请返回列表后重新进入。" />
      )}

      <LoadingOverlay open={recognitionMutation.isPending} />
    </PageContainer>
  );
}
