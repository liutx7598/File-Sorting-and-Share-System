import AddRoundedIcon from '@mui/icons-material/AddRounded';
import AutoFixHighRoundedIcon from '@mui/icons-material/AutoFixHighRounded';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { platformApi } from '../api/services';
import { PageContainer } from '../components/page-container';
import { PersonCard } from '../components/person-card';
import { PhotoGrid } from '../components/photo-grid';

export function PersonsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    employeeNo: '',
    departmentId: '',
    title: '',
    contact: '',
  });

  const { data: persons } = useQuery({ queryKey: ['persons'], queryFn: platformApi.getPersons });
  const { data: bootstrap } = useQuery({ queryKey: ['bootstrap'], queryFn: platformApi.getBootstrap });
  const { data: personDetail } = useQuery({
    queryKey: ['person', selectedId],
    queryFn: () => platformApi.getPerson(selectedId as number),
    enabled: selectedId !== null,
  });

  useEffect(() => {
    if (!selectedId && persons?.length) {
      setSelectedId(persons[0].id);
    }
  }, [persons, selectedId]);

  const createMutation = useMutation({
    mutationFn: platformApi.createPerson,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['persons'] });
      setOpen(false);
    },
  });

  const rebuildMutation = useMutation({
    mutationFn: platformApi.rebuildFeatures,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['persons'] });
      queryClient.invalidateQueries({ queryKey: ['person', selectedId] });
    },
  });

  return (
    <PageContainer
      title="人员底库管理"
      subtitle="维护企业内部人员信息、底库样本和人脸特征状态。"
      actions={
        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            startIcon={<AutoFixHighRoundedIcon />}
            disabled={!selectedId}
            onClick={() => selectedId && rebuildMutation.mutate(selectedId)}
          >
            更新特征
          </Button>
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setOpen(true)}>
            新增人员
          </Button>
        </Stack>
      }
    >
      <Stack
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', xl: '360px 1fr' },
        }}
      >
        <Stack spacing={2}>
          {persons?.map((person) => (
            <PersonCard
              key={person.id}
              person={person}
              selected={selectedId === person.id}
              onClick={() => setSelectedId(person.id)}
            />
          ))}
        </Stack>

        <Stack spacing={2}>
          {personDetail && (
            <Card>
              <CardContent>
                <Stack spacing={1.25}>
                  <Typography variant="h5">{personDetail.name}</Typography>
                  <Typography color="text.secondary">
                    {personDetail.departmentName} · {personDetail.title} · {personDetail.contact}
                  </Typography>
                  <Typography color="text.secondary">
                    样本数：{personDetail.samplePhotos.length} · 相关照片：{personDetail.relatedPhotoCount}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          )}
          <PhotoGrid
            photos={personDetail?.relatedPhotos ?? []}
            onOpen={(photo) => navigate(`/photos/${photo.id}`)}
            emptyTitle="暂无相关照片"
            emptyDescription="当前人员还没有关联到活动照片。"
          />
        </Stack>
      </Stack>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>新增人员</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField label="姓名" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            <TextField label="工号" value={form.employeeNo} onChange={(event) => setForm({ ...form, employeeNo: event.target.value })} />
            <TextField label="岗位" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
            <TextField label="联系方式" value={form.contact} onChange={(event) => setForm({ ...form, contact: event.target.value })} />
            <TextField
              select
              label="部门"
              value={form.departmentId}
              onChange={(event) => setForm({ ...form, departmentId: event.target.value })}
            >
              {bootstrap?.departments.map((item) => (
                <MenuItem key={item.id} value={String(item.id)}>
                  {item.departmentName}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setOpen(false)}>取消</Button>
          <Button
            variant="contained"
            onClick={() =>
              createMutation.mutate({
                name: form.name,
                employeeNo: form.employeeNo,
                departmentId: Number(form.departmentId),
                title: form.title,
                contact: form.contact,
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
