import { Add, Clear, Search } from '@mui/icons-material';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  InputAdornment,
  MenuItem,
  Pagination,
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
import { useNavigate } from 'react-router-dom';
import { ApiRequestError } from '../api/makeRequest';
import { getSocket } from '../api/socket';
import { ticketApi } from '../api/ticketApi';
import { CreateTicketDialog } from '../components/CreateTicketDialog';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/StateFeedback';
import { PriorityBadge, StatusBadge } from '../components/TicketBadges';
import { useDebounce } from '../hooks';
import { useAuthStore } from '../store/authStore';
import { PaginationMeta } from '../types/auth.types';
import { Ticket, TicketPriority, TicketStatus } from '../types/ticket.types';

const PAGE_LIMIT = 10;

const formatDate = (isoDate: string) =>
  new Date(isoDate).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { user, accessToken } = useAuthStore();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
  });

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 350);
  const [statusFilter, setStatusFilter] = useState<TicketStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | ''>('');
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const fetchTickets = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await ticketApi.listTickets({
        search: debouncedSearch,
        status: statusFilter,
        priority: priorityFilter,
        page,
        limit: PAGE_LIMIT,
      });

      setTickets(response.data?.tickets ?? []);
      if (response.meta) {
        setMeta(response.meta);
      }
    } catch (error) {
      const msg =
        error instanceof ApiRequestError
          ? error.message
          : 'Failed to load tickets';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, statusFilter, priorityFilter, page]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  useEffect(() => {
    if (!accessToken) return;

    const socket = getSocket(accessToken);
    const handleStatusUpdated = (payload: { ticket: Ticket }) => {
      setTickets((prev) =>
        prev.map((t) => (t._id === payload.ticket._id ? payload.ticket : t))
      );
    };

    socket.on('ticket:statusUpdated', handleStatusUpdated);
    return () => {
      socket.off('ticket:statusUpdated', handleStatusUpdated);
    };
  }, [accessToken]);

  const hasActiveFilters = Boolean(
    searchInput.trim() || statusFilter || priorityFilter
  );

  const handleClearFilters = () => {
    setSearchInput('');
    setStatusFilter('');
    setPriorityFilter('');
    setPage(1);
  };

  const isEmployee = user?.role === 'employee';

  return (
    <Stack spacing={3}>
      {/* Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
      >
        <Box>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Typography variant="h5">
              {isEmployee ? 'My Support Tickets' : 'All Support Tickets'}
            </Typography>
            <Chip
              label={`${meta.total} total`}
              size="small"
              sx={{
                bgcolor: '#EEF0FF',
                color: 'primary.dark',
                fontWeight: 600,
              }}
            />
          </Stack>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            {isEmployee
              ? 'Track your submitted requests and view agent updates.'
              : 'Review, assign, and resolve support tickets across the team.'}
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateOpen(true)}
        >
          New Ticket
        </Button>
      </Stack>

      {/* Search & Filter Bar */}
      <Card>
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems={{ xs: 'stretch', md: 'center' }}
          >
            <TextField
              placeholder="Search tickets by title..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              size="small"
              sx={{ flex: 2 }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              select
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as TicketStatus | '');
                setPage(1);
              }}
              size="small"
              sx={{ flex: 1, minWidth: { md: 160 } }}
            >
              <MenuItem value="">All Statuses</MenuItem>
              <MenuItem value="open">Open</MenuItem>
              <MenuItem value="in_progress">In Progress</MenuItem>
              <MenuItem value="resolved">Resolved</MenuItem>
              <MenuItem value="closed">Closed</MenuItem>
            </TextField>

            <TextField
              select
              label="Priority"
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value as TicketPriority | '');
                setPage(1);
              }}
              size="small"
              sx={{ flex: 1, minWidth: { md: 150 } }}
            >
              <MenuItem value="">All Priorities</MenuItem>
              <MenuItem value="low">Low</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="high">High</MenuItem>
            </TextField>

            {hasActiveFilters && (
              <Button
                variant="outlined"
                color="inherit"
                startIcon={<Clear />}
                onClick={handleClearFilters}
                sx={{ whiteSpace: 'nowrap' }}
              >
                Clear
              </Button>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Listing Content */}
      {isLoading ? (
        <LoadingState message="Loading support tickets..." />
      ) : errorMessage ? (
        <ErrorState message={errorMessage} onRetry={fetchTickets} />
      ) : tickets.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'No matching tickets' : 'No tickets yet'}
          description={
            hasActiveFilters
              ? 'No tickets match your current search or filter criteria.'
              : 'Raise your first support ticket and our team will assist you.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="outlined" onClick={handleClearFilters}>
                Clear Filters
              </Button>
            ) : (
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setCreateOpen(true)}
              >
                Create Ticket
              </Button>
            )
          }
        />
      ) : (
        <>
          {/* Desktop Table View */}
          <Card sx={{ display: { xs: 'none', md: 'block' } }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#FAFBFD' }}>
                    <TableCell sx={{ fontWeight: 700 }}>Title</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Priority</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Created By</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Assigned To</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Created</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tickets.map((ticket) => (
                    <TableRow
                      key={ticket._id}
                      hover
                      onClick={() => navigate(`/tickets/${ticket._id}`)}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {ticket.title}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <PriorityBadge priority={ticket.priority} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={ticket.status} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {ticket.createdBy?.name ?? 'Unknown'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          color={
                            ticket.assignedTo ? 'text.primary' : 'text.secondary'
                          }
                        >
                          {ticket.assignedTo?.name ?? 'Unassigned'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(ticket.createdAt)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>

          {/* Mobile Card View */}
          <Stack spacing={2} sx={{ display: { xs: 'flex', md: 'none' } }}>
            {tickets.map((ticket) => (
              <Card
                key={ticket._id}
                onClick={() => navigate(`/tickets/${ticket._id}`)}
                sx={{ cursor: 'pointer' }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Stack spacing={1.5}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {ticket.title}
                    </Typography>

                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      <PriorityBadge priority={ticket.priority} />
                      <StatusBadge status={ticket.status} />
                    </Stack>

                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      color="text.secondary"
                    >
                      <Typography variant="caption">
                        By: {ticket.createdBy?.name ?? 'Unknown'}
                      </Typography>
                      <Typography variant="caption">
                        Assigned: {ticket.assignedTo?.name ?? 'Unassigned'}
                      </Typography>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <Stack alignItems="center" pt={1}>
              <Pagination
                count={meta.totalPages}
                page={page}
                onChange={(_e, value) => setPage(value)}
                color="primary"
                shape="rounded"
              />
            </Stack>
          )}
        </>
      )}

      <CreateTicketDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          setPage(1);
          fetchTickets();
        }}
      />
    </Stack>
  );
};
