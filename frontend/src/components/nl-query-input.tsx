import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import { Card, CardContent, Stack, Typography } from '@mui/material';
import { SearchBar } from './search-bar';

export function NLQueryInput({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}) {
  return (
    <Card
      sx={{
        background:
          'linear-gradient(135deg, rgba(14,92,173,0.95) 0%, rgba(34,142,211,0.88) 100%)',
        color: '#fff',
      }}
    >
      <CardContent sx={{ p: { xs: 3, md: 4 } }}>
        <Stack spacing={2}>
          <Stack direction="row" spacing={1} alignItems="center">
            <AutoAwesomeRoundedIcon />
            <Typography variant="h5">AI 理解你的需求</Typography>
          </Stack>
          <Typography sx={{ opacity: 0.9 }}>
            例如：帮我找去年培训中有张三的合照，或者下载 2025 年会议中有王老师的图片。
          </Typography>
          <SearchBar
            value={value}
            placeholder="输入自然语言检索语句"
            buttonLabel="AI 搜索"
            onChange={onChange}
            onSubmit={onSubmit}
          />
        </Stack>
      </CardContent>
    </Card>
  );
}
