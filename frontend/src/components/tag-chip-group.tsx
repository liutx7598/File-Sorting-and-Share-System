import { Chip, Stack } from '@mui/material';

export function TagChipGroup({ tags, color = 'default' }: { tags: string[]; color?: 'default' | 'primary' | 'success' | 'warning' }) {
  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      {tags.map((tag) => (
        <Chip key={tag} label={tag} size="small" color={color} />
      ))}
    </Stack>
  );
}
