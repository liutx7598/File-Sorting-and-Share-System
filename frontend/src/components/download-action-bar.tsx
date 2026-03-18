import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { Button, Card, CardContent, Stack, Typography } from '@mui/material';

export function DownloadActionBar({
  selectedCount,
  onClear,
  onDownload,
}: {
  selectedCount: number;
  onClear: () => void;
  onDownload: () => void;
}) {
  if (!selectedCount) {
    return null;
  }

  return (
    <Card
      sx={{
        position: 'sticky',
        bottom: 16,
        zIndex: 5,
      }}
    >
      <CardContent>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2} alignItems={{ xs: 'flex-start', md: 'center' }}>
          <Typography fontWeight={700}>已选择 {selectedCount} 张照片，可直接批量下载</Typography>
          <Stack direction="row" spacing={1.5}>
            <Button variant="text" onClick={onClear}>
              清空选择
            </Button>
            <Button variant="contained" startIcon={<DownloadRoundedIcon />} onClick={onDownload}>
              批量下载
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
