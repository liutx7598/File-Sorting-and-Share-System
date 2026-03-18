import AddRoundedIcon from '@mui/icons-material/AddRounded';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { platformApi } from '../api/services';
import { PageContainer } from '../components/page-container';
import { formatDate } from '../utils/format';

export function UsersPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    username: '',
    password: '',
    realName: '',
    departmentId: '',
    roleId: '',
  });

  const { data: users } = useQuery({ queryKey: ['users'], queryFn: platformApi.getUsers });
  const { data: options } = useQuery({ queryKey: ['user-options'], queryFn: platformApi.getUserOptions });

  const mutation = useMutation({
    mutationFn: platformApi.createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setOpen(false);
      setForm({ username: '', password: '', realName: '', departmentId: '', roleId: '' });
    },
  });

  return (
    <PageContainer
      title="用户管理"
      subtitle="维护平台登录账号、角色和部门归属。"
      actions={
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setOpen(true)}>
          新增用户
        </Button>
      }
    >
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h6">用户列表</Typography>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>姓名</TableCell>
                  <TableCell>用户名</TableCell>
                  <TableCell>部门</TableCell>
                  <TableCell>角色</TableCell>
                  <TableCell>状态</TableCell>
                  <TableCell>创建时间</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users?.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>{user.realName}</TableCell>
                    <TableCell>{user.username}</TableCell>
                    <TableCell>{user.departmentName}</TableCell>
                    <TableCell>{user.roleName}</TableCell>
                    <TableCell>{user.status}</TableCell>
                    <TableCell>{formatDate(user.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Stack>
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>新增用户</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="姓名"
              value={form.realName}
              onChange={(event) => setForm({ ...form, realName: event.target.value })}
            />
            <TextField
              label="用户名"
              value={form.username}
              onChange={(event) => setForm({ ...form, username: event.target.value })}
            />
            <TextField
              label="密码"
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
            <TextField
              select
              label="所属部门"
              value={form.departmentId}
              onChange={(event) => setForm({ ...form, departmentId: event.target.value })}
            >
              {options?.departments.map((item) => (
                <MenuItem key={item.id} value={String(item.id)}>
                  {item.departmentName}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="角色"
              value={form.roleId}
              onChange={(event) => setForm({ ...form, roleId: event.target.value })}
            >
              {options?.roles.map((item) => (
                <MenuItem key={item.id} value={String(item.id)}>
                  {item.roleName}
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
              mutation.mutate({
                username: form.username,
                password: form.password,
                realName: form.realName,
                departmentId: Number(form.departmentId),
                roleId: Number(form.roleId),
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
