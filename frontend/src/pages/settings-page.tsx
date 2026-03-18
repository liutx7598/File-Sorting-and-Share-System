import { useQuery } from '@tanstack/react-query';
import {
  Card,
  CardContent,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { platformApi } from '../api/services';
import { PageContainer } from '../components/page-container';
import { formatDate } from '../utils/format';

export function SettingsPage() {
  const { data: searchLogs } = useQuery({ queryKey: ['search-logs'], queryFn: platformApi.getSearchLogs });
  const { data: downloadLogs } = useQuery({ queryKey: ['download-logs'], queryFn: platformApi.getDownloadLogs });

  return (
    <PageContainer
      title="系统管理"
      subtitle="查看日志、参数分组和平台运行占位配置。"
    >
      <Stack spacing={3}>
        <Stack
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          }}
        >
          {[
            ['JWT 鉴权', '已启用 Bearer Token 访问控制'],
            ['Swagger 文档', '接口文档地址：/api/docs'],
            ['AI 扩展位', 'LLM 与人脸识别接口均已预留'],
          ].map(([title, description]) => (
            <Card key={title}>
              <CardContent>
                <Typography variant="h6">{title}</Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                  {description}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>

        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              检索日志
            </Typography>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>用户</TableCell>
                  <TableCell>原始语句</TableCell>
                  <TableCell>结果数</TableCell>
                  <TableCell>时间</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {searchLogs?.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.userName}</TableCell>
                    <TableCell>{item.rawQuery}</TableCell>
                    <TableCell>{item.resultCount}</TableCell>
                    <TableCell>{formatDate(item.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              下载日志
            </Typography>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>用户</TableCell>
                  <TableCell>类型</TableCell>
                  <TableCell>对象</TableCell>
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
    </PageContainer>
  );
}
