import AutoFixHighRoundedIcon from '@mui/icons-material/AutoFixHighRounded';
import PersonSearchRoundedIcon from '@mui/icons-material/PersonSearchRounded';
import { useQuery } from '@tanstack/react-query';
import {
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { platformApi } from '../api/services';
import { PersonCard } from '../components/person-card';
import { PhotoGrid } from '../components/photo-grid';

export function PortalPeoplePage() {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { data: persons } = useQuery({ queryKey: ['persons'], queryFn: platformApi.getPersons });
  const { data: personDetail } = useQuery({
    queryKey: ['person', selectedId],
    queryFn: () => platformApi.getPerson(selectedId as number),
    enabled: selectedId !== null,
  });

  useEffect(() => {
    if (!selectedId && persons?.length) {
      setSelectedId(persons[0].id);
    }
  }, [persons, selectedId]);

  return (
    <Stack spacing={3}>
      <Stack spacing={0.75}>
        <Typography variant="h4">快速找人</Typography>
        <Typography color="text.secondary">
          从人员底库出发查看某人出现过的活动照片，适合宣传、培训和资料整理场景。
        </Typography>
      </Stack>

      <Stack
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', xl: '360px 1fr' },
        }}
      >
        <Stack spacing={2}>
          {persons?.map((person) => (
            <PersonCard
              key={person.id}
              person={person}
              selected={selectedId === person.id}
              onClick={() => setSelectedId(person.id)}
            />
          ))}
        </Stack>

        <Stack spacing={2}>
          {personDetail && (
            <Card>
              <CardContent>
                <Stack spacing={1.5}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <PersonSearchRoundedIcon color="primary" />
                    <Typography variant="h5">{personDetail.name}</Typography>
                  </Stack>
                  <Typography color="text.secondary">
                    {personDetail.departmentName} · {personDetail.title}
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {personDetail.labels.map((item) => (
                      <Chip key={item} label={item} color="primary" variant="outlined" />
                    ))}
                    <Chip
                      icon={<AutoFixHighRoundedIcon />}
                      label={personDetail.featureStatus === 'READY' ? '识别能力已就绪' : '识别特征待更新'}
                      color={personDetail.featureStatus === 'READY' ? 'success' : 'warning'}
                    />
                  </Stack>
                  <Typography color="text.secondary">
                    相关照片 {personDetail.relatedPhotoCount} 张
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          )}

          <PhotoGrid
            photos={personDetail?.relatedPhotos ?? []}
            onOpen={(photo) => navigate(`/portal/photos/${photo.id}`)}
            emptyTitle="当前人员暂无关联照片"
            emptyDescription="后续识别或人工修正后，这里会展示对应结果。"
          />
        </Stack>
      </Stack>
    </Stack>
  );
}
