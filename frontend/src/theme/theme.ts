import { alpha, createTheme } from '@mui/material/styles';

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0E5CAD',
      dark: '#083B73',
      light: '#4A8ED9',
    },
    secondary: {
      main: '#6C8DB5',
    },
    background: {
      default: '#F4F7FB',
      paper: '#FFFFFF',
    },
    success: {
      main: '#2A9D8F',
    },
    warning: {
      main: '#E9A03B',
    },
    text: {
      primary: '#132238',
      secondary: '#5D6B82',
    },
  },
  typography: {
    fontFamily: '"IBM Plex Sans", "Noto Sans SC", "Segoe UI", sans-serif',
    h3: { fontWeight: 700, letterSpacing: '-0.03em' },
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    subtitle1: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: {
    borderRadius: 18,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background:
            'radial-gradient(circle at top right, rgba(14,92,173,0.10), transparent 28%), linear-gradient(180deg, #F8FBFF 0%, #F1F5FA 100%)',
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
          border: `1px solid ${alpha('#0E5CAD', 0.08)}`,
          boxShadow: '0 24px 60px rgba(15, 41, 77, 0.08)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          paddingInline: 16,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});
