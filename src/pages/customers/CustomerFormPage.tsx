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
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import { customerService } from "../../services/customer.service";

const schema = yup.object({
  name: yup.string().required("Name is required"),
  phone: yup.string().required("Phone is required"),
  email: yup.string().email("Invalid email"),
  status: yup.string().required("Status is required"),
  interested_in: yup.string(),
  source: yup.string(),
  membership_type_interest: yup.string(),
  notes: yup.string(),
  requires_follow_up: yup.boolean(),
  follow_up_date: yup.string(),
  is_high_priority: yup.boolean(),
  consent_marketing: yup.boolean(),
});

interface CustomerFormData {
  name: string;
  phone: string;
  email?: string;
  status: string;
  interested_in?: string;
  source?: string;
  membership_type_interest?: string;
  notes?: string;
  requires_follow_up?: boolean;
  follow_up_date?: string;
  is_high_priority?: boolean;
  consent_marketing?: boolean;
}

const CustomerFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const clubId = localStorage.getItem("club_id") || "";


  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingCustomer, setLoadingCustomer] = useState(isEdit);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomerFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      status: "lead",
      interested_in: "",
      source: "",
      membership_type_interest: "",
      notes: "",
      requires_follow_up: false,
      follow_up_date: "",
      is_high_priority: false,
      consent_marketing: false,
    },
  });

  // Load existing customer data if editing
  useEffect(() => {
    const loadCustomer = async () => {
      if (!isEdit || !id) return;

      try {
        setLoadingCustomer(true);
        const customer = await customerService.getById(id);
        reset({
          name: customer.name,
          phone: customer.phone,
          email: customer.email || "",
          status: customer.status,
          interested_in: customer.interested_in || "",
          source: customer.source || "",
          membership_type_interest: customer.membership_type_interest || "",
          notes: customer.notes || "",
          requires_follow_up: customer.requires_follow_up || false,
          follow_up_date: customer.follow_up_date || "",
          is_high_priority: customer.is_high_priority || false,
          consent_marketing: customer.consent_marketing || false,
        });
      } catch (err: any) {
        setError(err.response?.data?.detail || "Failed to load customer");
      } finally {
        setLoadingCustomer(false);
      }
    };

    loadCustomer();
  }, [id, isEdit, reset]);

  const onSubmit = async (data: CustomerFormData) => {
    if (!clubId) {
      setError("No club ID found. Please log in again.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      if (isEdit && id) {
        // Update existing customer
        await customerService.update(id, data);
        console.log("✅ Customer updated successfully");
      } else {
        // Create new customer
        await customerService.create({
          ...data,
          club_id: clubId,
        });
        console.log("✅ Customer created successfully");
      }

      // Navigate back to customers list
      navigate("/customers");
    } catch (err: any) {
      console.error("❌ Error saving customer:", err);
      setError(err.response?.data?.detail || "Failed to save customer");
    } finally {
      setLoading(false);
    }
  };

  if (loadingCustomer) {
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
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate("/customers")}
        sx={{ mb: 2 }}
      >
        Back to Customers
      </Button>

      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        {isEdit ? "Edit Customer" : "Add New Customer"}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Full Name"
                    fullWidth
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    required
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Phone Number"
                    fullWidth
                    error={!!errors.phone}
                    helperText={errors.phone?.message}
                    required
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Email"
                    type="email"
                    fullWidth
                    error={!!errors.email}
                    helperText={errors.email?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Status"
                    select
                    fullWidth
                    error={!!errors.status}
                    helperText={errors.status?.message}
                    required
                  >
                    <MenuItem value="lead">Lead</MenuItem>
                    <MenuItem value="interested">Interested</MenuItem>
                    <MenuItem value="trial">Trial</MenuItem>
                    <MenuItem value="member">Member</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="source"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Source"
                    select
                    fullWidth
                    helperText="Where did this customer come from?"
                  >
                    <MenuItem value="">None</MenuItem>
                    <MenuItem value="website">Website</MenuItem>
                    <MenuItem value="phone">Phone Call</MenuItem>
                    <MenuItem value="walk-in">Walk-in</MenuItem>
                    <MenuItem value="referral">Referral</MenuItem>
                    <MenuItem value="social_media">Social Media</MenuItem>
                    <MenuItem value="advertisement">Advertisement</MenuItem>
                    <MenuItem value="event">Event</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="membership_type_interest"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Membership Type Interest"
                    fullWidth
                    helperText="What membership type are they interested in?"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="interested_in"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Interested In"
                    fullWidth
                    helperText="What services or activities are they interested in?"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="requires_follow_up"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Requires Follow-up"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="follow_up_date"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Follow-up Date"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    helperText="When should we follow up?"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="is_high_priority"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="High Priority Customer"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="consent_marketing"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Consent to Marketing"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Notes"
                    multiline
                    rows={4}
                    fullWidth
                    helperText="Any additional notes about this customer"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
                <Button
                  variant="outlined"
                  onClick={() => navigate("/customers")}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={
                    loading ? <CircularProgress size={20} /> : <SaveIcon />
                  }
                  disabled={loading}
                >
                  {loading
                    ? "Saving..."
                    : isEdit
                    ? "Update Customer"
                    : "Create Customer"}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default CustomerFormPage;
