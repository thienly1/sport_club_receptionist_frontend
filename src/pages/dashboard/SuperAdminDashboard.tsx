import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Grid,
  Typography,
  Box,
  Paper,
  Button,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  SelectChangeEvent,
  Card,
  CardContent,
} from "@mui/material";
import {
  Business as BusinessIcon,
  People as PeopleIcon,
  Event as EventIcon,
  AttachMoney as AttachMoneyIcon,
  Chat as ChatIcon,
  GroupAdd as GroupAddIcon,
  AdminPanelSettings as AdminPanelSettingsIcon,
} from "@mui/icons-material";
import AddIcon from "@mui/icons-material/Add";
import { dashboardService } from "../../services/dashboard.service";
import { clubService } from "../../services/club.service";
import { userService } from "../../services/user.service";
import { User } from "../../types";

const SuperAdminDashboard: React.FC = () => {
  const navigate = useNavigate();

  const [clubs, setClubs] = useState<any[]>([]);
  const [selectedClubId, setSelectedClubId] = useState<string>("");
  const [systemStats, setSystemStats] = useState<any>(null);
  const [clubStats, setClubStats] = useState<any>(null);
  const [recentUsers, setRecentUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingClubStats, setLoadingClubStats] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load clubs, system stats, and recent users
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load all clubs
        const clubsResponse = await clubService.getAll();
        const clubsList = clubsResponse.clubs || [];
        setClubs(clubsList);

        // Load system-wide stats
        const stats = await dashboardService.getSuperAdminStats();
        setSystemStats(stats);

        // Load recent users
        const users = await userService.getAllUsers();
        // Get latest 5 users
        setRecentUsers(users.slice(0, 5));
      } catch (err: any) {
        console.error("Error loading dashboard:", err);
        setError(err.response?.data?.detail || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Load club-specific stats when club is selected
  useEffect(() => {
    const loadClubStats = async () => {
      if (!selectedClubId) {
        setClubStats(null);
        return;
      }

      try {
        setLoadingClubStats(true);
        const stats = await dashboardService.getClubStatsForSuperAdmin(
          selectedClubId
        );
        setClubStats(stats);
      } catch (err: any) {
        console.error("Error loading club stats:", err);
        setError(err.response?.data?.detail || "Failed to load club stats");
      } finally {
        setLoadingClubStats(false);
      }
    };

    loadClubStats();
  }, [selectedClubId]);

  const handleClubChange = (event: SelectChangeEvent) => {
    setSelectedClubId(event.target.value);
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "super_admin":
        return "error";
      case "club_admin":
        return "primary";
      case "club_staff":
        return "secondary";
      case "viewer":
        return "default";
      default:
        return "default";
    }
  };

  const selectedClub = clubs.find((c) => c.id === selectedClubId);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "60vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error && !systemStats) {
    return <Alert severity="error">{error}</Alert>;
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
            Super Admin Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            System-wide overview and management
          </Typography>
        </div>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<GroupAddIcon />}
            onClick={() => navigate("/users/new")}
          >
            Add User
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate("/clubs/new")}
          >
            Add New Club
          </Button>
        </Box>
      </Box>

      <Chip
        label="SUPER ADMIN ACCESS"
        color="error"
        size="small"
        sx={{ mb: 3 }}
      />

      {/* System-Wide Stats */}
      {systemStats && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 3,
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white",
                cursor: "pointer",
                transition: "transform 0.2s",
                "&:hover": { transform: "translateY(-4px)" },
              }}
              onClick={() => navigate("/clubs")}
            >
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <BusinessIcon sx={{ fontSize: 40, mr: 2 }} />
                <div>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {systemStats.total_clubs}
                  </Typography>
                  <Typography variant="body2">Total Clubs</Typography>
                </div>
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {systemStats.active_clubs} active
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
                "&:hover": { transform: "translateY(-4px)" },
              }}
              onClick={() => navigate("/users")}
            >
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <PeopleIcon sx={{ fontSize: 40, mr: 2 }} />
                <div>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {systemStats.total_users}
                  </Typography>
                  <Typography variant="body2">Total Users</Typography>
                </div>
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Manage system users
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
                <PeopleIcon sx={{ fontSize: 40, mr: 2 }} />
                <div>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {systemStats.total_customers.toLocaleString()}
                  </Typography>
                  <Typography variant="body2">Total Customers</Typography>
                </div>
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                All clubs combined
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper
              sx={{
                p: 3,
                background: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
                color: "white",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <EventIcon sx={{ fontSize: 40, mr: 2 }} />
                <div>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {systemStats.total_bookings_this_month.toLocaleString()}
                  </Typography>
                  <Typography variant="body2">Bookings This Month</Typography>
                </div>
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                All clubs
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Main Content Grid */}
      <Grid container spacing={3}>
        {/* Recent Users & Club Selector */}
        <Grid item xs={12} md={6}>
          {/* Recent Users */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={3}
            >
              <Typography variant="h6" fontWeight={600}>
                Recent Users
              </Typography>
              <Button onClick={() => navigate("/users")}>View All</Button>
            </Box>

            {recentUsers.length === 0 ? (
              <Typography color="text.secondary" textAlign="center" py={3}>
                No users found
              </Typography>
            ) : (
              <Box>
                {recentUsers.map((user) => (
                  <Card
                    key={user.id}
                    sx={{ mb: 2, cursor: "pointer" }}
                    onClick={() => navigate(`/users/${user.id}`)}
                  >
                    <CardContent>
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Box>
                          <Typography fontWeight={600}>
                            {user.full_name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {user.email}
                          </Typography>
                          <Chip
                            label={user.role.replace("_", " ").toUpperCase()}
                            size="small"
                            color={getRoleColor(user.role)}
                            sx={{ mt: 1 }}
                          />
                        </Box>
                        <Box textAlign="right">
                          <Typography variant="body2" color="text.secondary">
                            {user.club_id ? "Assigned to Club" : "No Club"}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(user.created_at).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Paper>

          {/* Club Selector */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              View Specific Club Data
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Select a club to view detailed statistics and manage its data
            </Typography>

            <FormControl fullWidth>
              <InputLabel>Select Club</InputLabel>
              <Select
                value={selectedClubId}
                label="Select Club"
                onChange={handleClubChange}
              >
                <MenuItem value="">
                  <em>No club selected</em>
                </MenuItem>
                {clubs.map((club) => (
                  <MenuItem key={club.id} value={club.id}>
                    {club.name} {club.city && `(${club.city})`}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Paper>
        </Grid>

        {/* Quick Actions & Club Stats */}
        <Grid item xs={12} md={6}>
          {/* Quick Actions */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              User Management
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<GroupAddIcon />}
                  onClick={() => navigate("/users/new")}
                >
                  Add New User
                </Button>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<PeopleIcon />}
                  onClick={() => navigate("/users")}
                >
                  View All Users
                </Button>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<BusinessIcon />}
                  onClick={() => navigate("/clubs")}
                >
                  Manage Clubs
                </Button>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<AdminPanelSettingsIcon />}
                  onClick={() => navigate("/users?role=club_admin")}
                >
                  Club Admins
                </Button>
              </Grid>
            </Grid>
          </Paper>

          {/* System Overview */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              System Overview
            </Typography>
            <Box sx={{ p: 2, bgcolor: "primary.light", borderRadius: 1 }}>
              <Typography variant="body2" color="primary.dark">
                <strong>As Super Admin, you can:</strong>
                <br />
                • Create and manage all users
                <br />
                • Manage clubs and their settings
                <br />
                • View system-wide analytics
                <br />
                • Assign club admins and staff
                <br />
                • Monitor all bookings and revenue
                <br />• System configuration
              </Typography>
            </Box>
          </Paper>

          {/* Club-Specific Stats */}
          {selectedClubId && selectedClub && (
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                {selectedClub.name} - Quick Stats
              </Typography>

              {loadingClubStats ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
                  <CircularProgress size={24} />
                </Box>
              ) : clubStats ? (
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Box textAlign="center">
                      <Typography variant="h6" fontWeight={700}>
                        {clubStats.total_customers}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Customers
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box textAlign="center">
                      <Typography variant="h6" fontWeight={700}>
                        {clubStats.total_bookings}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Bookings
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box textAlign="center">
                      <Typography variant="h6" fontWeight={700}>
                        {clubStats.active_conversations}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Conversations
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box textAlign="center">
                      <Typography variant="h6" fontWeight={700}>
                        {(clubStats.revenue_this_month / 1000).toFixed(0)}k
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Revenue
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12}>
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={() => {
                        localStorage.setItem("club_id", selectedClubId);
                        navigate("/clubs/" + selectedClubId);
                      }}
                    >
                      View Club Details
                    </Button>
                  </Grid>
                </Grid>
              ) : (
                <Alert severity="info">Loading club statistics...</Alert>
              )}
            </Paper>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default SuperAdminDashboard;
