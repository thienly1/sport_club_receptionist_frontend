import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Tooltip,
  Avatar,
  Link,
  CircularProgress,
  Alert,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import SearchIcon from "@mui/icons-material/Search";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import SmartphoneIcon from "@mui/icons-material/Smartphone";
import PersonIcon from "@mui/icons-material/Person";
import { clubService } from "../../services/club.service";

const ClubListPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [clubsData, setClubsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get user info from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userRole = user.role;
  const isClubAdmin = userRole === "club_admin" || userRole === "club_staff";

  useEffect(() => {
    const loadClubs = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await clubService.getAll();
        setClubsData(data);
      } catch (err: any) {
        setError(err.message || "Failed to load clubs");
      } finally {
        setIsLoading(false);
      }
    };

    loadClubs();
  }, [search]);

  const getSubscriptionColor = (
    tier: string
  ): "default" | "primary" | "secondary" | "success" | "warning" => {
    switch (tier?.toLowerCase()) {
      case "premium":
      case "pro":
        return "success";
      case "standard":
        return "primary";
      case "basic":
        return "secondary";
      case "trial":
        return "warning";
      default:
        return "default";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  if (isLoading) {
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

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  const clubs = (clubsData as any)?.clubs || clubsData || [];

  // Filter clubs based on search
  const filteredClubs = clubs.filter((club: any) => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    return (
      club.name?.toLowerCase().includes(searchLower) ||
      club.city?.toLowerCase().includes(searchLower) ||
      club.email?.toLowerCase().includes(searchLower) ||
      club.manager_name?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <div>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            {isClubAdmin ? "Your Club" : "Sport Clubs"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isClubAdmin
              ? "Manage your club information and settings"
              : `Manage sport clubs (${filteredClubs.length} total)`}
          </Typography>
        </div>
        {!isClubAdmin && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate("/clubs/new")}
          >
            Add Club
          </Button>
        )}
      </Box>

      <Paper sx={{ p: 3 }}>
        {!isClubAdmin && (
          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              placeholder="Search clubs by name, city, email, or manager..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        )}

        <TableContainer
          sx={{ maxHeight: "calc(100vh - 350px)", overflow: "auto" }}
        >
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Club Name</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Manager</TableCell>
                <TableCell>Subscription</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>VAPI Phone</TableCell>
                <TableCell>Matchi</TableCell>
                <TableCell>Website</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredClubs.map((club: any) => (
                <TableRow key={club.id} hover>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Avatar
                        sx={{ width: 32, height: 32, bgcolor: "primary.main" }}
                      >
                        {club.name?.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {club.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {club.slug}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Box
                      sx={{ display: "flex", alignItems: "start", gap: 0.5 }}
                    >
                      <LocationOnIcon
                        sx={{ fontSize: 16, color: "text.secondary", mt: 0.3 }}
                      />
                      <Box>
                        <Typography variant="body2">
                          {club.city}, {club.country}
                        </Typography>
                        {club.address && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                          >
                            {club.address}
                          </Typography>
                        )}
                        {club.postal_code && (
                          <Typography variant="caption" color="text.secondary">
                            {club.postal_code}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Box>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.5,
                          mb: 0.5,
                        }}
                      >
                        <PhoneIcon
                          sx={{ fontSize: 14, color: "text.secondary" }}
                        />
                        <Typography variant="caption">{club.phone}</Typography>
                      </Box>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                      >
                        <EmailIcon
                          sx={{ fontSize: 14, color: "text.secondary" }}
                        />
                        <Typography
                          variant="caption"
                          noWrap
                          sx={{ maxWidth: 150 }}
                        >
                          {club.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  <TableCell>
                    {club.manager_name ? (
                      <Box>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                            mb: 0.5,
                          }}
                        >
                          <PersonIcon
                            sx={{ fontSize: 14, color: "text.secondary" }}
                          />
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 500 }}
                          >
                            {club.manager_name}
                          </Typography>
                        </Box>
                        {club.manager_phone && (
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 0.5,
                              mb: 0.5,
                            }}
                          >
                            <PhoneIcon
                              sx={{ fontSize: 14, color: "text.secondary" }}
                            />
                            <Typography variant="caption">
                              {club.manager_phone}
                            </Typography>
                          </Box>
                        )}
                        {club.manager_email && (
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 0.5,
                            }}
                          >
                            <EmailIcon
                              sx={{ fontSize: 14, color: "text.secondary" }}
                            />
                            <Typography
                              variant="caption"
                              noWrap
                              sx={{ maxWidth: 120 }}
                            >
                              {club.manager_email}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={club.subscription_tier || "basic"}
                      color={getSubscriptionColor(club.subscription_tier)}
                      size="small"
                    />
                  </TableCell>

                  <TableCell>
                    {club.is_active !== false ? (
                      <Tooltip title="Active">
                        <CheckCircleIcon
                          sx={{ color: "success.main", fontSize: 20 }}
                        />
                      </Tooltip>
                    ) : (
                      <Tooltip title="Inactive">
                        <CancelIcon
                          sx={{ color: "error.main", fontSize: 20 }}
                        />
                      </Tooltip>
                    )}
                  </TableCell>

                  <TableCell>
                    {club.vapi_phone_number ? (
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                      >
                        <SmartphoneIcon
                          sx={{ fontSize: 16, color: "primary.main" }}
                        />
                        <Typography variant="caption">
                          {club.vapi_phone_number}
                        </Typography>
                      </Box>
                    ) : (
                      <Chip
                        label="Not configured"
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </TableCell>

                  <TableCell>
                    {club.matchi_club_id ? (
                      <Tooltip title={`Matchi Club ID: ${club.matchi_club_id}`}>
                        <Box>
                          <Chip
                            label="Connected"
                            size="small"
                            color="success"
                          />
                          {club.matchi_booking_url && (
                            <Link
                              href={club.matchi_booking_url}
                              target="_blank"
                              rel="noopener"
                              variant="caption"
                              display="block"
                              sx={{ mt: 0.5 }}
                            >
                              Booking URL
                            </Link>
                          )}
                        </Box>
                      </Tooltip>
                    ) : (
                      <Chip
                        label="Not connected"
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </TableCell>

                  <TableCell>
                    {club.website ? (
                      <Link
                        href={club.website}
                        target="_blank"
                        rel="noopener"
                        variant="caption"
                      >
                        Visit
                      </Link>
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell>
                    <Tooltip title={formatDateTime(club.created_at)}>
                      <Typography variant="caption">
                        {formatDate(club.created_at)}
                      </Typography>
                    </Tooltip>
                  </TableCell>

                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/clubs/${club.id}`)}
                      title="View details"
                    >
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/clubs/${club.id}/edit`)}
                      title="Edit club"
                    >
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {filteredClubs.length === 0 && (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <Typography color="text.secondary">
              {search ? "No clubs match your search" : "No clubs found"}
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default ClubListPage;
