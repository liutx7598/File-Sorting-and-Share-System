import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { useQuery } from '@tanstack/react-query';
import {
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useDeferredValue, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { platformApi } from '../api/services';
import { AlbumCard } from '../components/album-card';
import { EmptyState } from '../components/empty-state';

export function PortalAlbumsPage() {
  const navigate = useNavigate();
  const { data: albums } = useQuery({
    queryKey: ['albums'],
    queryFn: platformApi.getAlbums,
  });
  const [keyword, setKeyword] = useState('');
  const [eventType, setEventType] = useState('全部');
  const deferredKeyword = useDeferredValue(keyword);

  const eventTypes = useMemo(
    () => ['全部', ...new Set((albums ?? []).map((item) => item.eventType))],
    [albums],
  );

  const filteredAlbums = useMemo(
    () =>
      (albums ?? []).filter((album) => {
        const hitKeyword =
          !deferredKeyword ||
          [album.name, album.description, album.departmentName, album.location]
            .join(' ')
            .toLowerCase()
            .includes(deferredKeyword.toLowerCase());
        const hitType = eventType === '全部' || album.eventType === eventType;
        return hitKeyword && hitType;
      }),
    [albums, deferredKeyword, eventType],
  );

  return (
    <Stack spacing={3}>
      <Stack spacing={0.75}>
        <Typography variant="h4">活动相册</Typography>
        <Typography color="text.secondary">
          以更轻量的方式浏览活动归档，快速进入你关心的会议、培训和团建相册。
        </Typography>
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
        <TextField
          fullWidth
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="搜索相册名称、部门、地点"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon />
              </InputAdornment>
            ),
          }}
        />
        <TextField
          select
          label="活动类型"
          value={eventType}
          onChange={(event) => setEventType(event.target.value)}
          sx={{ minWidth: { md: 200 } }}
        >
          {eventTypes.map((item) => (
            <MenuItem key={item} value={item}>
              {item}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {!filteredAlbums.length ? (
        <EmptyState title="没有匹配的相册" description="试试更换关键词或活动类型。" />
      ) : (
        <Stack
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          }}
        >
          {filteredAlbums.map((album) => (
            <AlbumCard key={album.id} album={album} onView={(item) => navigate(`/portal/albums/${item.id}`)} />
          ))}
        </Stack>
      )}
    </Stack>
  );
}
