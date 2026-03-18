import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { useQuery } from '@tanstack/react-query';
import {
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from '@mui/material';
import { platformApi } from '../api/services';
import { formatDate } from '../utils/format';

export function PortalSharesPage() {
  const { data: shares } = useQuery({ queryKey: ['shares'], queryFn: platformApi.getShares });
  const { data: downloadLogs } = useQuery({
    queryKey: ['download-logs'],
    queryFn: platformApi.getDownloadLogs,
  });

  return (
    <Stack spacing={3}>
      <Stack spacing={0.75}>
        <Typography variant="h4">共享与下载</Typography>
        <Typography color="text.secondary">
          统一查看当前共享链接和最近下载行为，普通用户只关注获取和分发结果即可。
        </Typography>
      </Stack>

      <Stack
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', xl: '1.1fr 0.9fr' },
        }}
      >
        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6">当前共享</Typography>
              {(shares ?? []).map((share) => (
                <Stack
                  key={share.id}
                  spacing={1}
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    backgroundColor: 'rgba(14,92,173,0.04)',
                    border: '1px solid rgba(14,92,173,0.08)',
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" spacing={1}>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Typography fontWeight={700}>{share.shareType}</Typography>
                      <Chip label={share.createdByName} size="small" />
                    </Stack>
                    <Typography variant="body2" color="text.secondary">
                      {share.expiredAt ? `过期：${formatDate(share.expiredAt)}` : '长期有效'}
                    </Typography>
                  </Stack>
                  <Typography color="text.secondary" sx={{ wordBreak: 'break-all' }}>
                    {share.shareLink}
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<ContentCopyRoundedIcon />}
                    onClick={() => navigator.clipboard.writeText(share.shareLink)}
                    sx={{ alignSelf: 'flex-start' }}
                  >
                    复制链接
                  </Button>
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6">最近下载</Typography>
              {(downloadLogs ?? []).map((item) => (
                <Stack
                  key={item.id}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  spacing={1.5}
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    border: '1px solid rgba(14,92,173,0.08)',
                  }}
                >
                  <Stack spacing={0.5}>
                    <Typography fontWeight={700}>{item.photoName || item.albumName}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.userName} · {item.downloadType}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatDate(item.createdAt)}
                    </Typography>
                  </Stack>
                  <DownloadRoundedIcon color="primary" />
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Stack>
  );
}
