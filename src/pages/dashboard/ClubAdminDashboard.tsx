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
  AttachMoney as AttachMoneyIcon,
  Phone as PhoneIcon,
  TrendingUp as TrendingUpIcon,
  Chat as ChatIcon,
  Notifications as NotificationsIcon,
} from "@mui/icons-material";
import AddIcon from "@mui/icons-material/Add";
import { dashboardService } from "../../services/dashboard.service";
import { clubService } from "../../services/club.service";

const ClubAdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const clubId = user.club_id;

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
        setStats(dashboardStats);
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
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1,
        }}
      >
        <div>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            {clubInfo?.name || "Your Club"} Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Welcome back, {user.full_name}! Here's your club overview.
          </Typography>
        </div>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/customers/new")}
        >
          Add Customer
        </Button>
      </Box>

      <Chip label="CLUB ADMIN" color="primary" size="small" sx={{ mb: 3 }} />

      {/* Stats Cards - Real Data */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              cursor: "pointer",
              transition: "transform 0.2s",
              "&:hover": {
                transform: "translateY(-4px)",
              },
            }}
            onClick={() => navigate("/customers")}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <PeopleIcon sx={{ fontSize: 40, mr: 2 }} />
              <div>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {stats.total_customers}
                </Typography>
                <Typography variant="body2">Total Customers</Typography>
              </div>
            </Box>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              +{stats.new_customers_this_month} this month
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
              color: "white",
              cursor: "pointer",
              transition: "transform 0.2s",
              "&:hover": {
                transform: "translateY(-4px)",
              },
            }}
            onClick={() => navigate("/bookings")}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <EventIcon sx={{ fontSize: 40, mr: 2 }} />
              <div>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {stats.total_bookings}
                </Typography>
                <Typography variant="body2">Total Bookings</Typography>
              </div>
            </Box>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              {stats.bookings_today} today
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
              color: "white",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <AttachMoneyIcon sx={{ fontSize: 40, mr: 2 }} />
              <div>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {(stats.revenue_this_month / 1000).toFixed(0)}k
                </Typography>
                <Typography variant="body2">Revenue This Month</Typography>
              </div>
            </Box>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              SEK {stats.revenue_today.toLocaleString()} today
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              background: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
              color: "white",
              cursor: "pointer",
              transition: "transform 0.2s",
              "&:hover": {
                transform: "translateY(-4px)",
              },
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
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              {stats.pending_follow_ups} pending follow-ups
            </Typography>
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
                  onClick={() => navigate("/customers?filter=follow_up")}
                >
                  Follow-ups ({stats.pending_follow_ups})
                </Button>
              </Grid>
              <Grid item xs={6} sm={4}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => navigate("/customers?filter=leads")}
                >
                  View Leads
                </Button>
              </Grid>
              <Grid item xs={6} sm={4}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => navigate("/reports")}
                >
                  Reports
                </Button>
              </Grid>
            </Grid>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Your Capabilities
            </Typography>
            <Box sx={{ p: 2, bgcolor: "primary.light", borderRadius: 1 }}>
              <Typography variant="body2" color="primary.dark">
                <strong>As Club Admin, you can:</strong>
                <br />
                • Manage customers and leads
                <br />
                • Create and manage bookings
                <br />
                • View and respond to conversations
                <br />
                • Manage club staff users
                <br />
                • View reports and analytics
                <br />• Update club settings and information
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Today's Activity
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
                  Bookings Today
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  {stats.bookings_today}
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
                  Revenue Today
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  SEK {stats.revenue_today.toLocaleString()}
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
                  Active Conversations
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  {stats.active_conversations}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Unread Notifications
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  {stats.unread_notifications}
                </Typography>
              </Box>
            </Box>
          </Paper>

          {stats.pending_follow_ups > 0 && (
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Pending Tasks
              </Typography>
              <Alert severity="warning" sx={{ mb: 2 }}>
                {stats.pending_follow_ups} customers need follow-up
              </Alert>
              <Button
                fullWidth
                variant="contained"
                onClick={() => navigate("/customers?filter=follow_up")}
              >
                View Follow-ups
              </Button>
            </Paper>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default ClubAdminDashboard;
