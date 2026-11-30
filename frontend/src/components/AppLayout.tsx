import {
  DashboardOutlined,
  Logout,
  ManageAccountsOutlined,
  Menu as MenuIcon,
  PersonOutline,
  SupportAgent,
} from '@mui/icons-material';
import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi';
import { useAuthStore } from '../store/authStore';

export const AppLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, clearAuth } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: <DashboardOutlined /> },
    { label: 'Profile', path: '/profile', icon: <PersonOutline /> },
    ...(user?.role === 'admin'
      ? [
          {
            label: 'User Roles',
            path: '/admin/users',
            icon: <ManageAccountsOutlined />,
          },
        ]
      : []),
  ];

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local state even if request fails
    } finally {
      clearAuth();
      toast.success('Logged out successfully');
      navigate('/login', { replace: true });
    }
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: '#FFFFFF',
          color: 'text.primary',
          borderBottom: '1px solid #ECEEF6',
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between', gap: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <IconButton
                color="inherit"
                edge="start"
                onClick={() => setMobileOpen(true)}
                sx={{ display: { md: 'none' } }}
                aria-label="open navigation menu"
              >
                <MenuIcon />
              </IconButton>

              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                onClick={() => handleNavigate('/dashboard')}
                sx={{ cursor: 'pointer' }}
              >
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '10px',
                    bgcolor: '#EEF0FF',
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <SupportAgent />
                </Box>
                <Typography variant="h6" fontSize={{ xs: '1rem', sm: '1.1rem' }}>
                  Support Tracker
                </Typography>
              </Stack>

              <Stack
                direction="row"
                spacing={0.5}
                sx={{ display: { xs: 'none', md: 'flex' }, ml: 2 }}
              >
                {navItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Button
                      key={item.path}
                      startIcon={item.icon}
                      onClick={() => handleNavigate(item.path)}
                      sx={{
                        px: 2,
                        color: isActive ? 'primary.dark' : 'text.secondary',
                        bgcolor: isActive ? '#EEF0FF' : 'transparent',
                        '&:hover': {
                          bgcolor: isActive ? '#E4E7FF' : '#F6F7FB',
                          boxShadow: 'none',
                        },
                      }}
                    >
                      {item.label}
                    </Button>
                  );
                })}
              </Stack>
            </Stack>

            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Chip
                label={`${user?.name ?? ''} (${user?.role ?? ''})`}
                size="small"
                onClick={() => handleNavigate('/profile')}
                sx={{
                  display: { xs: 'none', sm: 'flex' },
                  textTransform: 'capitalize',
                  bgcolor: '#E6F7F2',
                  color: '#2E8B6E',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              />
              <Button
                variant="outlined"
                size="small"
                startIcon={<Logout />}
                onClick={handleLogout}
              >
                Logout
              </Button>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: 250, p: 1.5 } }}
      >
        <Typography variant="subtitle1" fontWeight={700} sx={{ px: 2, py: 1.5 }}>
          Navigation
        </Typography>
        <List>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <ListItemButton
                key={item.path}
                selected={isActive}
                onClick={() => handleNavigate(item.path)}
                sx={{ borderRadius: 2, mb: 0.5 }}
              >
                <ListItemIcon sx={{ minWidth: 38 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            );
          })}
        </List>
      </Drawer>

      <Container maxWidth="lg" sx={{ py: { xs: 3, sm: 4 } }}>
        <Outlet />
      </Container>
    </Box>
  );
};
