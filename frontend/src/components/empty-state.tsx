import ImageSearchRoundedIcon from '@mui/icons-material/ImageSearchRounded';
import { Stack, Typography } from '@mui/material';

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <Stack
      spacing={1}
      alignItems="center"
      justifyContent="center"
      sx={{
        minHeight: 220,
        borderRadius: 4,
        border: '1px dashed rgba(14,92,173,0.22)',
        backgroundColor: 'rgba(255,255,255,0.6)',
        textAlign: 'center',
        p: 3,
      }}
    >
      <ImageSearchRoundedIcon color="primary" sx={{ fontSize: 40 }} />
      <Typography variant="h6">{title}</Typography>
      <Typography color="text.secondary">{description}</Typography>
    </Stack>
  );
}
