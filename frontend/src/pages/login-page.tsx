import { zodResolver } from '@hookform/resolvers/zod';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../store/auth-context';

const schema = z.object({
  username: z.string().min(1, '请输入用户名'),
  password: z.string().min(6, '密码至少 6 位'),
});

type FormValues = z.infer<typeof schema>;

const demoAccounts = [
  { username: 'admin', password: 'Admin@123', role: '超级管理员' },
  { username: 'chenyan', password: 'Upload@123', role: '上传人员' },
  { username: 'liwei', password: 'Viewer@123', role: '浏览用户' },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState('');
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      username: 'admin',
      password: 'Admin@123',
    },
  });

  async function onSubmit(values: FormValues) {
    try {
      setErrorMessage('');
      await login(values);
      navigate('/');
    } catch (error) {
      setErrorMessage('登录失败，请检查用户名和密码。');
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        px: 2,
        py: 4,
        background:
          'radial-gradient(circle at top left, rgba(14,92,173,0.18), transparent 30%), linear-gradient(135deg, #F7FBFF 0%, #EDF4FF 45%, #F5F8FC 100%)',
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 1120,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1.1fr 0.9fr' },
          gap: 3,
        }}
      >
        <Card
          sx={{
            display: 'flex',
            alignItems: 'center',
            minHeight: 560,
            background:
              'linear-gradient(135deg, rgba(7,55,109,0.98) 0%, rgba(13,94,173,0.95) 50%, rgba(74,142,217,0.92) 100%)',
            color: '#fff',
          }}
        >
          <CardContent sx={{ p: { xs: 4, md: 6 } }}>
            <Stack spacing={3}>
              <Chip
                icon={<AutoAwesomeRoundedIcon />}
                label="AI + 数字资产管理"
                sx={{ alignSelf: 'flex-start', color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}
                variant="outlined"
              />
              <Typography variant="h3">智能照片管理与人物快速检索共享平台</Typography>
              <Typography sx={{ fontSize: 18, opacity: 0.9, maxWidth: 560 }}>
                集中管理活动照片，自动识别人脸标签，支持自然语言搜索、共享协作与批量下载，适合企业比赛展示和日常办公落地。
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {['照片资产沉淀', 'LLM 意图识别', '人物快速检索', '共享下载'].map((item) => (
                  <Chip key={item} label={item} sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: '#fff' }} />
                ))}
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ minHeight: 560 }}>
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>
            <Stack spacing={3}>
              <Box>
                <Typography variant="overline" color="primary.main">
                  Welcome Back
                </Typography>
                <Typography variant="h4" sx={{ mt: 0.5 }}>
                  登录平台
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                  使用企业账号进入管理后台和 AI 检索中心。
                </Typography>
              </Box>

              {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

              <Stack
                component="form"
                spacing={2}
                onSubmit={handleSubmit(onSubmit)}
              >
                <TextField
                  label="用户名"
                  {...register('username')}
                  error={Boolean(errors.username)}
                  helperText={errors.username?.message}
                />
                <TextField
                  label="密码"
                  type="password"
                  {...register('password')}
                  error={Boolean(errors.password)}
                  helperText={errors.password?.message}
                />
                <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
                  登录系统
                </Button>
              </Stack>

              <Stack spacing={1.25}>
                <Typography variant="subtitle1">演示账号</Typography>
                {demoAccounts.map((account) => (
                  <Button
                    key={account.username}
                    variant="outlined"
                    sx={{ justifyContent: 'space-between' }}
                    onClick={() => {
                      setValue('username', account.username);
                      setValue('password', account.password);
                    }}
                  >
                    <span>{account.username} / {account.password}</span>
                    <span>{account.role}</span>
                  </Button>
                ))}
                <Typography variant="body2" color="text.secondary">
                  登录后可在右上角切换“管理后台”和“用户端”两套界面。
                </Typography>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
