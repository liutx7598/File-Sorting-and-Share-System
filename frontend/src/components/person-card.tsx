import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import { Avatar, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import type { Person } from '../types';

export function PersonCard({ person, selected, onClick }: { person: Person; selected?: boolean; onClick?: () => void }) {
  return (
    <Card
      onClick={onClick}
      sx={{
        cursor: onClick ? 'pointer' : 'default',
        borderColor: selected ? 'primary.main' : undefined,
      }}
    >
      <CardContent>
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar src={person.avatarUrl} alt={person.name} sx={{ width: 56, height: 56 }} />
          <Stack spacing={0.5} sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1" fontWeight={700}>
              {person.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {person.departmentName} · {person.title}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Chip label={person.featureStatus === 'READY' ? '特征已就绪' : '待更新'} size="small" color={person.featureStatus === 'READY' ? 'success' : 'warning'} />
              <Chip label={`${person.relatedPhotoCount} 张相关照片`} size="small" variant="outlined" />
              <Chip icon={<BoltRoundedIcon />} label={person.employeeNo} size="small" variant="outlined" />
            </Stack>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
