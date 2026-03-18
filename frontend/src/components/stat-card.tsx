import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import { Card, CardContent, Stack, Typography } from '@mui/material';

export function StatCard({
  label,
  value,
  unit,
  trend,
}: {
  label: string;
  value: number;
  unit: string;
  trend: string;
}) {
  return (
    <Card
      sx={{
        background:
          'linear-gradient(145deg, rgba(255,255,255,0.98) 0%, rgba(237,244,255,0.95) 100%)',
      }}
    >
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Stack spacing={1}>
            <Typography color="text.secondary" variant="body2">
              {label}
            </Typography>
            <Stack direction="row" alignItems="baseline" spacing={0.75}>
              <Typography variant="h4">{value}</Typography>
              <Typography color="text.secondary">{unit}</Typography>
            </Stack>
          </Stack>
          <Stack direction="row" spacing={0.5} alignItems="center" color="success.main">
            <TrendingUpRoundedIcon fontSize="small" />
            <Typography variant="body2" fontWeight={700}>
              {trend}
            </Typography>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
