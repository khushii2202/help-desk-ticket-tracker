import { EmailOutlined, PersonOutline, VerifiedUserOutlined } from '@mui/icons-material';
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { authApi } from '../api/authApi';
import { ApiRequestError } from '../api/makeRequest';
import { ErrorState, LoadingState } from '../components/StateFeedback';
import { useAuthStore } from '../store/authStore';
import { UserRole } from '../types/auth.types';

const ROLE_DESCRIPTION: Record<UserRole, string> = {
  employee:
    'Can raise support tickets, view your own tickets, comment on them, and delete open tickets you created.',
  agent:
    'Can view all support tickets, assign tickets to yourself, update ticket statuses, and add comments.',
  admin:
    'Full access to all support tickets, status & assignment controls, and user role management.',
};

export const ProfilePage = () => {
  const { user, setUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await authApi.getProfile();
      if (response.data?.user) {
        setUser(response.data.user);
      }
    } catch (error) {
      const msg =
        error instanceof ApiRequestError
          ? error.message
          : 'Failed to load profile';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (isLoading) {
    return <LoadingState message="Loading your profile..." />;
  }

  if (errorMessage) {
    return <ErrorState message={errorMessage} onRetry={loadProfile} />;
  }

  if (!user) {
    return <ErrorState message="Profile information is unavailable." />;
  }

  return (
    <Stack spacing={3} maxWidth={680} mx="auto">
      <Typography variant="h5">My Profile</Typography>

      <Card>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={3}>
            <Stack direction="row" spacing={2.5} alignItems="center">
              <Avatar
                sx={{
                  width: 64,
                  height: 64,
                  bgcolor: '#EEF0FF',
                  color: 'primary.dark',
                  fontSize: '1.5rem',
                  fontWeight: 700,
                }}
              >
                {user.name.charAt(0).toUpperCase()}
              </Avatar>

              <Box>
                <Typography variant="h6">{user.name}</Typography>
                <Chip
                  label={user.role}
                  size="small"
                  sx={{
                    mt: 0.5,
                    textTransform: 'capitalize',
                    bgcolor: '#E6F7F2',
                    color: '#2E8B6E',
                    fontWeight: 600,
                  }}
                />
              </Box>
            </Stack>

            <Divider />

            <Stack spacing={2}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <PersonOutline color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Full Name
                  </Typography>
                  <Typography variant="body1" fontWeight={500}>
                    {user.name}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1.5} alignItems="center">
                <EmailOutlined color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Email Address
                  </Typography>
                  <Typography variant="body1" fontWeight={500}>
                    {user.email}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1.5} alignItems="flex-start">
                <VerifiedUserOutlined color="action" sx={{ mt: 0.5 }} />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Role Permissions
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mt={0.25}>
                    {ROLE_DESCRIPTION[user.role]}
                  </Typography>
                </Box>
              </Stack>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
};
