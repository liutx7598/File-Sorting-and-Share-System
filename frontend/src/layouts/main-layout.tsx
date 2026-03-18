import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import CollectionsRoundedIcon from '@mui/icons-material/CollectionsRounded';
import PermMediaRoundedIcon from '@mui/icons-material/PermMediaRounded';
import PersonSearchRoundedIcon from '@mui/icons-material/PersonSearchRounded';
import ShareRoundedIcon from '@mui/icons-material/ShareRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import TravelExploreRoundedIcon from '@mui/icons-material/TravelExploreRounded';
import {
  AppBar,
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { useAuth } from '../store/auth-context';

const drawerWidth = 272;

const navigationItems = [
  { label: '工作台', path: '/', icon: <DashboardRoundedIcon /> },
  { label: '用户管理', path: '/users', icon: <GroupsRoundedIcon /> },
  { label: '相册管理', path: '/albums', icon: <CollectionsRoundedIcon /> },
  { label: '照片管理', path: '/photos', icon: <PermMediaRoundedIcon /> },
  { label: '人员底库', path: '/persons', icon: <GroupsRoundedIcon /> },
  { label: 'AI 检索', path: '/search', icon: <PersonSearchRoundedIcon /> },
  { label: '共享中心', path: '/shares', icon: <ShareRoundedIcon /> },
  { label: '系统管理', path: '/settings', icon: <SettingsRoundedIcon /> },
];

function NavigationContent({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <Stack sx={{ height: '100%' }}>
      <Box sx={{ px: 3, py: 3 }}>
        <Typography variant="overline" color="primary.main">
          AI Photo Hub
        </Typography>
        <Typography variant="h5" sx={{ mt: 0.5 }}>
          照片资产中心
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          企业活动影像、人物标签与自然语言检索统一入口
        </Typography>
      </Box>
      <List sx={{ px: 2, flexGrow: 1 }}>
        {navigationItems.map((item) => (
          <ListItemButton
            key={item.path}
            component={RouterLink}
            to={item.path}
            selected={location.pathname === item.path}
            onClick={onNavigate}
            sx={{ borderRadius: 3, mb: 1, py: 1.2 }}
          >
            <ListItemIcon sx={{ minWidth: 42 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
      <Divider />
      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ p: 2.5 }}>
        <Avatar src={user?.avatarUrl} alt={user?.realName} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography fontWeight={700} noWrap>
            {user?.realName}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {user?.roleName}
          </Typography>
        </Box>
        <IconButton
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          <LogoutRoundedIcon />
        </IconButton>
      </Stack>
    </Stack>
  );
}

export function MainLayout() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('lg'));
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          width: { lg: `calc(100% - ${drawerWidth}px)` },
          ml: { lg: `${drawerWidth}px` },
          backdropFilter: 'blur(20px)',
          backgroundColor: 'rgba(248, 251, 255, 0.8)',
          borderBottom: '1px solid rgba(14, 92, 173, 0.08)',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', gap: 2 }}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            {!isDesktop && (
              <IconButton onClick={() => setMobileOpen(true)}>
                <MenuRoundedIcon />
              </IconButton>
            )}
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                企业内部照片管理平台
              </Typography>
              <Typography variant="h6">智能照片管理与人物快速检索共享平台</Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <IconButton component={RouterLink} to="/portal" title="切换到用户端">
              <TravelExploreRoundedIcon />
            </IconButton>
            <Avatar sx={{ bgcolor: 'primary.main' }}>AI</Avatar>
          </Stack>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { lg: drawerWidth }, flexShrink: { lg: 0 } }}>
        <Drawer
          open={!isDesktop && mobileOpen}
          onClose={() => setMobileOpen(false)}
          variant="temporary"
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', lg: 'none' },
            '& .MuiDrawer-paper': { width: drawerWidth },
          }}
        >
          <NavigationContent onNavigate={() => setMobileOpen(false)} />
        </Drawer>
        <Drawer
          open
          variant="permanent"
          sx={{
            display: { xs: 'none', lg: 'block' },
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              borderRight: '1px solid rgba(14, 92, 173, 0.08)',
              boxSizing: 'border-box',
            },
          }}
        >
          <NavigationContent />
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, width: { lg: `calc(100% - ${drawerWidth}px)` } }}>
        <Toolbar />
        <Box sx={{ p: { xs: 2, md: 3 } }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
