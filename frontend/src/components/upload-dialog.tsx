import CloudUploadRoundedIcon from '@mui/icons-material/CloudUploadRounded';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import type { Album } from '../types';

export function UploadDialog({
  open,
  albums,
  onClose,
  onSubmit,
}: {
  open: boolean;
  albums: Album[];
  onClose: () => void;
  onSubmit: (payload: { albumId: string; description: string; files: FileList | null }) => Promise<void> | void;
}) {
  const [albumId, setAlbumId] = useState<string>('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>上传照片</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <TextField
            select
            label="目标相册"
            value={albumId}
            onChange={(event) => setAlbumId(event.target.value)}
          >
            {albums.map((album) => (
              <MenuItem key={album.id} value={String(album.id)}>
                {album.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="上传说明"
            multiline
            minRows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
          <Button component="label" variant="outlined" startIcon={<CloudUploadRoundedIcon />}>
            选择图片
            <input
              hidden
              type="file"
              multiple
              accept="image/*"
              onChange={(event) => setFiles(event.target.files)}
            />
          </Button>
          <Typography variant="body2" color="text.secondary">
            {files?.length ? `已选择 ${files.length} 个文件` : '支持多张图片拖拽或批量选择。'}
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose}>取消</Button>
        <Button
          variant="contained"
          onClick={async () => {
            await onSubmit({ albumId, description, files });
            setDescription('');
            setFiles(null);
            setAlbumId('');
          }}
        >
          开始上传
        </Button>
      </DialogActions>
    </Dialog>
  );
}
