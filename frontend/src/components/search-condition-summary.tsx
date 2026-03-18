import { Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import type { SearchParsedQuery } from '../types';

export function SearchConditionSummary({ parsedQuery }: { parsedQuery: SearchParsedQuery }) {
  const items = [
    ...parsedQuery.personNames.map((name) => `人物：${name}`),
    parsedQuery.departmentName ? `部门：${parsedQuery.departmentName}` : null,
    parsedQuery.eventType ? `活动：${parsedQuery.eventType}` : null,
    parsedQuery.dateRange ? `时间：${parsedQuery.dateRange.start.slice(0, 10)} 至 ${parsedQuery.dateRange.end.slice(0, 10)}` : null,
    `照片类型：${parsedQuery.photoType}`,
    `意图：${parsedQuery.intent}`,
  ].filter(Boolean) as string[];

  return (
    <Card>
      <CardContent>
        <Stack spacing={1.5}>
          <Typography variant="h6">检索条件回显</Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {items.map((item) => (
              <Chip key={item} label={item} color="primary" variant="outlined" />
            ))}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
