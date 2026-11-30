import { Box, CircularProgress, CssBaseline, ThemeProvider } from '@mui/material';
import { lazy, Suspense, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { authApi } from './api/authApi';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicOnlyRoute } from './components/PublicOnlyRoute';
import { RoleRoute } from './components/RoleRoute';
import { useAuthStore } from './store/authStore';
import { theme } from './theme/theme';

const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const SignupPage = lazy(() =>
  import('./pages/SignupPage').then((m) => ({ default: m.SignupPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const TicketDetailsPage = lazy(() =>
  import('./pages/TicketDetailsPage').then((m) => ({
    default: m.TicketDetailsPage,
  }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const AdminUsersPage = lazy(() =>
  import('./pages/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);

const PageFallback = () => (
  <Box
    sx={{
      minHeight: '60vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <CircularProgress />
  </Box>
);

export const App = () => {
  const { setAuth, setInitialized, clearAuth } = useAuthStore();

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const refreshRes = await authApi.refresh();
        const accessToken = refreshRes.data?.accessToken;
        const user = refreshRes.data?.user;
        if (accessToken && user) {
          setAuth(user, accessToken);
        } else {
          clearAuth();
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
        <Suspense fallback={<PageFallback />}>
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
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
