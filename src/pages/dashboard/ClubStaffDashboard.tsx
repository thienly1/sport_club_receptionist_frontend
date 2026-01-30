import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Grid,
  Typography,
  Box,
  Paper,
  Button,
  Chip,
  Alert,
  CircularProgress,
} from "@mui/material";
import {
  People as PeopleIcon,
  Event as EventIcon,
  Chat as ChatIcon,
  Assignment as AssignmentIcon,
} from "@mui/icons-material";
import { dashboardService } from "../../services/dashboard.service";
import { clubService } from "../../services/club.service";

const ClubStaffDashboard: React.FC = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const clubId = user.club_id;
  //const clubId = user.club_id || localStorage.getItem("club_id");

  const [stats, setStats] = useState<any>(null);
  const [clubInfo, setClubInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboard = async () => {
      if (!clubId) {
        setError("No club assigned. Please contact support.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Load club info
        const club = await clubService.getById(clubId);
        setClubInfo(club);

        // Load real stats from database
        const dashboardStats = await dashboardService.getClubStats(clubId);

        // Map the stats for club staff view
        setStats({
          my_tasks_today: dashboardStats.pending_follow_ups || 0,
          customers_assigned: dashboardStats.total_customers,
          bookings_today: dashboardStats.bookings_today,
          active_conversations: dashboardStats.active_conversations,
        });
      } catch (err: any) {
        console.error("Error loading dashboard:", err);
        setError(err.response?.data?.detail || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [clubId]);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "60vh",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <CircularProgress />
        <Typography color="text.secondary">
          Loading your dashboard...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        {error}
        <Button onClick={() => window.location.reload()} sx={{ ml: 2 }}>
          Retry
        </Button>
      </Alert>
    );
  }

  if (!clubId || !stats) {
    return (
      <Alert severity="error">
        No club assigned. Please contact your administrator.
      </Alert>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 1 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          Welcome, {user.full_name}!
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {clubInfo?.name || "Your Club"} - Staff Dashboard
        </Typography>
      </Box>

      <Chip label="CLUB STAFF" color="secondary" size="small" sx={{ mb: 3 }} />

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <AssignmentIcon sx={{ fontSize: 40, mr: 2 }} />
              <div>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {stats.my_tasks_today}
                </Typography>
                <Typography variant="body2">My Tasks Today</Typography>
              </div>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
              color: "white",
              cursor: "pointer",
              "&:hover": { transform: "translateY(-4px)" },
              transition: "transform 0.2s",
            }}
            onClick={() => navigate("/customers")}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <PeopleIcon sx={{ fontSize: 40, mr: 2 }} />
              <div>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {stats.customers_assigned}
                </Typography>
                <Typography variant="body2">My Customers</Typography>
              </div>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
              color: "white",
              cursor: "pointer",
              "&:hover": { transform: "translateY(-4px)" },
              transition: "transform 0.2s",
            }}
            onClick={() => navigate("/bookings")}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <EventIcon sx={{ fontSize: 40, mr: 2 }} />
              <div>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {stats.bookings_today}
                </Typography>
                <Typography variant="body2">Bookings Today</Typography>
              </div>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              background: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
              color: "white",
              cursor: "pointer",
              "&:hover": { transform: "translateY(-4px)" },
              transition: "transform 0.2s",
            }}
            onClick={() => navigate("/conversations")}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <ChatIcon sx={{ fontSize: 40, mr: 2 }} />
              <div>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {stats.active_conversations}
                </Typography>
                <Typography variant="body2">Active Chats</Typography>
              </div>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Main Content */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Quick Actions
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={6} sm={4}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<PeopleIcon />}
                  onClick={() => navigate("/customers/new")}
                >
                  Add Customer
                </Button>
              </Grid>
              <Grid item xs={6} sm={4}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<EventIcon />}
                  onClick={() => navigate("/bookings/new")}
                >
                  New Booking
                </Button>
              </Grid>
              <Grid item xs={6} sm={4}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<ChatIcon />}
                  onClick={() => navigate("/conversations")}
                >
                  View Chats
                </Button>
              </Grid>
              <Grid item xs={6} sm={4}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => navigate("/customers")}
                >
                  My Customers
                </Button>
              </Grid>
              <Grid item xs={6} sm={4}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => navigate("/bookings")}
                >
                  View Bookings
                </Button>
              </Grid>
            </Grid>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Your Permissions
            </Typography>
            <Box sx={{ p: 2, bgcolor: "secondary.light", borderRadius: 1 }}>
              <Typography variant="body2" color="secondary.dark">
                <strong>As Club Staff, you can:</strong>
                <br />
                • Create and manage customers
                <br />
                • Create and manage bookings
                <br />
                • View and respond to conversations
                <br />
                • View reports (read-only)
                <br />
                <br />
                <strong>You cannot:</strong>
                <br />
                • Manage other users
                <br />
                • Change club settings
                <br />• Access financial data
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              My Today
            </Typography>
            <Box>
              <Box
                sx={{
                  mb: 2,
                  pb: 2,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Tasks Pending
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  {stats.my_tasks_today}
                </Typography>
              </Box>
              <Box
                sx={{
                  mb: 2,
                  pb: 2,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Bookings Today
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  {stats.bookings_today}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Active Chats
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  {stats.active_conversations}
                </Typography>
              </Box>
            </Box>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Need Help?
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Contact your club administrator for assistance or questions about
              permissions.
            </Typography>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => navigate("/help")}
            >
              View Help Center
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ClubStaffDashboard;
