import React from 'react';
import { Typography, Box, Paper } from '@mui/material';
import { useParams } from 'react-router-dom';

const ClubDetailsPage: React.FC = () => {
  const { id } = useParams();
  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>Club Details</Typography>
      <Paper sx={{ p: 3 }}>
        <Typography>Displaying details for club ID: {id}</Typography>
      </Paper>
    </Box>
  );
};

export default ClubDetailsPage;
