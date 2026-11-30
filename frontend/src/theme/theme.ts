import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#7C83FD',
      light: '#A5AAFF',
      dark: '#5B62D6',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#68BFA8',
      light: '#A3DFCF',
      dark: '#459B84',
      contrastText: '#FFFFFF',
    },
    error: {
      main: '#E57373',
      light: '#FFCDD2',
      dark: '#C62828',
    },
    warning: {
      main: '#F4B860',
      light: '#FDE8C8',
      dark: '#C78524',
    },
    info: {
      main: '#7FB3F5',
      light: '#DCEBFF',
      dark: '#467EC9',
    },
    success: {
      main: '#6CCB9A',
      light: '#D7F5E6',
      dark: '#3D996B',
    },
    background: {
      default: '#F6F7FB',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#2D3142',
      secondary: '#6B7280',
    },
    divider: '#E8EAF2',
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily:
      '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h4: {
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h5: {
      fontWeight: 700,
      letterSpacing: '-0.01em',
    },
    h6: {
      fontWeight: 600,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '10px 20px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 14px rgba(124, 131, 253, 0.25)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 8px 30px rgba(45, 49, 66, 0.06)',
          border: '1px solid #ECEEF6',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
        fullWidth: true,
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: '#FAFBFD',
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#A5AAFF',
          },
        },
      },
    },
  },
});
