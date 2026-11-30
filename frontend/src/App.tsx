import { CssBaseline, ThemeProvider } from '@mui/material';
import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { authApi } from './api/authApi';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicOnlyRoute } from './components/PublicOnlyRoute';
import { RoleRoute } from './components/RoleRoute';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { ProfilePage } from './pages/ProfilePage';
import { SignupPage } from './pages/SignupPage';
import { TicketDetailsPage } from './pages/TicketDetailsPage';
import { useAuthStore } from './store/authStore';
import { theme } from './theme/theme';

export const App = () => {
  const { setAuth, setInitialized, clearAuth } = useAuthStore();

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const refreshRes = await authApi.refresh();
        const accessToken = refreshRes.data?.accessToken;
        if (accessToken) {
          useAuthStore.getState().setAccessToken(accessToken);
          const profileRes = await authApi.getProfile();
          if (profileRes.data?.user) {
            setAuth(profileRes.data.user, accessToken);
          }
        }
      } catch {
        clearAuth();
      } finally {
        setInitialized(true);
      }
    };

    restoreSession();
  }, [setAuth, setInitialized, clearAuth]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: '12px',
            background: '#FFFFFF',
            color: '#2D3142',
            border: '1px solid #ECEEF6',
            boxShadow: '0 8px 24px rgba(45, 49, 66, 0.08)',
          },
        }}
      />
      <BrowserRouter>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/tickets/:id" element={<TicketDetailsPage />} />
              <Route path="/profile" element={<ProfilePage />} />

              <Route element={<RoleRoute allowedRoles={['admin']} />}>
                <Route path="/admin/users" element={<AdminUsersPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
