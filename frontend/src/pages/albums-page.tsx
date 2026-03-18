import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { platformApi } from '../api/services';
import { AlbumCard } from '../components/album-card';
import { PageContainer } from '../components/page-container';

export function AlbumsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    eventType: '培训',
    eventDate: '',
    location: '',
    departmentId: '',
    description: '',
    visibility: 'INTERNAL' as 'PUBLIC' | 'INTERNAL' | 'DEPARTMENT',
  });

  const { data: albums } = useQuery({ queryKey: ['albums'], queryFn: platformApi.getAlbums });
  const { data: bootstrap } = useQuery({ queryKey: ['bootstrap'], queryFn: platformApi.getBootstrap });

  const mutation = useMutation({
    mutationFn: platformApi.createAlbum,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['albums'] });
      setOpen(false);
    },
  });

  return (
    <PageContainer
      title="相册管理"
      subtitle="按活动、部门和时间对照片资产进行集中归档。"
      actions={
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setOpen(true)}>
          创建相册
        </Button>
      }
    >
      <Stack
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        }}
      >
        {albums?.map((album) => (
          <AlbumCard key={album.id} album={album} onView={(item) => navigate(`/albums/${item.id}`)} />
        ))}
      </Stack>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>创建相册</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField label="相册名称" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            <TextField label="活动类型" value={form.eventType} onChange={(event) => setForm({ ...form, eventType: event.target.value })} />
            <TextField label="活动日期" type="date" InputLabelProps={{ shrink: true }} value={form.eventDate} onChange={(event) => setForm({ ...form, eventDate: event.target.value })} />
            <TextField label="地点" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} />
            <TextField
              select
              label="所属部门"
              value={form.departmentId}
              onChange={(event) => setForm({ ...form, departmentId: event.target.value })}
            >
              {bootstrap?.departments.map((item) => (
                <MenuItem key={item.id} value={String(item.id)}>
                  {item.departmentName}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="可见范围"
              value={form.visibility}
              onChange={(event) => setForm({ ...form, visibility: event.target.value as 'PUBLIC' | 'INTERNAL' | 'DEPARTMENT' })}
            >
              {bootstrap?.visibilities.map((item) => (
                <MenuItem key={item.value} value={item.value}>
                  {item.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField label="描述" multiline minRows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setOpen(false)}>取消</Button>
          <Button
            variant="contained"
            onClick={() =>
              mutation.mutate({
                ...form,
                eventDate: `${form.eventDate}T09:00:00.000Z`,
                departmentId: Number(form.departmentId),
              })
            }
          >
            保存
          </Button>
        </DialogActions>
      </Dialog>
    </PageContainer>
  );
}
