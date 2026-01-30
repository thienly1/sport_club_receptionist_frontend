import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  MenuItem,
  Alert,
  CircularProgress,
  Autocomplete,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import { bookingService } from "../../services/booking.service";
import { customerService } from "../../services/customer.service";

const schema = yup.object({
  customer_id: yup.string().required("Customer is required"),
  booking_type: yup.string().required("Booking type is required"),
  resource_name: yup.string().required("Resource is required"),
  booking_date: yup.string().required("Date is required"),
  start_time: yup.string().required("Start time is required"),
  end_time: yup.string().required("End time is required"),
  contact_name: yup.string().required("Contact name is required"),
  contact_phone: yup.string().required("Contact phone is required"),
  contact_email: yup.string().email("Invalid email"),
  price: yup.number().min(0, "Price must be positive"),
});

interface BookingFormData {
  customer_id: string;
  booking_type: string;
  resource_name: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  contact_name: string;
  contact_phone: string;
  contact_email?: string;
  price?: number;
  description?: string;
  special_requests?: string;
  notes?: string;
}

// Generate unique confirmation code
const generateConfirmationCode = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `BK-${timestamp}-${random}`;
};

const BookingFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const userStr = localStorage.getItem("user");
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const userClubId = currentUser?.club_id;
  const clubId = userClubId || "";

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingBooking, setLoadingBooking] = useState(isEdit);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loadingCustomers, setLoadingCustomers] = useState(true);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookingFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      customer_id: "",
      booking_type: "court",
      resource_name: "",
      booking_date: "",
      start_time: "",
      end_time: "",
      contact_name: "",
      contact_phone: "",
      contact_email: "",
      price: 0,
      description: "",
      special_requests: "",
      notes: "",
    },
  });

  const selectedCustomerId = watch("customer_id");

  // Load customers
  useEffect(() => {
    const loadCustomers = async () => {
      if (!clubId) {
        setError("No club ID found. Please log in again.");
        setLoadingCustomers(false);
        return;
      }

      try {
        setLoadingCustomers(true);
        console.log("🔄 Loading customers for club:", clubId);

        // Call customer service
        const response = await customerService.getAll(clubId, {
          page: 1,
          size: 100,
        });

        // Use response.customers
        const customersList = response.customers || [];
        console.log("✅ Customers found:", customersList.length);

        if (customersList.length > 0) {
          console.log("📝 First customer:", customersList[0]);
        }

        setCustomers(customersList);
      } catch (err: any) {
        console.error("❌ Error loading customers:", err);
        setError(err.response?.data?.detail || "Failed to load customers");
        setCustomers([]);
      } finally {
        setLoadingCustomers(false);
      }
    };

    loadCustomers();
  }, [clubId]);

  // Debug: Check what's happening with customer data
  console.log("Current state:", {
    clubId,
    customersCount: customers.length,
    loadingCustomers,
    customersData: customers,
  });

  // Auto-fill contact info when customer is selected
  useEffect(() => {
    if (selectedCustomerId && customers.length > 0) {
      const selectedCustomer = customers.find(
        (c) => c.id === selectedCustomerId
      );
      if (selectedCustomer) {
        setValue("contact_name", selectedCustomer.name || "");
        setValue("contact_phone", selectedCustomer.phone || "");
        setValue("contact_email", selectedCustomer.email || "");
      }
    }
  }, [selectedCustomerId, customers, setValue]);

  // Load existing booking for editing
  useEffect(() => {
    if (!isEdit || !id) return;

    const loadBooking = async () => {
      try {
        setLoadingBooking(true);
        const booking = await bookingService.getById(id);

        // Format dates and times for input fields
        const bookingDate = new Date(booking.booking_date)
          .toISOString()
          .split("T")[0];
        const startTime = new Date(booking.start_time)
          .toISOString()
          .split("T")[1]
          .substring(0, 5);
        const endTime = new Date(booking.end_time)
          .toISOString()
          .split("T")[1]
          .substring(0, 5);

        reset({
          customer_id: booking.customer_id,
          booking_type: booking.booking_type,
          resource_name: booking.resource_name || "",
          booking_date: bookingDate,
          start_time: startTime,
          end_time: endTime,
          contact_name: booking.contact_name,
          contact_phone: booking.contact_phone,
          contact_email: booking.contact_email || "",
          price: booking.price || 0,
          description: booking.description || "",
          special_requests: booking.special_requests || "",
          notes: booking.notes || "",
        });
      } catch (err: any) {
        setError(err.response?.data?.detail || "Failed to load booking");
      } finally {
        setLoadingBooking(false);
      }
    };

    loadBooking();
  }, [id, isEdit, reset]);

  const onSubmit = async (data: BookingFormData) => {
    if (!clubId) {
      setError("No club ID found. Please log in again.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Format the data for the backend
      const bookingData: any = {
        ...data,
        club_id: clubId,
        booking_type: data.booking_type.toLowerCase(),
        // Convert date and time strings to proper ISO format
        booking_date: `${data.booking_date}T00:00:00`,
        start_time: `${data.booking_date}T${data.start_time}:00`,
        end_time: `${data.booking_date}T${data.end_time}:00`,
        status: "pending", // Default status for new bookings
        currency: "SEK",
      };

      // Generate confirmation code for new bookings
      if (!isEdit) {
        bookingData.confirmation_code = generateConfirmationCode();
      }

      if (isEdit && id) {
        // Update existing booking
        await bookingService.update(id, bookingData);
        console.log("✅ Booking updated successfully");
      } else {
        // Create new booking
        await bookingService.create(bookingData);
        console.log("✅ Booking created successfully");
      }

      // Navigate back to bookings list
      navigate("/bookings");
    } catch (err: any) {
      console.error("❌ Error saving booking:", err);
      const errorMessage =
        err.response?.data?.detail || "Failed to save booking";
      setError(
        typeof errorMessage === "string"
          ? errorMessage
          : JSON.stringify(errorMessage)
      );
    } finally {
      setLoading(false);
    }
  };

  if (loadingBooking) {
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

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/bookings")}
          sx={{ mb: 2 }}
        >
          Back to Bookings
        </Button>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          {isEdit ? "Edit Booking" : "Create New Booking"}
        </Typography>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Form */}
      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            {/* Customer Selection */}
            <Grid item xs={12}>
              <Controller
                name="customer_id"
                control={control}
                render={({ field: { onChange, value, ref } }) => (
                  <Autocomplete
                    options={customers}
                    getOptionLabel={(option) =>
                      option
                        ? `${option.name} - ${option.phone}${
                            option.email ? ` (${option.email})` : ""
                          }`
                        : ""
                    }
                    loading={loadingCustomers}
                    value={customers.find((c) => c.id === value) || null}
                    onChange={(_, newValue) => {
                      onChange(newValue ? newValue.id : "");
                    }}
                    isOptionEqualToValue={(option, value) =>
                      option.id === value?.id
                    }
                    noOptionsText={
                      loadingCustomers
                        ? "Loading customers..."
                        : "No customers found. Please add a customer first."
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Customer *"
                        error={!!errors.customer_id}
                        helperText={
                          errors.customer_id?.message ||
                          (loadingCustomers
                            ? "Loading customers..."
                            : customers.length === 0
                            ? "No customers found. Please add a customer first (second)."
                            : `${customers.length} customer(s) available`)
                        }
                        inputRef={ref} // Important for React Hook Form
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {loadingCustomers ? (
                                <CircularProgress size={20} />
                              ) : null}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        }}
                      />
                    )}
                  />
                )}
              />
            </Grid>

            {/* Contact Information */}
            <Grid item xs={12} md={4}>
              <Controller
                name="contact_name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Contact Name *"
                    fullWidth
                    error={!!errors.contact_name}
                    helperText={errors.contact_name?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <Controller
                name="contact_phone"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Contact Phone *"
                    fullWidth
                    error={!!errors.contact_phone}
                    helperText={errors.contact_phone?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <Controller
                name="contact_email"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Contact Email"
                    fullWidth
                    type="email"
                    error={!!errors.contact_email}
                    helperText={errors.contact_email?.message}
                  />
                )}
              />
            </Grid>

            {/* Booking Details */}
            <Grid item xs={12} md={6}>
              <Controller
                name="booking_type"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label="Booking Type *"
                    fullWidth
                    error={!!errors.booking_type}
                    helperText={errors.booking_type?.message}
                  >
                    <MenuItem value="court">Court Booking</MenuItem>
                    <MenuItem value="coaching">Coaching Session</MenuItem>
                    <MenuItem value="trial">Trial Session</MenuItem>
                    <MenuItem value="event">Event</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="resource_name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Resource/Court Name *"
                    fullWidth
                    placeholder="e.g., Court 1, Studio A"
                    error={!!errors.resource_name}
                    helperText={errors.resource_name?.message}
                  />
                )}
              />
            </Grid>

            {/* Date and Time */}
            <Grid item xs={12} md={4}>
              <Controller
                name="booking_date"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="date"
                    label="Booking Date *"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.booking_date}
                    helperText={errors.booking_date?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <Controller
                name="start_time"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="time"
                    label="Start Time *"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.start_time}
                    helperText={errors.start_time?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <Controller
                name="end_time"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="time"
                    label="End Time *"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.end_time}
                    helperText={errors.end_time?.message}
                  />
                )}
              />
            </Grid>

            {/* Price */}
            <Grid item xs={12} md={6}>
              <Controller
                name="price"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label="Price (SEK)"
                    fullWidth
                    inputProps={{ min: 0, step: 0.01 }}
                    error={!!errors.price}
                    helperText={errors.price?.message}
                  />
                )}
              />
            </Grid>

            {/* Description */}
            <Grid item xs={12}>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Description"
                    fullWidth
                    multiline
                    rows={2}
                    placeholder="Brief description of the booking"
                  />
                )}
              />
            </Grid>

            {/* Special Requests */}
            <Grid item xs={12}>
              <Controller
                name="special_requests"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Special Requests"
                    fullWidth
                    multiline
                    rows={2}
                    placeholder="Any special requirements or requests"
                  />
                )}
              />
            </Grid>

            {/* Internal Notes */}
            <Grid item xs={12}>
              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Internal Notes"
                    fullWidth
                    multiline
                    rows={2}
                    placeholder="Internal notes (not visible to customer)"
                  />
                )}
              />
            </Grid>

            {/* Submit Buttons */}
            <Grid item xs={12}>
              <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
                <Button
                  variant="outlined"
                  onClick={() => navigate("/bookings")}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  startIcon={
                    loading ? <CircularProgress size={20} /> : <SaveIcon />
                  }
                >
                  {loading
                    ? "Saving..."
                    : isEdit
                    ? "Update Booking"
                    : "Create Booking"}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default BookingFormPage;
