import { Card, CardContent, Stack, Typography } from '@mui/material';

export function FilterPanel({
  title = '筛选条件',
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="h6">{title}</Typography>
          {children}
        </Stack>
      </CardContent>
    </Card>
  );
}
