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
  Link,
  CircularProgress,
  Alert,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import SearchIcon from "@mui/icons-material/Search";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EventIcon from "@mui/icons-material/Event";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import SyncIcon from "@mui/icons-material/Sync";
import CancelIcon from "@mui/icons-material/Cancel";
import { bookingService } from "../../services/booking.service";
import ClubFilter from "../../components/layout/ClubFilter";

const BookingListPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [bookings, setBookings] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clubFilter, setClubFilter] = useState("all");

  // Get current user to check if super_admin
  const userStr = localStorage.getItem("user");
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const isSuperAdmin = currentUser?.role === "super_admin";

  // For non-super admin, use their club_id
  const userClubId = currentUser?.club_id;

  useEffect(() => {
    const loadBookings = async () => {
      const clubId = isSuperAdmin && clubFilter !== "all" && clubFilter !== "no_club" 
        ? clubFilter 
        : userClubId;

      if (!clubId && !isSuperAdmin) return;

      try {
        setIsLoading(true);
        setError(null);
        const data = await bookingService.getAll(clubId, {
          page: 1,
          size: 100,
        });
        setBookings(data);
      } catch (err: any) {
        setError(err.message || "Failed to load bookings");
      } finally {
        setIsLoading(false);
      }
    };

    loadBookings();
  }, [userClubId, search, clubFilter, isSuperAdmin]);

  const getStatusColor = (
    status: string
  ): "default" | "primary" | "secondary" | "success" | "warning" | "error" => {
    switch (status) {
      case "confirmed":
        return "success";
      case "completed":
        return "primary";
      case "pending":
        return "warning";
      case "cancelled":
        return "error";
      case "no_show":
        return "error";
      default:
        return "default";
    }
  };

  const getTypeColor = (
    type: string
  ): "default" | "primary" | "secondary" | "success" | "warning" | "info" => {
    switch (type) {
      case "court":
        return "primary";
      case "coaching":
        return "success";
      case "trial":
        return "warning";
      case "event":
        return "secondary";
      default:
        return "default";
    }
  };

  const getPaymentStatusColor = (
    status: string
  ): "default" | "success" | "warning" | "error" => {
    switch (status) {
      case "paid":
        return "success";
      case "pending":
        return "warning";
      case "refunded":
        return "error";
      default:
        return "default";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const formatPrice = (price: number | null, currency: string) => {
    if (!price) return "-";
    return `${price} ${currency}`;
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

  const bookingsList =
    (bookings as any)?.bookings || bookings?.items || bookings || [];

  // Filter bookings based on club filter for super admin
  const filteredBookings = isSuperAdmin ? bookingsList.filter((booking: any) => {
    if (clubFilter === "all") return true;
    if (clubFilter === "no_club") return !booking.club_id;
    return booking.club_id === clubFilter;
  }) : bookingsList;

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
            Bookings
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage bookings and reservations ({filteredBookings.length} total)
          </Typography>
        </div>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/bookings/new")}
        >
          New Booking
        </Button>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
          <TextField
            placeholder="Search bookings by contact name, phone, or resource..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 300, flex: 1 }}
          />
          
          {/* Club Filter - Only show for Super Admin */}
          {isSuperAdmin && (
            <ClubFilter
              value={clubFilter}
              onChange={setClubFilter}
              showAllOption={true}
              showNoClubOption={true}
              size="small"
            />
          )}
        </Box>

        <TableContainer
          sx={{ maxHeight: "calc(100vh - 350px)", overflow: "auto" }}
        >
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Contact Name</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Resource</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Time</TableCell>
                <TableCell>Duration</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Payment</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Confirmation</TableCell>
                <TableCell>Matchi Sync</TableCell>
                <TableCell>Special Requests</TableCell>
                <TableCell>Cancelled</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredBookings.map((booking: any) => (
                <TableRow key={booking.id} hover>
                  <TableCell sx={{ fontWeight: 500 }}>
                    {booking.contact_name}
                    {booking.contact_email && (
                      <Typography
                        variant="caption"
                        display="block"
                        color="text.secondary"
                      >
                        {booking.contact_email}
                      </Typography>
                    )}
                  </TableCell>

                  <TableCell>{booking.contact_phone}</TableCell>

                  <TableCell>
                    <Chip
                      label={booking.booking_type}
                      color={getTypeColor(booking.booking_type)}
                      size="small"
                    />
                  </TableCell>

                  <TableCell>
                    <Tooltip title={booking.description || "No description"}>
                      <span>{booking.resource_name || "-"}</span>
                    </Tooltip>
                  </TableCell>

                  <TableCell>
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      <EventIcon
                        sx={{ fontSize: 16, color: "text.secondary" }}
                      />
                      {formatDate(booking.booking_date)}
                    </Box>
                  </TableCell>

                  <TableCell>
                    {formatTime(booking.start_time)} -{" "}
                    {formatTime(booking.end_time)}
                  </TableCell>

                  <TableCell>
                    {booking.duration_minutes
                      ? `${booking.duration_minutes} min`
                      : "-"}
                  </TableCell>

                  <TableCell>
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      <AttachMoneyIcon
                        sx={{ fontSize: 16, color: "text.secondary" }}
                      />
                      {formatPrice(booking.price, booking.currency)}
                    </Box>
                  </TableCell>

                  <TableCell>
                    {booking.payment_status ? (
                      <Chip
                        label={booking.payment_status}
                        color={getPaymentStatusColor(booking.payment_status)}
                        size="small"
                      />
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={booking.status}
                      color={getStatusColor(booking.status)}
                      size="small"
                    />
                  </TableCell>

                  <TableCell>
                    {booking.confirmation_code ? (
                      <Tooltip
                        title={`Sent: ${
                          booking.confirmation_sent_at
                            ? formatDateTime(booking.confirmation_sent_at)
                            : "Not sent"
                        }`}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        >
                          <CheckCircleIcon
                            sx={{ fontSize: 16, color: "success.main" }}
                          />
                          <Typography variant="caption">
                            {booking.confirmation_code}
                          </Typography>
                        </Box>
                      </Tooltip>
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell>
                    {booking.matchi_booking_id ? (
                      <Tooltip
                        title={`Synced: ${
                          booking.synced_to_matchi
                            ? formatDateTime(booking.synced_to_matchi)
                            : "Not synced"
                        }`}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        >
                          <SyncIcon
                            sx={{ fontSize: 16, color: "primary.main" }}
                          />
                          <Link
                            href={`https://matchi.se/book/${booking.matchi_booking_id}`}
                            target="_blank"
                            rel="noopener"
                            variant="caption"
                          >
                            View
                          </Link>
                        </Box>
                      </Tooltip>
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell>
                    {booking.special_requests ? (
                      <Tooltip title={booking.special_requests}>
                        <span>
                          {booking.special_requests.substring(0, 20)}
                          {booking.special_requests.length > 20 ? "..." : ""}
                        </span>
                      </Tooltip>
                    ) : booking.notes ? (
                      <Tooltip title={booking.notes}>
                        <span>
                          {booking.notes.substring(0, 20)}
                          {booking.notes.length > 20 ? "..." : ""}
                        </span>
                      </Tooltip>
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell>
                    {booking.cancelled_at ? (
                      <Tooltip
                        title={`By: ${
                          booking.cancelled_by || "Unknown"
                        } • Reason: ${
                          booking.cancellation_reason || "Not specified"
                        }`}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        >
                          <CancelIcon
                            sx={{ fontSize: 16, color: "error.main" }}
                          />
                          <Typography variant="caption">
                            {formatDate(booking.cancelled_at)}
                          </Typography>
                        </Box>
                      </Tooltip>
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/bookings/${booking.id}`)}
                      title="View details"
                    >
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/bookings/${booking.id}/edit`)}
                      title="Edit booking"
                      disabled={
                        booking.status === "cancelled" ||
                        booking.status === "completed"
                      }
                    >
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {filteredBookings.length === 0 && (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <Typography color="text.secondary">No bookings found</Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default BookingListPage;