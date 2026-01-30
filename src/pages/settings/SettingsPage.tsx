import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Divider,
  Switch,
  FormControlLabel,
  Avatar,
} from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import SaveIcon from '@mui/icons-material/Save';
import CameraAltIcon from '@mui/icons-material/CameraAlt';

const SettingsPage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [profile, setProfile] = React.useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: '',
  });

  const [notifications, setNotifications] = React.useState({
    email_notifications: true,
    sms_notifications: false,
    push_notifications: true,
    new_leads: true,
    new_bookings: true,
    missed_calls: true,
  });

  const handleProfileChange = (field: string, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleNotificationChange = (field: string, checked: boolean) => {
    setNotifications((prev) => ({ ...prev, [field]: checked }));
  };

  const handleSaveProfile = () => {
    console.log('Saving profile:', profile);
    // TODO: Call API to update profile
  };

  const handleSaveNotifications = () => {
    console.log('Saving notifications:', notifications);
    // TODO: Call API to update notification preferences
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
        Settings
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Manage your account settings and preferences
      </Typography>

      <Grid container spacing={3}>
        {/* Profile Settings */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Profile Information
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  bgcolor: 'primary.main',
                  fontSize: '2rem',
                  mr: 2,
                }}
              >
                {user?.full_name?.charAt(0) || 'U'}
              </Avatar>
              <Button
                variant="outlined"
                startIcon={<CameraAltIcon />}
                size="small"
              >
                Change Photo
              </Button>
            </Box>

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Full Name"
                  value={profile.full_name}
                  onChange={(e) => handleProfileChange('full_name', e.target.value)}
                  fullWidth
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  label="Email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleProfileChange('email', e.target.value)}
                  fullWidth
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  label="Phone"
                  value={profile.phone}
                  onChange={(e) => handleProfileChange('phone', e.target.value)}
                  fullWidth
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  label="Role"
                  value={user?.role || ''}
                  fullWidth
                  disabled
                />
              </Grid>

              <Grid item xs={12}>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveProfile}
                >
                  Save Changes
                </Button>
              </Grid>
            </Grid>
          </Paper>

          {/* Notification Settings */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Notification Preferences
            </Typography>

            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" sx={{ mb: 2 }}>
                Notification Channels
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={notifications.email_notifications}
                    onChange={(e) =>
                      handleNotificationChange('email_notifications', e.target.checked)
                    }
                  />
                }
                label="Email Notifications"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={notifications.sms_notifications}
                    onChange={(e) =>
                      handleNotificationChange('sms_notifications', e.target.checked)
                    }
                  />
                }
                label="SMS Notifications"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={notifications.push_notifications}
                    onChange={(e) =>
                      handleNotificationChange('push_notifications', e.target.checked)
                    }
                  />
                }
                label="Push Notifications"
              />
            </Box>

            <Divider sx={{ my: 3 }} />

            <Box>
              <Typography variant="subtitle2" sx={{ mb: 2 }}>
                Notification Types
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={notifications.new_leads}
                    onChange={(e) =>
                      handleNotificationChange('new_leads', e.target.checked)
                    }
                  />
                }
                label="New Leads"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={notifications.new_bookings}
                    onChange={(e) =>
                      handleNotificationChange('new_bookings', e.target.checked)
                    }
                  />
                }
                label="New Bookings"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={notifications.missed_calls}
                    onChange={(e) =>
                      handleNotificationChange('missed_calls', e.target.checked)
                    }
                  />
                }
                label="Missed Calls"
              />
            </Box>

            <Box sx={{ mt: 3 }}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSaveNotifications}
              >
                Save Preferences
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Security Settings */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Security
            </Typography>
            <Button variant="outlined" fullWidth sx={{ mb: 1 }}>
              Change Password
            </Button>
            <Button variant="outlined" fullWidth>
              Two-Factor Authentication
            </Button>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Account
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Account created: {new Date().toLocaleDateString()}
            </Typography>
            <Button variant="outlined" color="error" fullWidth>
              Delete Account
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SettingsPage;
