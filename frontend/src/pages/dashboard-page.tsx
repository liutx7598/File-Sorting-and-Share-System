import { useQuery } from '@tanstack/react-query';
import {
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { platformApi } from '../api/services';
import { PageContainer } from '../components/page-container';
import { PhotoGrid } from '../components/photo-grid';
import { StatCard } from '../components/stat-card';

export function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: platformApi.getDashboardSummary,
  });

  return (
    <PageContainer
      title="工作台"
      subtitle="聚合查看照片资产规模、识别效果、共享动态和近期活动内容。"
    >
      <Stack spacing={3}>
        <Stack
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          }}
        >
          {data?.stats.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </Stack>

        <Stack
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', xl: '1.6fr 1fr' },
          }}
        >
          <Card>
            <CardContent sx={{ height: 360 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                近 7 日上传趋势
              </Typography>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.uploadTrend ?? []}>
                  <defs>
                    <linearGradient id="uploadGradient" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="5%" stopColor="#0E5CAD" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#0E5CAD" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="count" stroke="#0E5CAD" fill="url(#uploadGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                热门人物
              </Typography>
              <List disablePadding>
                {data?.popularPeople.map((item) => (
                  <ListItem key={item.id} disableGutters divider>
                    <ListItemText primary={item.name} secondary={`出现在 ${item.count} 张照片中`} />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Stack>

        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              最近上传照片
            </Typography>
            {!isLoading && <PhotoGrid photos={data?.recentPhotos ?? []} />}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              最近共享记录
            </Typography>
            <List disablePadding>
              {data?.recentShares.map((item) => (
                <ListItem key={item.id} disableGutters divider>
                  <ListItemText
                    primary={`${item.createdByName} 创建了 ${item.shareType} 共享`}
                    secondary={`${item.shareLink} · ${item.createdAt.slice(0, 16).replace('T', ' ')}`}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Stack>
    </PageContainer>
  );
}
