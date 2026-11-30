import {
  Card,
  CardContent,
  Chip,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ApiRequestError } from '../api/makeRequest';
import { userApi } from '../api/userApi';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/StateFeedback';
import { useAuthStore } from '../store/authStore';
import { User, UserRole } from '../types/auth.types';

const ROLE_CHIP_STYLES: Record<
  UserRole,
  { bgcolor: string; color: string }
> = {
  admin: { bgcolor: '#FFE4E6', color: '#BE123C' },
  agent: { bgcolor: '#EEF0FF', color: '#5B62D6' },
  employee: { bgcolor: '#E6F7F2', color: '#2E8B6E' },
};

export const AdminUsersPage = () => {
  const currentUser = useAuthStore((state) => state.user);

  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await userApi.listUsers();
      setUsers(response.data?.users ?? []);
    } catch (error) {
      const msg =
        error instanceof ApiRequestError
          ? error.message
          : 'Failed to load users';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (targetUser: User, newRole: UserRole) => {
    if (newRole === targetUser.role) return;

    setUpdatingUserId(targetUser._id);
    try {
      const response = await userApi.updateUserRole(targetUser._id, newRole);
      if (response.data?.user) {
        setUsers((prev) =>
          prev.map((u) => (u._id === targetUser._id ? response.data!.user : u))
        );
      }
      toast.success(`Updated ${targetUser.name}'s role to ${newRole}`);
    } catch (error) {
      const msg =
        error instanceof ApiRequestError
          ? error.message
          : 'Failed to update user role';
      toast.error(msg);
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <Stack spacing={3}>
      <Stack spacing={0.5}>
        <Typography variant="h5">User Role Management</Typography>
        <Typography variant="body2" color="text.secondary">
          Assign Employee, Support Agent, or Admin roles to workspace users.
        </Typography>
      </Stack>

      {isLoading ? (
        <LoadingState message="Loading users..." />
      ) : errorMessage ? (
        <ErrorState message={errorMessage} onRetry={fetchUsers} />
      ) : users.length === 0 ? (
        <EmptyState
          title="No users found"
          description="There are no users registered yet."
        />
      ) : (
        <>
          {/* Desktop Table */}
          <Card sx={{ display: { xs: 'none', md: 'block' } }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#FAFBFD' }}>
                    <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Current Role</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Change Role</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((u) => {
                    const isSelf = u._id === currentUser?._id;
                    const chipStyle = ROLE_CHIP_STYLES[u.role];
                    return (
                      <TableRow key={u._id}>
                        <TableCell>
                          <Typography variant="subtitle2" fontWeight={600}>
                            {u.name} {isSelf && '(You)'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {u.email}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={u.role}
                            size="small"
                            sx={{
                              ...chipStyle,
                              fontWeight: 600,
                              textTransform: 'capitalize',
                              borderRadius: '8px',
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ width: 200 }}>
                          <TextField
                            select
                            size="small"
                            value={u.role}
                            disabled={isSelf || updatingUserId === u._id}
                            onChange={(e) =>
                              handleRoleChange(u, e.target.value as UserRole)
                            }
                          >
                            <MenuItem value="employee">Employee</MenuItem>
                            <MenuItem value="agent">Agent</MenuItem>
                            <MenuItem value="admin">Admin</MenuItem>
                          </TextField>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>

          {/* Mobile Cards */}
          <Stack spacing={2} sx={{ display: { xs: 'flex', md: 'none' } }}>
            {users.map((u) => {
              const isSelf = u._id === currentUser?._id;
              const chipStyle = ROLE_CHIP_STYLES[u.role];
              return (
                <Card key={u._id}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Stack spacing={1.5}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Typography variant="subtitle1" fontWeight={600}>
                          {u.name} {isSelf && '(You)'}
                        </Typography>
                        <Chip
                          label={u.role}
                          size="small"
                          sx={{
                            ...chipStyle,
                            fontWeight: 600,
                            textTransform: 'capitalize',
                            borderRadius: '8px',
                          }}
                        />
                      </Stack>

                      <Typography variant="body2" color="text.secondary">
                        {u.email}
                      </Typography>

                      <TextField
                        select
                        label="Role"
                        size="small"
                        value={u.role}
                        disabled={isSelf || updatingUserId === u._id}
                        onChange={(e) =>
                          handleRoleChange(u, e.target.value as UserRole)
                        }
                      >
                        <MenuItem value="employee">Employee</MenuItem>
                        <MenuItem value="agent">Agent</MenuItem>
                        <MenuItem value="admin">Admin</MenuItem>
                      </TextField>
                    </Stack>
                  </CardContent>
                </Card>
              );
            })}
          </Stack>
        </>
      )}
    </Stack>
  );
};
