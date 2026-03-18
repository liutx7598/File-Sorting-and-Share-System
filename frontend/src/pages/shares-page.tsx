import AddLinkRoundedIcon from '@mui/icons-material/AddLinkRounded';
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

export function SharesPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    shareType: 'ALBUM' as 'PHOTO' | 'ALBUM' | 'SEARCH_RESULT',
    targetId: '1',
    expiredAt: '',
  });

  const { data: shares } = useQuery({ queryKey: ['shares'], queryFn: platformApi.getShares });
  const { data: downloadLogs } = useQuery({ queryKey: ['download-logs'], queryFn: platformApi.getDownloadLogs });

  const mutation = useMutation({
    mutationFn: platformApi.createShare,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shares'] });
      setOpen(false);
    },
  });

  return (
    <PageContainer
      title="共享中心"
      subtitle="集中查看共享记录、下载历史，并快速生成共享链接。"
      actions={
        <Button variant="contained" startIcon={<AddLinkRoundedIcon />} onClick={() => setOpen(true)}>
          新建共享
        </Button>
      }
    >
      <Stack spacing={3}>
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              我的共享
            </Typography>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>类型</TableCell>
                  <TableCell>创建人</TableCell>
                  <TableCell>共享链接</TableCell>
                  <TableCell>过期时间</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {shares?.map((share) => (
                  <TableRow key={share.id}>
                    <TableCell>{share.shareType}</TableCell>
                    <TableCell>{share.createdByName}</TableCell>
                    <TableCell>{share.shareLink}</TableCell>
                    <TableCell>{share.expiredAt ? formatDate(share.expiredAt) : '长期有效'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              下载历史
            </Typography>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>用户</TableCell>
                  <TableCell>下载类型</TableCell>
                  <TableCell>照片 / 相册</TableCell>
                  <TableCell>时间</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {downloadLogs?.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.userName}</TableCell>
                    <TableCell>{item.downloadType}</TableCell>
                    <TableCell>{item.photoName || item.albumName}</TableCell>
                    <TableCell>{formatDate(item.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </Stack>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>创建共享</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              select
              label="共享类型"
              value={form.shareType}
              onChange={(event) =>
                setForm({ ...form, shareType: event.target.value as 'PHOTO' | 'ALBUM' | 'SEARCH_RESULT' })
              }
            >
              <MenuItem value="ALBUM">相册</MenuItem>
              <MenuItem value="PHOTO">照片</MenuItem>
              <MenuItem value="SEARCH_RESULT">检索结果</MenuItem>
            </TextField>
            <TextField
              label="目标 ID"
              value={form.targetId}
              onChange={(event) => setForm({ ...form, targetId: event.target.value })}
            />
            <TextField
              label="过期时间"
              type="datetime-local"
              InputLabelProps={{ shrink: true }}
              value={form.expiredAt}
              onChange={(event) => setForm({ ...form, expiredAt: event.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setOpen(false)}>取消</Button>
          <Button
            variant="contained"
            onClick={() =>
              mutation.mutate({
                shareType: form.shareType,
                targetId: Number(form.targetId),
                expiredAt: form.expiredAt ? new Date(form.expiredAt).toISOString() : undefined,
              })
            }
          >
            生成链接
          </Button>
        </DialogActions>
      </Dialog>
    </PageContainer>
  );
}
