import { CircularProgress, Stack } from '@mui/material';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { MainLayout } from '../layouts/main-layout';
import { UserPortalLayout } from '../layouts/user-portal-layout';
import { useAuth } from '../store/auth-context';
import { AlbumDetailPage } from '../pages/album-detail-page';
import { AlbumsPage } from '../pages/albums-page';
import { DashboardPage } from '../pages/dashboard-page';
import { LoginPage } from '../pages/login-page';
import { PersonsPage } from '../pages/persons-page';
import { PortalAlbumDetailPage } from '../pages/portal-album-detail-page';
import { PortalAlbumsPage } from '../pages/portal-albums-page';
import { PortalHomePage } from '../pages/portal-home-page';
import { PortalPeoplePage } from '../pages/portal-people-page';
import { PortalPhotoDetailPage } from '../pages/portal-photo-detail-page';
import { PortalPhotosPage } from '../pages/portal-photos-page';
import { PortalSearchPage } from '../pages/portal-search-page';
import { PortalSharesPage } from '../pages/portal-shares-page';
import { PhotoDetailPage } from '../pages/photo-detail-page';
import { PhotosPage } from '../pages/photos-page';
import { SearchPage } from '../pages/search-page';
import { SettingsPage } from '../pages/settings-page';
import { SharesPage } from '../pages/shares-page';
import { UsersPage } from '../pages/users-page';

function ProtectedOutlet() {
  const { token, ready } = useAuth();

  if (!ready) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ minHeight: '100vh' }}>
        <CircularProgress />
      </Stack>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export function AppRoutes() {
  const { token } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={token ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route element={<ProtectedOutlet />}>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="albums" element={<AlbumsPage />} />
          <Route path="albums/:id" element={<AlbumDetailPage />} />
          <Route path="photos" element={<PhotosPage />} />
          <Route path="photos/:id" element={<PhotoDetailPage />} />
          <Route path="persons" element={<PersonsPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="shares" element={<SharesPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        <Route path="/portal" element={<UserPortalLayout />}>
          <Route index element={<PortalHomePage />} />
          <Route path="search" element={<PortalSearchPage />} />
          <Route path="albums" element={<PortalAlbumsPage />} />
          <Route path="albums/:id" element={<PortalAlbumDetailPage />} />
          <Route path="photos" element={<PortalPhotosPage />} />
          <Route path="photos/:id" element={<PortalPhotoDetailPage />} />
          <Route path="people" element={<PortalPeoplePage />} />
          <Route path="shares" element={<PortalSharesPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={token ? '/' : '/login'} replace />} />
    </Routes>
  );
}
