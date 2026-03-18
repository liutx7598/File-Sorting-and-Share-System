import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { Box, Drawer, IconButton, Stack, Typography } from '@mui/material';
import type { Photo } from '../types';
import { formatDate, formatFileSize } from '../utils/format';
import { TagChipGroup } from './tag-chip-group';

export function PreviewDrawer({
  photo,
  open,
  onClose,
}: {
  photo: Photo | null;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Stack sx={{ width: { xs: '100vw', sm: 480 }, height: '100%' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ p: 2 }}>
          <Typography variant="h6">照片预览</Typography>
          <IconButton onClick={onClose}>
            <CloseRoundedIcon />
          </IconButton>
        </Stack>
        {photo && (
          <Stack spacing={2} sx={{ px: 2, pb: 3 }}>
            <Box
              component="img"
              src={photo.fileUrl}
              alt={photo.fileName}
              sx={{ width: '100%', borderRadius: 3, objectFit: 'cover' }}
            />
            <Typography variant="subtitle1" fontWeight={700}>
              {photo.description}
            </Typography>
            <Typography color="text.secondary">
              {photo.albumName} · {photo.departmentName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              拍摄时间：{formatDate(photo.shotTime)} · 文件大小：{formatFileSize(photo.fileSize)}
            </Typography>
            <TagChipGroup tags={photo.recognizedPeopleNames.length ? photo.recognizedPeopleNames : photo.tags} color="primary" />
            <IconButton component="a" href={photo.fileUrl} target="_blank" sx={{ alignSelf: 'flex-start' }}>
              <DownloadRoundedIcon />
            </IconButton>
          </Stack>
        )}
      </Stack>
    </Drawer>
  );
}
