import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { useMutation } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { platformApi } from '../api/services';
import { NLQueryInput } from '../components/nl-query-input';
import { PhotoGrid } from '../components/photo-grid';
import { PreviewDrawer } from '../components/preview-drawer';
import { SearchConditionSummary } from '../components/search-condition-summary';
import type { Photo } from '../types';

export function PortalSearchPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialQuery = (location.state as { query?: string } | null)?.query;
  const [query, setQuery] = useState(initialQuery || '帮我找去年培训中有张三的照片');
  const [previewPhoto, setPreviewPhoto] = useState<Photo | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const searchMutation = useMutation({
    mutationFn: platformApi.naturalLanguageSearch,
  });

  const downloadMutation = useMutation({
    mutationFn: platformApi.batchDownload,
    onSuccess: (result) => {
      window.open(result.archiveUrl, '_blank');
      setSelectedIds([]);
    },
  });

  useEffect(() => {
    if (initialQuery) {
      searchMutation.mutate(initialQuery);
    }
  }, [initialQuery]);

  function toggleSelect(photoId: number) {
    setSelectedIds((current) =>
      current.includes(photoId)
        ? current.filter((item) => item !== photoId)
        : [...current, photoId],
    );
  }

  return (
    <Stack spacing={3}>
      <NLQueryInput value={query} onChange={setQuery} onSubmit={() => searchMutation.mutate(query)} />

      {searchMutation.data?.parsedQuery && (
        <SearchConditionSummary parsedQuery={searchMutation.data.parsedQuery} />
      )}

      {searchMutation.data?.parsedQuery.intent === 'DOWNLOAD' && (
        <Alert severity="info">
          当前语句被理解为“下载意图”，你可以先核对结果，再使用批量下载。
        </Alert>
      )}

      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {(searchMutation.data?.suggestions ?? []).map((item) => (
          <Button key={item} variant="outlined" onClick={() => setQuery(item)}>
            {item}
          </Button>
        ))}
      </Stack>

      <Card>
        <CardContent>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'center' }}
            spacing={1.5}
            sx={{ mb: 2 }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <AutoAwesomeRoundedIcon color="primary" />
              <Typography variant="h6">
                搜索结果 {searchMutation.data ? `(${searchMutation.data.results.length})` : ''}
              </Typography>
            </Stack>
            <Button
              variant="contained"
              startIcon={<DownloadRoundedIcon />}
              disabled={!selectedIds.length}
              onClick={() => downloadMutation.mutate(selectedIds)}
            >
              批量下载已选照片
            </Button>
          </Stack>
          <PhotoGrid
            photos={searchMutation.data?.results ?? []}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            onPreview={setPreviewPhoto}
            onOpen={(photo) => navigate(`/portal/photos/${photo.id}`)}
            emptyTitle="输入自然语言开始找图"
            emptyDescription="例如：帮我找去年培训中有李四的照片。"
          />
        </CardContent>
      </Card>

      <PreviewDrawer
        photo={previewPhoto}
        open={Boolean(previewPhoto)}
        onClose={() => setPreviewPhoto(null)}
      />
    </Stack>
  );
}
