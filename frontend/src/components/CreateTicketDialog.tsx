import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { FormEvent, useState } from 'react';
import toast from 'react-hot-toast';
import { ApiRequestError } from '../api/makeRequest';
import { ticketApi } from '../api/ticketApi';
import { TicketPriority } from '../types/ticket.types';
import {
  CreateTicketFormErrors,
  createTicketSchema,
  validateWithZod,
} from '../validations';

interface CreateTicketDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export const CreateTicketDialog = ({
  open,
  onClose,
  onCreated,
}: CreateTicketDialogProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [errors, setErrors] = useState<CreateTicketFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setPriority('medium');
    setErrors({});
  };

  const handleClose = () => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateWithZod(createTicketSchema, {
      title,
      description,
      priority,
    });
    setErrors(validation.errors);
    if (!validation.success) return;

    setIsSubmitting(true);
    try {
      await ticketApi.createTicket(validation.data);
      toast.success('Support ticket created');
      resetForm();
      onCreated();
      onClose();
    } catch (error) {
      const message =
        error instanceof ApiRequestError
          ? error.message
          : 'Failed to create ticket';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle fontWeight={700}>Raise a Support Ticket</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField
              label="Title"
              placeholder="Brief summary of the issue (5–120 characters)"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title)
                  setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              error={Boolean(errors.title)}
              helperText={errors.title}
              autoFocus
            />

            <TextField
              label="Description"
              placeholder="Describe the problem and steps to reproduce..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description)
                  setErrors((prev) => ({ ...prev, description: undefined }));
              }}
              error={Boolean(errors.description)}
              helperText={errors.description}
              multiline
              rows={4}
            />

            <TextField
              select
              label="Priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TicketPriority)}
            >
              <MenuItem value="low">Low</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="high">High</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              'Submit Ticket'
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
