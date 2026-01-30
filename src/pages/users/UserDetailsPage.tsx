// pages/users/UserDetailsPage.tsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Chip,
  Alert,
  CircularProgress,
  Divider,
  Card,
  CardContent,
} from "@mui/material";
import {
  Edit as EditIcon,
  ArrowBack as BackIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Business as BusinessIcon,
  AdminPanelSettings as RoleIcon,
  CalendarToday as DateIcon,
  CheckCircle as ActiveIcon,
  Block as InactiveIcon,
} from "@mui/icons-material";
import { userService } from "../../services/user.service";
import { User } from "../../types";

const UserDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadUser();
    }
  }, [id]);

  const loadUser = async () => {
    try {
      setLoading(true);
      setError(null);
      const userData = await userService.getUserById(id!);
      setUser(userData);
    } catch (err: any) {
      console.error("Error loading user:", err);
      setError(err.response?.data?.detail || "Failed to load user");
    } finally {
      setLoading(false);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin': return 'error';
      case 'club_admin': return 'primary';
      case 'club_staff': return 'secondary';
      case 'viewer': return 'default';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        {error}
        <Button onClick={() => navigate("/users")} sx={{ ml: 2 }}>
          Back to Users
        </Button>
      </Alert>
    );
  }

  if (!user) {
    return (
      <Alert severity="warning">
        User not found.
      </Alert>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
        <Box>
          <Button
            startIcon={<BackIcon />}
            onClick={() => navigate("/users")}
            sx={{ mb: 2 }}
          >
            Back to Users
          </Button>
          <Typography variant="h4" fontWeight={700}>
            User Details
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<EditIcon />}
          onClick={() => navigate(`/users/${user.id}/edit`)}
        >
          Edit User
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* User Information */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} mb={3}>
              Basic Information
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <PersonIcon color="action" sx={{ mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Full Name
                    </Typography>
                    <Typography variant="body1" fontWeight={600}>
                      {user.full_name}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <EmailIcon color="action" sx={{ mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Email Address
                    </Typography>
                    <Typography variant="body1" fontWeight={600}>
                      {user.email}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <RoleIcon color="action" sx={{ mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Role
                    </Typography>
                    <Chip
                      label={user.role.replace('_', ' ').toUpperCase()}
                      color={getRoleColor(user.role)}
                      sx={{ mt: 0.5 }}
                    />
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  {user.is_active ? (
                    <ActiveIcon color="success" sx={{ mr: 2 }} />
                  ) : (
                    <InactiveIcon color="action" sx={{ mr: 2 }} />
                  )}
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Status
                    </Typography>
                    <Typography variant="body1" fontWeight={600}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              {user.club_id && (
              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <BusinessIcon color="action" sx={{ mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Club
                    </Typography>
                    <Typography variant="body1" fontWeight={600}>
                      {user.club_name || `Club ID: ${user.club_id}`}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            )}

              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <DateIcon color="action" sx={{ mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Created Date
                    </Typography>
                    <Typography variant="body1" fontWeight={600}>
                      {new Date(user.created_at).toLocaleDateString()}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              {user.last_login && (
                <Grid item xs={12} sm={6}>
                  <Box display="flex" alignItems="center" mb={2}>
                    <DateIcon color="action" sx={{ mr: 2 }} />
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Last Login
                      </Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {new Date(user.last_login).toLocaleString()}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              )}
            </Grid>
          </Paper>
        </Grid>

        {/* Actions & Status */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} mb={2}>
              Quick Actions
            </Typography>
            <Box display="flex" flexDirection="column" gap={1}>
              <Button
                variant="outlined"
                onClick={() => navigate(`/users/${user.id}/edit`)}
                fullWidth
              >
                Edit User
              </Button>
              {user.club_id && (
                <Button
                  variant="outlined"
                  onClick={() => navigate(`/clubs/${user.club_id}`)}
                  fullWidth
                >
                  View Club
                </Button>
              )}
              <Button
                variant="outlined"
                onClick={() => navigate("/users")}
                fullWidth
              >
                Back to List
              </Button>
            </Box>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} mb={2}>
              User Status
            </Typography>
            <Card 
              variant="outlined" 
              sx={{ 
                bgcolor: user.is_active ? 'success.light' : 'grey.100',
                mb: 2 
              }}
            >
              <CardContent>
                <Box display="flex" alignItems="center">
                  {user.is_active ? (
                    <ActiveIcon color="success" sx={{ mr: 1 }} />
                  ) : (
                    <InactiveIcon color="action" sx={{ mr: 1 }} />
                  )}
                  <Typography fontWeight={600}>
                    {user.is_active ? 'Active User' : 'Inactive User'}
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {user.is_active 
                    ? 'This user can access the system normally.'
                    : 'This user cannot log into the system.'
                  }
                </Typography>
              </CardContent>
            </Card>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default UserDetailsPage;