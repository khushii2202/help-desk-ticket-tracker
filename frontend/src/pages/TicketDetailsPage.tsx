import {
  ArrowBack,
  AssignmentIndOutlined,
  DeleteOutline,
  Send,
} from '@mui/icons-material';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { ApiRequestError } from '../api/makeRequest';
import { getSocket } from '../api/socket';
import { ticketApi } from '../api/ticketApi';
import { ErrorState, LoadingState } from '../components/StateFeedback';
import { PriorityBadge, StatusBadge } from '../components/TicketBadges';
import { useAuthStore } from '../store/authStore';
import { Ticket, TicketComment, TicketStatus } from '../types/ticket.types';
import {
  AddCommentFormErrors,
  addCommentSchema,
  validateWithZod,
} from '../validations';

const formatDateTime = (isoDate: string) =>
  new Date(isoDate).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const TicketDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, accessToken } = useAuthStore();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [isAssigning, setIsAssigning] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [commentContent, setCommentContent] = useState('');
  const [commentErrors, setCommentErrors] = useState<AddCommentFormErrors>({});
  const [isAddingComment, setIsAddingComment] = useState(false);

  const fetchTicketDetails = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await ticketApi.getTicketById(id);
      if (response.data) {
        setTicket(response.data.ticket);
        setComments(response.data.comments);
      }
    } catch (error) {
      const msg =
        error instanceof ApiRequestError
          ? error.message
          : 'Failed to load ticket details';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTicketDetails();
  }, [fetchTicketDetails]);

  useEffect(() => {
    if (!id || !accessToken) return;

    const socket = getSocket(accessToken);
    socket.emit('ticket:join', id);

    const handleStatusUpdated = (payload: { ticket: Ticket }) => {
      if (payload.ticket._id === id) {
        setTicket(payload.ticket);
      }
    };

    const handleCommentAdded = (payload: {
      ticketId: string;
      comment: TicketComment;
    }) => {
      if (payload.ticketId !== id) return;
      setComments((prev) =>
        prev.some((c) => c._id === payload.comment._id)
          ? prev
          : [...prev, payload.comment]
      );
    };

    socket.on('ticket:statusUpdated', handleStatusUpdated);
    socket.on('ticket:commentAdded', handleCommentAdded);

    return () => {
      socket.emit('ticket:leave', id);
      socket.off('ticket:statusUpdated', handleStatusUpdated);
      socket.off('ticket:commentAdded', handleCommentAdded);
    };
  }, [id, accessToken]);

  const handleAssignToMe = async () => {
    if (!ticket) return;
    setIsAssigning(true);
    try {
      const response = await ticketApi.assignTicketToSelf(ticket._id);
      if (response.data?.ticket) {
        setTicket(response.data.ticket);
      }
      toast.success('Ticket assigned to you');
    } catch (error) {
      const msg =
        error instanceof ApiRequestError
          ? error.message
          : 'Failed to assign ticket';
      toast.error(msg);
    } finally {
      setIsAssigning(false);
    }
  };

  const handleStatusChange = async (newStatus: TicketStatus) => {
    if (!ticket || newStatus === ticket.status) return;
    setIsUpdatingStatus(true);
    try {
      const response = await ticketApi.updateTicketStatus(ticket._id, newStatus);
      if (response.data?.ticket) {
        setTicket(response.data.ticket);
      }
      toast.success('Ticket status updated');
    } catch (error) {
      const msg =
        error instanceof ApiRequestError
          ? error.message
          : 'Failed to update status';
      toast.error(msg);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleDeleteTicket = async () => {
    if (!ticket) return;
    setIsDeleting(true);
    try {
      await ticketApi.deleteTicket(ticket._id);
      toast.success('Ticket deleted');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      const msg =
        error instanceof ApiRequestError
          ? error.message
          : 'Failed to delete ticket';
      toast.error(msg);
      setIsDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  const handleAddComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!ticket) return;

    const validation = validateWithZod(addCommentSchema, {
      content: commentContent,
    });
    setCommentErrors(validation.errors);
    if (!validation.success) return;

    setIsAddingComment(true);
    try {
      const response = await ticketApi.addComment(
        ticket._id,
        validation.data.content
      );
      if (response.data?.comment) {
        setComments((prev) => [...prev, response.data!.comment]);
      }
      setCommentContent('');
      setCommentErrors({});
      toast.success('Comment added');
    } catch (error) {
      const msg =
        error instanceof ApiRequestError
          ? error.message
          : 'Failed to add comment';
      toast.error(msg);
    } finally {
      setIsAddingComment(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading ticket details..." />;
  }

  if (errorMessage) {
    return (
      <Stack spacing={2}>
        <Box>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </Button>
        </Box>
        <ErrorState message={errorMessage} onRetry={fetchTicketDetails} />
      </Stack>
    );
  }

  if (!ticket) {
    return <ErrorState message="Ticket not found" />;
  }

  const isStaff = user?.role === 'agent' || user?.role === 'admin';
  const isOwner = user?._id === ticket.createdBy?._id;
  const isAssignedToMe = user?._id === ticket.assignedTo?._id;
  const canDelete = isOwner && ticket.status === 'open';

  return (
    <Stack spacing={3}>
      {/* Top Bar */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={1.5}
      >
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/dashboard')}
        >
          Back to Dashboard
        </Button>

        {canDelete && (
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteOutline />}
            onClick={() => setDeleteDialogOpen(true)}
          >
            Delete Ticket
          </Button>
        )}
      </Stack>

      {/* Ticket Info Card */}
      <Card>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={2.5}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={1.5}
            >
              <Typography variant="h5">{ticket.title}</Typography>
              <Stack direction="row" spacing={1}>
                <PriorityBadge priority={ticket.priority} />
                <StatusBadge status={ticket.status} />
              </Stack>
            </Stack>

            <Typography
              variant="body1"
              color="text.primary"
              sx={{ whiteSpace: 'pre-line' }}
            >
              {ticket.description}
            </Typography>

            <Divider />

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 2, sm: 4 }}
              flexWrap="wrap"
            >
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Created By
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {ticket.createdBy?.name ?? 'Unknown'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {ticket.createdBy?.email}
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">
                  Assigned To
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {ticket.assignedTo?.name ?? 'Unassigned'}
                </Typography>
                {ticket.assignedTo?.email && (
                  <Typography variant="caption" color="text.secondary">
                    {ticket.assignedTo.email}
                  </Typography>
                )}
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">
                  Created At
                </Typography>
                <Typography variant="body2">
                  {formatDateTime(ticket.createdAt)}
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">
                  Last Updated
                </Typography>
                <Typography variant="body2">
                  {formatDateTime(ticket.updatedAt)}
                </Typography>
              </Box>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Role-Based Ticket Controls */}
      <Card>
        <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
          {isStaff ? (
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems={{ xs: 'stretch', sm: 'center' }}
              justifyContent="space-between"
            >
              <Typography variant="subtitle1" fontWeight={600}>
                Agent Controls
              </Typography>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                alignItems={{ xs: 'stretch', sm: 'center' }}
              >
                <Button
                  variant="outlined"
                  startIcon={
                    isAssigning ? (
                      <CircularProgress size={18} />
                    ) : (
                      <AssignmentIndOutlined />
                    )
                  }
                  sx={{ minWidth: 160 }}
                  disabled={isAssigning || isAssignedToMe}
                  onClick={handleAssignToMe}
                >
                  {isAssignedToMe ? 'Assigned to you' : 'Assign to me'}
                </Button>

                <TextField
                  select
                  label="Status"
                  size="small"
                  value={ticket.status}
                  disabled={isUpdatingStatus}
                  onChange={(e) =>
                    handleStatusChange(e.target.value as TicketStatus)
                  }
                  sx={{ minWidth: 180 }}
                >
                  <MenuItem value="open">Open</MenuItem>
                  <MenuItem value="in_progress">In Progress</MenuItem>
                  <MenuItem value="resolved">Resolved</MenuItem>
                  <MenuItem value="closed">Closed</MenuItem>
                </TextField>
              </Stack>
            </Stack>
          ) : (
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              Only support agents can change the status of this ticket
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Comments Section */}
      <Card>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={3}>
            <Typography variant="h6">
              Comments ({comments.length})
            </Typography>

            {comments.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No comments yet. Start the conversation below.
              </Typography>
            ) : (
              <Stack spacing={2}>
                {comments.map((comment) => (
                  <Box
                    key={comment._id}
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      bgcolor: '#FAFBFD',
                      border: '1px solid #ECEEF6',
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      spacing={1}
                      mb={1}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Avatar
                          sx={{
                            width: 28,
                            height: 28,
                            fontSize: '0.8rem',
                            bgcolor: '#EEF0FF',
                            color: 'primary.dark',
                            fontWeight: 700,
                          }}
                        >
                          {comment.author?.name?.charAt(0).toUpperCase() ?? '?'}
                        </Avatar>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {comment.author?.name ?? 'Unknown'}
                        </Typography>
                        <Chip
                          label={comment.author?.role ?? ''}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: '0.7rem',
                            textTransform: 'capitalize',
                            bgcolor: '#E6F7F2',
                            color: '#2E8B6E',
                          }}
                        />
                      </Stack>

                      <Typography variant="caption" color="text.secondary">
                        {formatDateTime(comment.createdAt)}
                      </Typography>
                    </Stack>

                    <Typography
                      variant="body2"
                      sx={{ whiteSpace: 'pre-line', pl: 0.5 }}
                    >
                      {comment.content}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}

            <Divider />

            <form onSubmit={handleAddComment} noValidate>
              <Stack spacing={2}>
                <TextField
                  label="Add a comment"
                  placeholder="Write your reply..."
                  multiline
                  rows={3}
                  value={commentContent}
                  onChange={(e) => {
                    setCommentContent(e.target.value);
                    if (commentErrors.content) setCommentErrors({});
                  }}
                  error={Boolean(commentErrors.content)}
                  helperText={commentErrors.content}
                />

                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    type="submit"
                    variant="contained"
                    endIcon={
                      isAddingComment ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : (
                        <Send />
                      )
                    }
                    disabled={isAddingComment}
                  >
                    Post Comment
                  </Button>
                </Box>
              </Stack>
            </form>
          </Stack>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => !isDeleting && setDeleteDialogOpen(false)}
      >
        <DialogTitle fontWeight={700}>Delete Ticket?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this ticket? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleDeleteTicket}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              'Delete'
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};
