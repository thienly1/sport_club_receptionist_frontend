import React from 'react';
import { Box, Container, Paper, Typography } from '@mui/material';
import SportsTennisIcon from '@mui/icons-material/SportsTennis';

interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: 2,
      }}
    >
      <Container maxWidth="sm">
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <SportsTennisIcon sx={{ fontSize: 64, color: 'white', mb: 2 }} />
          <Typography variant="h3" sx={{ color: 'white', fontWeight: 700, mb: 1 }}>
            Sport Club AI
          </Typography>
          <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.9)' }}>
            AI-Powered Receptionist
          </Typography>
        </Box>
        
        <Paper
          elevation={3}
          sx={{
            padding: 4,
            borderRadius: 3,
          }}
        >
          {children}
        </Paper>

        <Typography
          variant="body2"
          sx={{ color: 'rgba(255,255,255,0.8)', textAlign: 'center', mt: 3 }}
        >
          © 2024 Sport Club AI Receptionist. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
};

export default AuthLayout;
