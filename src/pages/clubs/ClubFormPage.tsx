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
  Alert,
  CircularProgress,
  MenuItem,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import { clubService } from "../../services/club.service";

const schema = yup.object({
  name: yup.string().required("Club name is required"),
  slug: yup
    .string()
    .required("Slug is required")
    .matches(
      /^[a-z0-9-]+$/,
      "Slug must be lowercase letters, numbers, and hyphens only"
    ),
  email: yup.string().email("Invalid email").required("Email is required"),
  phone: yup.string().required("Phone is required"),
  address: yup.string(),
  city: yup.string(),
  postal_code: yup.string(),
  country: yup.string().required("Country is required"),
  description: yup.string(),
  website: yup.string().url("Invalid URL"),
  manager_name: yup.string(),
  manager_phone: yup.string(),
  manager_email: yup.string().email("Invalid email"),
});

interface ClubFormData {
  name: string;
  slug: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country: string;
  description?: string;
  website?: string;
  manager_name?: string;
  manager_phone?: string;
  manager_email?: string;
  matchi_booking_url?: string;
}

const ClubFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingClub, setLoadingClub] = useState(isEdit);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ClubFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      slug: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      postal_code: "",
      country: "Sweden",
      description: "",
      website: "",
      manager_name: "",
      manager_phone: "",
      manager_email: "",
      matchi_booking_url: "",
    },
  });

  const clubName = watch("name");

  // Auto-generate slug from name
  useEffect(() => {
    if (!isEdit && clubName) {
      const slug = clubName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      setValue("slug", slug);
    }
  }, [clubName, isEdit, setValue]);

  // Load existing club data if editing
  useEffect(() => {
    const loadClub = async () => {
      if (!isEdit || !id) return;

      try {
        setLoadingClub(true);
        const club = await clubService.getById(id);
        reset({
          name: club.name,
          slug: club.slug,
          email: club.email,
          phone: club.phone,
          address: club.address || "",
          city: club.city || "",
          postal_code: club.postal_code || "",
          country: club.country,
          description: club.description || "",
          website: club.website || "",
          manager_name: club.manager_name || "",
          manager_phone: club.manager_phone || "",
          manager_email: club.manager_email || "",
          matchi_booking_url: club.matchi_booking_url || "",
        });
      } catch (err: any) {
        setError(err.response?.data?.detail || "Failed to load club");
      } finally {
        setLoadingClub(false);
      }
    };

    loadClub();
  }, [id, isEdit, reset]);

  const onSubmit = async (data: ClubFormData) => {
    try {
      setLoading(true);
      setError(null);

      if (isEdit && id) {
        // Update existing club
        await clubService.update(id, data);
        console.log("✅ Club updated successfully");
      } else {
        // Create new club
        await clubService.create(data);
        console.log("✅ Club created successfully");
      }

      // Navigate back to clubs list
      navigate("/clubs");
    } catch (err: any) {
      console.error("❌ Error saving club:", err);
      setError(err.response?.data?.detail || "Failed to save club");
    } finally {
      setLoading(false);
    }
  };

  if (loadingClub) {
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
        onClick={() => navigate("/clubs")}
        sx={{ mb: 2 }}
      >
        Back to Clubs
      </Button>

      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        {isEdit ? "Edit Club" : "Add New Club"}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Basic Information
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Club Name"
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
                name="slug"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Slug"
                    fullWidth
                    error={!!errors.slug}
                    helperText={
                      errors.slug?.message ||
                      "URL-friendly identifier (auto-generated)"
                    }
                    required
                    disabled={isEdit}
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
                    label="Club Email"
                    type="email"
                    fullWidth
                    error={!!errors.email}
                    helperText={errors.email?.message}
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
                    label="Club Phone"
                    fullWidth
                    error={!!errors.phone}
                    helperText={errors.phone?.message}
                    required
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Description"
                    multiline
                    rows={3}
                    fullWidth
                    helperText="Brief description of your club"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="website"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Website"
                    fullWidth
                    error={!!errors.website}
                    helperText={errors.website?.message || "Club website URL"}
                    placeholder="https://example.com"
                  />
                )}
              />
            </Grid>

            {/* Address */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ fontWeight: 600, mt: 2, mb: 2 }}>
                Address
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="address"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Street Address" fullWidth />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="city"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="City" fullWidth />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="postal_code"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Postal Code" fullWidth />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="country"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Country"
                    select
                    fullWidth
                    error={!!errors.country}
                    helperText={errors.country?.message}
                    required
                  >
                    <MenuItem value="Sweden">Sweden</MenuItem>
                    <MenuItem value="Norway">Norway</MenuItem>
                    <MenuItem value="Denmark">Denmark</MenuItem>
                    <MenuItem value="Finland">Finland</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            {/* Manager Information */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ fontWeight: 600, mt: 2, mb: 2 }}>
                Manager Information
              </Typography>
            </Grid>

            <Grid item xs={12} md={4}>
              <Controller
                name="manager_name"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Manager Name" fullWidth />
                )}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <Controller
                name="manager_phone"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Manager Phone" fullWidth />
                )}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <Controller
                name="manager_email"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Manager Email"
                    type="email"
                    fullWidth
                    error={!!errors.manager_email}
                    helperText={errors.manager_email?.message}
                  />
                )}
              />
            </Grid>

            {/* Integrations */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ fontWeight: 600, mt: 2, mb: 2 }}>
                Integrations
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="matchi_booking_url"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Matchi Booking URL"
                    fullWidth
                    helperText="URL to your Matchi booking system (if applicable)"
                    placeholder="https://www.matchi.com/your-club"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  justifyContent: "flex-end",
                  mt: 2,
                }}
              >
                <Button
                  variant="outlined"
                  onClick={() => navigate("/clubs")}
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
                    ? "Update Club"
                    : "Create Club"}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default ClubFormPage;
