import React, { useEffect, useState } from "react";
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
  IconButton,
  Chip,
  CircularProgress,
  Alert,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { clubService } from "../../services/club.service";

const ClubsPage: React.FC = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [clubs, setClubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadClubs = async () => {
      try {
        setLoading(true);
        setError(null);

        // Role-based club loading
        if (user.role === "super_admin") {
          // Super admin can see all clubs
          const response = await clubService.getAll();
          setClubs(response.clubs || []);
        } else if (user.role === "club_admin") {
          // Club admin can only see their club
          if (!user.club_id) {
            setError("No club assigned to your account.");
            setLoading(false);
            return;
          }
          const myClub = await clubService.getById(user.club_id);
          setClubs([myClub]);
        } else if (user.role === "club_staff") {
          // Club staff should not access clubs page
          setError("You do not have permission to view clubs.");
          setLoading(false);
          return;
        } else {
          setError("Invalid user role.");
          setLoading(false);
          return;
        }
      } catch (err: any) {
        console.error("Error loading clubs:", err);
        setError(err.response?.data?.detail || "Failed to load clubs");
      } finally {
        setLoading(false);
      }
    };

    loadClubs();
  }, [user.role, user.club_id]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this club?")) {
      return;
    }

    try {
      await clubService.delete(id);
      setClubs(clubs.filter((club) => club.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to delete club");
    }
  };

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

  if (error) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
        {user.role === "club_staff" && (
          <Button variant="contained" onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </Button>
        )}
      </Box>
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
          mb: 3,
        }}
      >
        <div>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            {user.role === "super_admin" ? "All Clubs" : "My Club"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user.role === "super_admin"
              ? "Manage all clubs in the system"
              : "View your club's information"}
          </Typography>
        </div>

        {user.role === "super_admin" && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate("/clubs/new")}
          >
            Add Club
          </Button>
        )}
      </Box>

      {/* Role indicator */}
      {user.role === "club_admin" && (
        <Alert severity="info" sx={{ mb: 3 }}>
          You can view your club's information. To make changes, please contact
          support.
        </Alert>
      )}

      {/* Clubs Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Contact</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Manager</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clubs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">
                    {user.role === "super_admin"
                      ? "No clubs found"
                      : "No club assigned"}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              clubs.map((club) => (
                <TableRow key={club.id} hover>
                  <TableCell>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {club.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {club.slug}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {club.city}, {club.country}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {club.postal_code}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{club.phone}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {club.email}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{club.manager_name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {club.manager_phone}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={club.is_active !== false ? "Active" : "Inactive"}
                      color={club.is_active !== false ? "success" : "default"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/clubs/${club.id}/edit`)}
                      color="primary"
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>

                    {user.role === "super_admin" && (
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(club.id)}
                        color="error"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Club Count */}
      <Box sx={{ mt: 2 }}>
        <Typography variant="body2" color="text.secondary">
          {user.role === "super_admin"
            ? `Total clubs: ${clubs.length}`
            : "Showing your club"}
        </Typography>
      </Box>
    </Box>
  );
};

export default ClubsPage;
