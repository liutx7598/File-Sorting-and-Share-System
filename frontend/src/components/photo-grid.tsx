import { Box } from '@mui/material';
import type { Photo } from '../types';
import { EmptyState } from './empty-state';
import { PhotoCard } from './photo-card';

export function PhotoGrid({
  photos,
  selectedIds = [],
  onToggleSelect,
  onPreview,
  onOpen,
  emptyTitle = '暂无照片',
  emptyDescription = '当前条件下还没有照片数据。',
}: {
  photos: Photo[];
  selectedIds?: number[];
  onToggleSelect?: (photoId: number) => void;
  onPreview?: (photo: Photo) => void;
  onOpen?: (photo: Photo) => void;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (!photos.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
      }}
    >
      {photos.map((photo) => (
        <PhotoCard
          key={photo.id}
          photo={photo}
          selected={selectedIds.includes(photo.id)}
          onToggleSelect={onToggleSelect}
          onPreview={onPreview}
          onOpen={onOpen}
        />
      ))}
    </Box>
  );
}
