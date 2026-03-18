import CollectionsRoundedIcon from '@mui/icons-material/CollectionsRounded';
import RoomRoundedIcon from '@mui/icons-material/RoomRounded';
import { Button, Card, CardContent, CardMedia, Chip, Stack, Typography } from '@mui/material';
import type { Album } from '../types';
import { formatShortDate } from '../utils/format';

export function AlbumCard({
  album,
  onView,
}: {
  album: Album;
  onView?: (album: Album) => void;
}) {
  return (
    <Card sx={{ overflow: 'hidden' }}>
      <CardMedia
        component="img"
        image={album.coverUrl || 'https://placehold.co/800x480/E6EEF8/0E5CAD?text=Album'}
        height="180"
        alt={album.name}
      />
      <CardContent>
        <Stack spacing={1.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
            <Typography variant="h6">{album.name}</Typography>
            <Chip label={album.visibility} size="small" color="primary" variant="outlined" />
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {album.description}
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center" color="text.secondary">
            <CollectionsRoundedIcon fontSize="small" />
            <Typography variant="body2">{album.photoCount} 张</Typography>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center" color="text.secondary">
            <RoomRoundedIcon fontSize="small" />
            <Typography variant="body2">
              {album.departmentName} · {album.location} · {formatShortDate(album.eventDate)}
            </Typography>
          </Stack>
          <Button variant="outlined" onClick={() => onView?.(album)}>
            查看相册
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
