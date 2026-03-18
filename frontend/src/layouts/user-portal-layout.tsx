import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import CollectionsRoundedIcon from '@mui/icons-material/CollectionsRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import PermMediaRoundedIcon from '@mui/icons-material/PermMediaRounded';
import PersonSearchRoundedIcon from '@mui/icons-material/PersonSearchRounded';
import ShareRoundedIcon from '@mui/icons-material/ShareRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth-context';

const portalNavItems = [
  { label: '首页', path: '/portal', icon: <DashboardRoundedIcon /> },
  { label: 'AI 找图', path: '/portal/search', icon: <AutoAwesomeRoundedIcon /> },
  { label: '活动相册', path: '/portal/albums', icon: <CollectionsRoundedIcon /> },
  { label: '照片广场', path: '/portal/photos', icon: <PermMediaRoundedIcon /> },
  { label: '快速找人', path: '/portal/people', icon: <PersonSearchRoundedIcon /> },
  { label: '共享与下载', path: '/portal/shares', icon: <ShareRoundedIcon /> },
];

function PortalNav({
  orientation = 'row',
  onNavigate,
}: {
  orientation?: 'row' | 'column';
  onNavigate?: () => void;
}) {
  const location = useLocation();

  return (
    <Stack
      direction={orientation}
      spacing={orientation === 'row' ? 1 : 1.5}
      alignItems={orientation === 'row' ? 'center' : 'stretch'}
    >
      {portalNavItems.map((item) => {
        const selected =
          item.path === '/portal'
            ? location.pathname === '/portal'
            : location.pathname.startsWith(item.path);

        return (
          <Button
            key={item.path}
            component={RouterLink}
            to={item.path}
            onClick={onNavigate}
            color={selected ? 'primary' : 'inherit'}
            variant={selected ? 'contained' : 'text'}
            startIcon={item.icon}
            sx={{
              justifyContent: orientation === 'column' ? 'flex-start' : 'center',
              borderRadius: 99,
              px: 2,
            }}
          >
            {item.label}
          </Button>
        );
      })}
    </Stack>
  );
}

export function UserPortalLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const showHero = location.pathname === '/portal';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background:
          'radial-gradient(circle at top left, rgba(14,92,173,0.14), transparent 26%), radial-gradient(circle at top right, rgba(42,157,143,0.12), transparent 24%), linear-gradient(180deg, #F8FBFF 0%, #F4F7FB 100%)',
      }}
    >
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{
          backdropFilter: 'blur(22px)',
          borderBottom: '1px solid rgba(14, 92, 173, 0.08)',
          backgroundColor: 'rgba(248, 251, 255, 0.72)',
        }}
      >
        <Toolbar sx={{ gap: 2 }}>
          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ flexGrow: 1 }}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>AI</Avatar>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>
                智能找图用户端
              </Typography>
              <Typography variant="body2" color="text.secondary">
                面向普通用户的找图、看图、下载与共享入口
              </Typography>
            </Box>
          </Stack>

          <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
            <PortalNav />
          </Box>

          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              component={RouterLink}
              to="/"
              startIcon={<ShieldRoundedIcon />}
              variant="outlined"
              sx={{ display: { xs: 'none', md: 'inline-flex' } }}
            >
              管理后台
            </Button>
            <Stack sx={{ display: { xs: 'none', md: 'flex' } }}>
              <Typography variant="body2" fontWeight={700}>
                {user?.realName}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.roleName}
              </Typography>
            </Stack>
            <IconButton
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              <LogoutRoundedIcon />
            </IconButton>
            <IconButton sx={{ display: { xs: 'inline-flex', lg: 'none' } }} onClick={() => setMobileOpen(true)}>
              <MenuRoundedIcon />
            </IconButton>
          </Stack>
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: 'block', lg: 'none' } }}
      >
        <Stack spacing={2} sx={{ width: 280, p: 2 }}>
          <PortalNav orientation="column" onNavigate={() => setMobileOpen(false)} />
          <Button component={RouterLink} to="/" variant="outlined" startIcon={<ShieldRoundedIcon />}>
            管理后台
          </Button>
        </Stack>
      </Drawer>

      {showHero && (
        <Box
          sx={{
            borderBottom: '1px solid rgba(14,92,173,0.08)',
            background:
              'linear-gradient(145deg, rgba(7,55,109,0.96) 0%, rgba(13,94,173,0.92) 48%, rgba(42,157,143,0.82) 100%)',
            color: '#fff',
          }}
        >
          <Container maxWidth="xl" sx={{ py: { xs: 6, md: 8 } }}>
            <Stack spacing={2.5} maxWidth={760}>
              <Typography variant="overline" sx={{ opacity: 0.85 }}>
                USER PORTAL
              </Typography>
              <Typography variant="h3">
                把“我记得这张照片里有谁”变成一秒钟的自然语言检索
              </Typography>
              <Typography sx={{ fontSize: 18, opacity: 0.92 }}>
                普通用户只需要关注找图、看图、按人物或活动定位照片，以及批量下载和共享，不需要进入复杂的后台配置流程。
              </Typography>
            </Stack>
          </Container>
        </Box>
      )}

      <Container maxWidth="xl" sx={{ py: { xs: 3, md: 4 } }}>
        <Outlet />
      </Container>
    </Box>
  );
}
