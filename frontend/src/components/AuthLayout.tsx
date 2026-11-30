import { SupportAgent } from '@mui/icons-material';
import { Box, Card, CardContent, Container, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export const AuthLayout = ({ title, subtitle, children }: AuthLayoutProps) => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: { xs: 3, sm: 6 },
        px: 2,
        background:
          'linear-gradient(135deg, #EEF0FF 0%, #F6F7FB 50%, #E6F7F2 100%)',
      }}
    >
      <Container maxWidth="xs">
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Stack spacing={1} alignItems="center" mb={3} textAlign="center">
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: '#EEF0FF',
                  color: 'primary.main',
                  mb: 0.5,
                }}
              >
                <SupportAgent fontSize="large" />
              </Box>
              <Typography variant="h5" color="text.primary">
                {title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            </Stack>

            {children}
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};
