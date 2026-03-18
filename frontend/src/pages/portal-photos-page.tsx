import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import FilterAltRoundedIcon from '@mui/icons-material/FilterAltRounded';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Button,
  Card,
  CardContent,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useDeferredValue, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { platformApi } from '../api/services';
import { PhotoGrid } from '../components/photo-grid';
import { PreviewDrawer } from '../components/preview-drawer';
import type { Photo } from '../types';

export function PortalPhotosPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ albumId: '', personId: '', keyword: '' });
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [previewPhoto, setPreviewPhoto] = useState<Photo | null>(null);
  const deferredKeyword = useDeferredValue(filters.keyword);

  const { data: albums } = useQuery({ queryKey: ['albums'], queryFn: platformApi.getAlbums });
  const { data: persons } = useQuery({ queryKey: ['persons'], queryFn: platformApi.getPersons });
  const { data: photos } = useQuery({
    queryKey: ['photos', filters.albumId, filters.personId, deferredKeyword],
    queryFn: () =>
      platformApi.getPhotos({
        albumId: filters.albumId ? Number(filters.albumId) : undefined,
        personId: filters.personId ? Number(filters.personId) : undefined,
        keyword: deferredKeyword || undefined,
      }),
  });

  const downloadMutation = useMutation({
    mutationFn: platformApi.batchDownload,
    onSuccess: (result) => {
      window.open(result.archiveUrl, '_blank');
      setSelectedIds([]);
    },
  });

  function toggleSelect(photoId: number) {
    setSelectedIds((current) =>
      current.includes(photoId)
        ? current.filter((item) => item !== photoId)
        : [...current, photoId],
    );
  }

  return (
    <Stack spacing={3}>
      <Stack spacing={0.75}>
        <Typography variant="h4">照片广场</Typography>
        <Typography color="text.secondary">
          直接从照片维度浏览素材，按活动、人物或关键词快速过滤。
        </Typography>
      </Stack>

      <Card>
        <CardContent>
          <Stack
            direction={{ xs: 'column', lg: 'row' }}
            spacing={1.5}
            alignItems={{ xs: 'stretch', lg: 'center' }}
          >
            <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: { lg: 140 } }}>
              <FilterAltRoundedIcon color="primary" />
              <Typography fontWeight={700}>筛选</Typography>
            </Stack>
            <TextField
              select
              label="相册"
              value={filters.albumId}
              onChange={(event) => setFilters({ ...filters, albumId: event.target.value })}
              sx={{ minWidth: { lg: 220 } }}
            >
              <MenuItem value="">全部相册</MenuItem>
              {albums?.map((album) => (
                <MenuItem key={album.id} value={String(album.id)}>
                  {album.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="人物"
              value={filters.personId}
              onChange={(event) => setFilters({ ...filters, personId: event.target.value })}
              sx={{ minWidth: { lg: 220 } }}
            >
              <MenuItem value="">全部人物</MenuItem>
              {persons?.map((person) => (
                <MenuItem key={person.id} value={String(person.id)}>
                  {person.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="关键词"
              placeholder="搜索描述、标签、人名"
              value={filters.keyword}
              onChange={(event) => setFilters({ ...filters, keyword: event.target.value })}
              fullWidth
            />
            <Button
              variant="contained"
              startIcon={<DownloadRoundedIcon />}
              disabled={!selectedIds.length}
              onClick={() => downloadMutation.mutate(selectedIds)}
            >
              下载已选
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <PhotoGrid
        photos={photos ?? []}
        selectedIds={selectedIds}
        onToggleSelect={toggleSelect}
        onPreview={setPreviewPhoto}
        onOpen={(photo) => navigate(`/portal/photos/${photo.id}`)}
        emptyTitle="暂无符合条件的照片"
        emptyDescription="请尝试放宽筛选条件。"
      />

      <PreviewDrawer
        photo={previewPhoto}
        open={Boolean(previewPhoto)}
        onClose={() => setPreviewPhoto(null)}
      />
    </Stack>
  );
}
