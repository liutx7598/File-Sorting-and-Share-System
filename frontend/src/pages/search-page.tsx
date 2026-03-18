import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Stack } from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { platformApi } from '../api/services';
import { NLQueryInput } from '../components/nl-query-input';
import { PageContainer } from '../components/page-container';
import { PhotoGrid } from '../components/photo-grid';
import { PreviewDrawer } from '../components/preview-drawer';
import { SearchConditionSummary } from '../components/search-condition-summary';
import type { Photo } from '../types';

export function SearchPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('帮我找去年培训中有张三的照片');
  const [previewPhoto, setPreviewPhoto] = useState<Photo | null>(null);

  const searchMutation = useMutation({
    mutationFn: platformApi.naturalLanguageSearch,
  });

  return (
    <PageContainer
      title="AI 检索中心"
      subtitle="输入自然语言需求，系统自动解析人物、时间、活动类型和操作意图。"
    >
      <Stack spacing={3}>
        <NLQueryInput
          value={query}
          onChange={setQuery}
          onSubmit={() => searchMutation.mutate(query)}
        />

        {searchMutation.data?.parsedQuery && (
          <SearchConditionSummary parsedQuery={searchMutation.data.parsedQuery} />
        )}

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {(searchMutation.data?.suggestions ?? []).map((item) => (
            <Button key={item} variant="outlined" onClick={() => setQuery(item)}>
              {item}
            </Button>
          ))}
        </Stack>

        <PhotoGrid
          photos={searchMutation.data?.results ?? []}
          onPreview={setPreviewPhoto}
          onOpen={(photo) => navigate(`/photos/${photo.id}`)}
          emptyTitle="输入语句开始检索"
          emptyDescription="系统会把自然语言自动拆解成结构化检索条件。"
        />
      </Stack>

      <PreviewDrawer photo={previewPhoto} open={Boolean(previewPhoto)} onClose={() => setPreviewPhoto(null)} />
    </PageContainer>
  );
}
