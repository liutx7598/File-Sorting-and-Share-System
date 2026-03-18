import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import PreviewRoundedIcon from '@mui/icons-material/PreviewRounded';
import { Button, Card, CardActions, CardContent, CardMedia, Checkbox, Stack, Typography } from '@mui/material';
import type { Photo } from '../types';
import { formatShortDate } from '../utils/format';
import { TagChipGroup } from './tag-chip-group';

export function PhotoCard({
  photo,
  selected,
  onToggleSelect,
  onPreview,
  onOpen,
}: {
  photo: Photo;
  selected?: boolean;
  onToggleSelect?: (photoId: number) => void;
  onPreview?: (photo: Photo) => void;
  onOpen?: (photo: Photo) => void;
}) {
  return (
    <Card sx={{ overflow: 'hidden' }}>
      <CardMedia component="img" image={photo.thumbnailUrl || photo.fileUrl} height="200" alt={photo.fileName} />
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
          <Typography variant="subtitle1" fontWeight={700}>
            {photo.albumName}
          </Typography>
          {onToggleSelect && (
            <Checkbox checked={selected} onChange={() => onToggleSelect(photo.id)} />
          )}
        </Stack>
        <Typography color="text.secondary" variant="body2" sx={{ mt: 0.5 }}>
          {photo.description}
        </Typography>
        <Stack spacing={1} sx={{ mt: 2 }}>
          <Typography variant="body2" color="text.secondary">
            {formatShortDate(photo.shotTime)} · {photo.departmentName}
          </Typography>
          <TagChipGroup tags={photo.recognizedPeopleNames.length ? photo.recognizedPeopleNames : photo.tags.slice(0, 3)} color="primary" />
        </Stack>
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2 }}>
        <Button size="small" startIcon={<PreviewRoundedIcon />} onClick={() => onPreview?.(photo)}>
          预览
        </Button>
        <Button size="small" startIcon={<OpenInNewRoundedIcon />} onClick={() => onOpen?.(photo)}>
          详情
        </Button>
        <Button size="small" startIcon={<DownloadRoundedIcon />} href={photo.fileUrl} target="_blank">
          下载
        </Button>
      </CardActions>
    </Card>
  );
}
