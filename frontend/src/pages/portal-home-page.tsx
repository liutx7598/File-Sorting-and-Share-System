import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import CollectionsRoundedIcon from '@mui/icons-material/CollectionsRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import PersonSearchRoundedIcon from '@mui/icons-material/PersonSearchRounded';
import { useQuery } from '@tanstack/react-query';
import {
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { platformApi } from '../api/services';
import { AlbumCard } from '../components/album-card';
import { NLQueryInput } from '../components/nl-query-input';
import { PersonCard } from '../components/person-card';
import { PhotoGrid } from '../components/photo-grid';

export function PortalHomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('帮我找去年培训中有张三的照片');
  const { data: summary } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: platformApi.getDashboardSummary,
  });
  const { data: albums } = useQuery({
    queryKey: ['albums'],
    queryFn: platformApi.getAlbums,
  });
  const { data: persons } = useQuery({
    queryKey: ['persons'],
    queryFn: platformApi.getPersons,
  });

  return (
    <Stack spacing={3}>
      <Card
        sx={{
          background:
            'linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(236,245,255,0.94) 55%, rgba(233,247,244,0.95) 100%)',
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
          <Stack spacing={2.5}>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {['一句话找图', '按人物定位照片', '批量下载', '共享协作'].map((item) => (
                <Chip key={item} label={item} color="primary" variant="outlined" />
              ))}
            </Stack>
            <NLQueryInput
              value={query}
              onChange={setQuery}
              onSubmit={() => navigate('/portal/search', { state: { query } })}
            />
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
              <Button
                variant="contained"
                startIcon={<AutoAwesomeRoundedIcon />}
                onClick={() => navigate('/portal/search')}
              >
                去 AI 搜索
              </Button>
              <Button
                variant="outlined"
                startIcon={<CollectionsRoundedIcon />}
                onClick={() => navigate('/portal/albums')}
              >
                浏览活动相册
              </Button>
              <Button
                variant="outlined"
                startIcon={<PersonSearchRoundedIcon />}
                onClick={() => navigate('/portal/people')}
              >
                按人物找图
              </Button>
              <Button
                variant="outlined"
                startIcon={<DownloadRoundedIcon />}
                onClick={() => navigate('/portal/shares')}
              >
                共享与下载
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Stack
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        }}
      >
        {summary?.stats.slice(0, 4).map((item) => (
          <Card key={item.label}>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                {item.label}
              </Typography>
              <Typography variant="h4" sx={{ mt: 1 }}>
                {item.value}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {item.unit} · {item.trend}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Stack>

      <Stack spacing={2}>
        <Typography variant="h5">推荐相册</Typography>
        <Stack
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
          }}
        >
          {albums?.slice(0, 2).map((album) => (
            <AlbumCard key={album.id} album={album} onView={(item) => navigate(`/portal/albums/${item.id}`)} />
          ))}
        </Stack>
      </Stack>

      <Stack spacing={2}>
        <Typography variant="h5">热门人物</Typography>
        <Stack
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
          }}
        >
          {persons?.slice(0, 4).map((person) => (
            <PersonCard key={person.id} person={person} onClick={() => navigate('/portal/people')} />
          ))}
        </Stack>
      </Stack>

      <Stack spacing={2}>
        <Typography variant="h5">最近可浏览照片</Typography>
        <PhotoGrid
          photos={summary?.recentPhotos ?? []}
          onOpen={(photo) => navigate(`/portal/photos/${photo.id}`)}
          emptyTitle="暂无照片"
          emptyDescription="当前还没有可展示的照片。"
        />
      </Stack>
    </Stack>
  );
}
