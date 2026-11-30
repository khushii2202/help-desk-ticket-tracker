import { Chip } from '@mui/material';
import { TicketPriority, TicketStatus } from '../types/ticket.types';

const STATUS_STYLES: Record<
  TicketStatus,
  { label: string; bgcolor: string; color: string }
> = {
  open: {
    label: 'Open',
    bgcolor: '#DCEBFF',
    color: '#2563EB',
  },
  in_progress: {
    label: 'In Progress',
    bgcolor: '#FDE8C8',
    color: '#B45309',
  },
  resolved: {
    label: 'Resolved',
    bgcolor: '#D7F5E6',
    color: '#15803D',
  },
  closed: {
    label: 'Closed',
    bgcolor: '#ECEEF6',
    color: '#4B5563',
  },
};

const PRIORITY_STYLES: Record<
  TicketPriority,
  { label: string; bgcolor: string; color: string }
> = {
  low: {
    label: 'Low',
    bgcolor: '#E6F7F2',
    color: '#2E8B6E',
  },
  medium: {
    label: 'Medium',
    bgcolor: '#FEF3C7',
    color: '#B45309',
  },
  high: {
    label: 'High',
    bgcolor: '#FFE4E6',
    color: '#BE123C',
  },
};

export const StatusBadge = ({ status }: { status: TicketStatus }) => {
  const style = STATUS_STYLES[status];
  return (
    <Chip
      label={style.label}
      size="small"
      sx={{
        bgcolor: style.bgcolor,
        color: style.color,
        fontWeight: 600,
        fontSize: '0.75rem',
        borderRadius: '8px',
      }}
    />
  );
};

export const PriorityBadge = ({ priority }: { priority: TicketPriority }) => {
  const style = PRIORITY_STYLES[priority];
  return (
    <Chip
      label={style.label}
      size="small"
      sx={{
        bgcolor: style.bgcolor,
        color: style.color,
        fontWeight: 600,
        fontSize: '0.75rem',
        borderRadius: '8px',
      }}
    />
  );
};
