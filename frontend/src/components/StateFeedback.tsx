import { ErrorOutline, InboxOutlined, Refresh } from '@mui/icons-material';
import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { ReactNode } from 'react';

export const LoadingState = ({
  message = 'Loading...',
}: {
  message?: string;
}) => (
  <Paper
    elevation={0}
    sx={{
      p: 6,
      textAlign: 'center',
      borderRadius: 4,
      border: '1px solid #ECEEF6',
      bgcolor: '#FFFFFF',
    }}
  >
    <Stack spacing={2} alignItems="center">
      <CircularProgress size={36} />
      <Typography variant="body2" color="text.secondary">
        {message}
      </Typography>
    </Stack>
  </Paper>
);

export const EmptyState = ({
  title = 'No results found',
  description = 'Try adjusting your search or filter criteria.',
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) => (
  <Paper
    elevation={0}
    sx={{
      p: 6,
      textAlign: 'center',
      borderRadius: 4,
      border: '1px solid #ECEEF6',
      bgcolor: '#FFFFFF',
    }}
  >
    <Stack spacing={1.5} alignItems="center">
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: '16px',
          bgcolor: '#EEF0FF',
          color: 'primary.main',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <InboxOutlined fontSize="large" />
      </Box>
      <Typography variant="h6">{title}</Typography>
      <Typography variant="body2" color="text.secondary" maxWidth={400}>
        {description}
      </Typography>
      {action && <Box pt={1}>{action}</Box>}
    </Stack>
  </Paper>
);

export const ErrorState = ({
  title = 'Something went wrong',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) => (
  <Paper
    elevation={0}
    sx={{
      p: 6,
      textAlign: 'center',
      borderRadius: 4,
      border: '1px solid #FFCDD2',
      bgcolor: '#FFF9F9',
    }}
  >
    <Stack spacing={1.5} alignItems="center">
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: '16px',
          bgcolor: '#FFE4E6',
          color: 'error.dark',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ErrorOutline fontSize="large" />
      </Box>
      <Typography variant="h6" color="error.dark">
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" maxWidth={420}>
        {message}
      </Typography>
      {onRetry && (
        <Button
          variant="outlined"
          color="error"
          startIcon={<Refresh />}
          onClick={onRetry}
          sx={{ mt: 1 }}
        >
          Try Again
        </Button>
      )}
    </Stack>
  </Paper>
);
