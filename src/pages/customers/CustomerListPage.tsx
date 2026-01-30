import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  IconButton,
  Chip,
  TextField,
  InputAdornment,
  Tooltip,
  CircularProgress,
  Alert,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import SearchIcon from "@mui/icons-material/Search";
import PriorityHighIcon from "@mui/icons-material/PriorityHigh";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PhoneIcon from "@mui/icons-material/Phone";
import { customerService } from "../../services/customer.service";
import ClubFilter from "../../components/layout/ClubFilter";

const CustomerListPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [customers, setCustomers] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clubFilter, setClubFilter] = useState("all");

  // Get current user to check if super_admin
  const userStr = localStorage.getItem("user");
  const club_id_lc = localStorage.getItem("club_id");
  console.log("🔄 Loading user for club:", club_id_lc);
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const isSuperAdmin = currentUser?.role === "super_admin";

  // For non-super admin, use their club_id
  const userClubId = currentUser?.club_id;

  useEffect(() => {
    const loadCustomers = async () => {
      const clubId = isSuperAdmin && clubFilter !== "all" && clubFilter !== "no_club" 
        ? clubFilter 
        : userClubId;

      if (!clubId && !isSuperAdmin) {
        setError("No club_id found. Please log in again.");
        setIsLoading(false);
        console.error("❌ No club_id in localStorage");
        return;
      }

      console.log("🔄 Loading customers for club:", clubId);

      try {
        setIsLoading(true);
        setError(null);

        const data = await customerService.getAll(clubId, {
          search: search || undefined,
          page: 1,
          size: 100,
        });

        console.log("✅ Customers loaded successfully:", data);
        setCustomers(data);
      } catch (err: any) {
        console.error("❌ Error loading customers:", err);
        console.error("Error response:", err.response?.data);
        console.error("Error status:", err.response?.status);

        const errorMessage =
          err.response?.data?.detail ||
          err.message ||
          "Failed to load customers";
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    loadCustomers();
  }, [userClubId, search, clubFilter, isSuperAdmin]);

  const getStatusColor = (
    status: string
  ): "default" | "primary" | "secondary" | "success" | "warning" | "error" => {
    switch (status) {
      case "member":
        return "success";
      case "trial":
        return "primary";
      case "interested":
        return "warning";
      case "lead":
        return "secondary";
      case "inactive":
        return "error";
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
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          height: "60vh",
          gap: 2,
        }}
      >
        <CircularProgress />
        <Typography color="text.secondary">Loading customers...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          <strong>Error:</strong> {error}
        </Alert>
        <Typography variant="body2" color="text.secondary">
          Troubleshooting tips:
        </Typography>
        <ul>
          <li>Check if backend is running at http://localhost:8000</li>
          <li>Check browser console (F12) for error details</li>
          <li>
            Verify you're logged in (check localStorage for 'access_token')
          </li>
          <li>Verify 'club_id' exists in localStorage</li>
        </ul>
        <Button
          variant="contained"
          onClick={() => window.location.reload()}
          sx={{ mt: 2 }}
        >
          Retry
        </Button>
      </Box>
    );
  }

  const customersList = customers?.customers || customers?.items || [];

  // Filter customers based on club filter for super admin
  const filteredCustomers = isSuperAdmin ? customersList.filter((customer: any) => {
    if (clubFilter === "all") return true;
    if (clubFilter === "no_club") return !customer.club_id;
    return customer.club_id === clubFilter;
  }) : customersList;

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
            Customers
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage customers and leads ({filteredCustomers.length} total)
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

      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
          <TextField
            placeholder="Search customers by name, phone, or email..."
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

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Interested In</TableCell>
                <TableCell>Source</TableCell>
                <TableCell>Follow-up</TableCell>
                <TableCell>Priority</TableCell>
                <TableCell>Member</TableCell>
                <TableCell>First Contact</TableCell>
                <TableCell>Last Contact</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCustomers.map((customer: any) => (
                <TableRow key={customer.id} hover>
                  <TableCell sx={{ fontWeight: 500 }}>
                    {customer.name}
                  </TableCell>

                  <TableCell>
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      <PhoneIcon
                        sx={{ fontSize: 16, color: "text.secondary" }}
                      />
                      {customer.phone}
                    </Box>
                  </TableCell>

                  <TableCell>{customer.email || "-"}</TableCell>

                  <TableCell>
                    <Chip
                      label={customer.status}
                      color={getStatusColor(customer.status)}
                      size="small"
                    />
                  </TableCell>

                  <TableCell>
                    <Tooltip title={customer.interested_in || "Not specified"}>
                      <span>
                        {customer.interested_in
                          ? customer.interested_in.substring(0, 30) +
                            (customer.interested_in.length > 30 ? "..." : "")
                          : "-"}
                      </span>
                    </Tooltip>
                  </TableCell>

                  <TableCell>{customer.source || "-"}</TableCell>

                  <TableCell>
                    {customer.requires_follow_up ? (
                      <Tooltip
                        title={`Follow-up date: ${
                          customer.follow_up_date
                            ? formatDate(customer.follow_up_date)
                            : "Not set"
                        }`}
                      >
                        <Chip
                          label="Required"
                          color="warning"
                          size="small"
                          icon={<PhoneIcon />}
                        />
                      </Tooltip>
                    ) : (
                      <Chip label="No" size="small" variant="outlined" />
                    )}
                  </TableCell>

                  <TableCell>
                    {customer.is_high_priority ? (
                      <Tooltip title="High priority customer">
                        <PriorityHighIcon color="error" />
                      </Tooltip>
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell>
                    {customer.converted_to_member ? (
                      <Tooltip
                        title={`Converted: ${
                          customer.conversion_date
                            ? formatDate(customer.conversion_date)
                            : "Unknown"
                        }`}
                      >
                        <CheckCircleIcon color="success" />
                      </Tooltip>
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell>
                    <Tooltip
                      title={formatDateTime(customer.first_contact_date)}
                    >
                      <span>{formatDate(customer.first_contact_date)}</span>
                    </Tooltip>
                  </TableCell>

                  <TableCell>
                    <Tooltip title={formatDateTime(customer.last_contact_date)}>
                      <span>{formatDate(customer.last_contact_date)}</span>
                    </Tooltip>
                  </TableCell>

                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/customers/${customer.id}`)}
                      title="View details"
                    >
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/customers/${customer.id}/edit`)}
                      title="Edit customer"
                    >
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {filteredCustomers.length === 0 && (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <Typography color="text.secondary">
              {search ? "No customers match your search" : "No customers found"}
            </Typography>
            <Button
              variant="outlined"
              onClick={() => navigate("/customers/new")}
              sx={{ mt: 2 }}
            >
              Add Your First Customer
            </Button>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default CustomerListPage;