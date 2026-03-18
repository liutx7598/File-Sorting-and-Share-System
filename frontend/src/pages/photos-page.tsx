import CloudUploadRoundedIcon from '@mui/icons-material/CloudUploadRounded';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { platformApi } from '../api/services';
import { DownloadActionBar } from '../components/download-action-bar';
import { FilterPanel } from '../components/filter-panel';
import { LoadingOverlay } from '../components/loading-overlay';
import { PageContainer } from '../components/page-container';
import { PhotoGrid } from '../components/photo-grid';
import { PreviewDrawer } from '../components/preview-drawer';
import { UploadDialog } from '../components/upload-dialog';
import type { Photo } from '../types';

export function PhotosPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ albumId: '', personId: '', keyword: '' });
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [previewPhoto, setPreviewPhoto] = useState<Photo | null>(null);

  const { data: albums } = useQuery({ queryKey: ['albums'], queryFn: platformApi.getAlbums });
  const { data: persons } = useQuery({ queryKey: ['persons'], queryFn: platformApi.getPersons });
  const { data: photos, isFetching } = useQuery({
    queryKey: ['photos', filters],
    queryFn: () =>
      platformApi.getPhotos({
        albumId: filters.albumId ? Number(filters.albumId) : undefined,
        personId: filters.personId ? Number(filters.personId) : undefined,
        keyword: filters.keyword || undefined,
      }),
  });

  useEffect(() => {
    const albumId = searchParams.get('albumId') ?? '';
    const personId = searchParams.get('personId') ?? '';
    const keyword = searchParams.get('keyword') ?? '';
    setFilters((current) =>
      current.albumId === albumId && current.personId === personId && current.keyword === keyword
        ? current
        : { albumId, personId, keyword },
    );
  }, [searchParams]);

  const uploadMutation = useMutation({
    mutationFn: platformApi.uploadPhotos,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['photos'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      setUploadOpen(false);
    },
  });

  const downloadMutation = useMutation({
    mutationFn: platformApi.batchDownload,
    onSuccess: (result) => {
      window.open(result.archiveUrl, '_blank');
      setSelectedIds([]);
    },
  });

  function toggleSelect(id: number) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return (
    <PageContainer
      title="照片管理"
      subtitle="支持活动照片上传、缩略图浏览、批量筛选和下载。"
      actions={
        <Button variant="contained" startIcon={<CloudUploadRoundedIcon />} onClick={() => setUploadOpen(true)}>
          上传照片
        </Button>
      }
    >
      <Stack
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', xl: '300px 1fr' },
        }}
      >
        <FilterPanel>
          <TextField
            select
            label="相册"
            value={filters.albumId}
            onChange={(event) => setFilters({ ...filters, albumId: event.target.value })}
          >
            <MenuItem value="">全部</MenuItem>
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
          >
            <MenuItem value="">全部</MenuItem>
            {persons?.map((person) => (
              <MenuItem key={person.id} value={String(person.id)}>
                {person.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="关键词"
            placeholder="相册名 / 标签 / 人名"
            value={filters.keyword}
            onChange={(event) => setFilters({ ...filters, keyword: event.target.value })}
          />
        </FilterPanel>

        <Stack spacing={2}>
          <PhotoGrid
            photos={photos ?? []}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            onPreview={setPreviewPhoto}
            onOpen={(photo) => navigate(`/photos/${photo.id}`)}
          />
          <DownloadActionBar
            selectedCount={selectedIds.length}
            onClear={() => setSelectedIds([])}
            onDownload={() => downloadMutation.mutate(selectedIds)}
          />
        </Stack>
      </Stack>

      <UploadDialog
        open={uploadOpen}
        albums={albums ?? []}
        onClose={() => setUploadOpen(false)}
        onSubmit={async ({ albumId, description, files }) => {
          if (!files?.length) {
            return;
          }
          const formData = new FormData();
          Array.from(files).forEach((file) => formData.append('files', file));
          formData.append('albumId', albumId || '1');
          formData.append('description', description);
          await uploadMutation.mutateAsync(formData);
        }}
      />
      <PreviewDrawer photo={previewPhoto} open={Boolean(previewPhoto)} onClose={() => setPreviewPhoto(null)} />
      <LoadingOverlay open={isFetching || uploadMutation.isPending || downloadMutation.isPending} />
    </PageContainer>
  );
}
