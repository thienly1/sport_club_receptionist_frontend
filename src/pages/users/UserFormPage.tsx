import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  MenuItem,
  Alert,
  CircularProgress,
  Grid,
  FormControlLabel,
  Switch,
} from "@mui/material";
import {
  ArrowBack as BackIcon,
  Save as SaveIcon,
} from "@mui/icons-material";
import { userService } from "../../services/user.service";
import { clubService } from "../../services/club.service";
import { User, CreateUserRequest, UpdateUserRequest, Club } from "../../types";

// Validation schema
const userSchema = yup.object({
  email: yup.string().email("Invalid email").required("Email is required"),
  username: yup.string().required("Username is required").min(3, "Username must be at least 3 characters"),
  full_name: yup.string().required("Full name is required"),
  role: yup.string().oneOf(['club_admin', 'club_staff', 'viewer']).required("Role is required"),
  club_id: yup.string().nullable(),
  password: yup.string().when('$isEditMode', {
    is: false,
    then: (schema) => schema.required('Password is required').min(6, 'Password must be at least 6 characters'),
    otherwise: (schema) => schema.notRequired().min(6, 'Password must be at least 6 characters'),
  }),
  is_active: yup.boolean().default(true),
});

type UserFormData = yup.InferType<typeof userSchema>;

const UserFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [user, setUser] = useState<User | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset,
  } = useForm<UserFormData>({
    resolver: yupResolver(userSchema),
    context: { isEditMode },
    defaultValues: {
      email: "",
      username: "",
      full_name: "",
      role: "club_staff",
      club_id: "",
      password: "",
      is_active: true,
    },
  });

  const selectedRole = watch("role");

  useEffect(() => {
    loadClubs();
    if (isEditMode && id) {
      loadUser();
    }
  }, [isEditMode, id]);

  const loadClubs = async () => {
    try {
      const clubsData = await clubService.getAll();
      setClubs(clubsData.clubs || []); // FIX: Extract clubs array
    } catch (err: any) {
      console.error("Error loading clubs:", err);
      setError("Failed to load clubs");
    }
  };

  const loadUser = async () => {
    try {
      setLoading(true);
      const userData = await userService.getUserById(id!);
      setUser(userData);
      
      // Set form values
      reset({
        email: userData.email,
        username: userData.username,
        full_name: userData.full_name,
        role: userData.role as any,
        club_id: userData.club_id || "",
        is_active: userData.is_active,
        password: "", // Don't pre-fill password
      });
    } catch (err: any) {
      console.error("Error loading user:", err);
      setError(err.response?.data?.detail || "Failed to load user");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: UserFormData) => {
    try {
      setLoading(true);
      setError(null);

      if (isEditMode && id) {
        // Update user
        const updateData: UpdateUserRequest = {
          email: data.email,
          username: data.username,
          full_name: data.full_name,
          role: data.role,
          club_id: data.club_id || undefined, // FIX: Remove super_admin check
          is_active: data.is_active,
        };
        
        // Only include password if provided
        if (data.password) {
          (updateData as any).password = data.password;
        }

        await userService.updateUser(id, updateData);
      } else {
        // Create new user
        const createData: CreateUserRequest = {
          email: data.email,
          username: data.username,
          full_name: data.full_name,
          password: data.password!,
          role: data.role,
          club_id: data.club_id || undefined, // FIX: Remove super_admin check
        };
        await userService.createUser(createData);
      }

      navigate("/users");
    } catch (err: any) {
      console.error("Error saving user:", err);
      setError(err.response?.data?.detail || `Failed to ${isEditMode ? 'update' : 'create'} user`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
        <Box>
          <Button
            startIcon={<BackIcon />}
            onClick={() => navigate("/users")}
            sx={{ mb: 2 }}
          >
            Back to Users
          </Button>
          <Typography variant="h4" fontWeight={700}>
            {isEditMode ? `Edit User: ${user?.full_name}` : "Create New User"}
          </Typography>
        </Box>
      </Box>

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
                name="username"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Username"
                    fullWidth
                    error={!!errors.username}
                    helperText={errors.username?.message}
                    disabled={loading}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Controller
                name="full_name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Full Name"
                    fullWidth
                    error={!!errors.full_name}
                    helperText={errors.full_name?.message}
                    disabled={loading}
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
                    label="Email Address"
                    type="email"
                    fullWidth
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    disabled={loading}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label="Role"
                    fullWidth
                    error={!!errors.role}
                    helperText={errors.role?.message}
                    disabled={loading}
                  >
                    <MenuItem value="club_admin">Club Admin</MenuItem>
                    <MenuItem value="club_staff">Club Staff</MenuItem>
                    <MenuItem value="viewer">Viewer</MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="club_id"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label="Club"
                    fullWidth
                    error={!!errors.club_id}
                    helperText={errors.club_id?.message}
                    disabled={loading} // FIX: Remove super_admin check
                  >
                    <MenuItem value="">No Club</MenuItem>
                    {clubs.map((club) => (
                      <MenuItem key={club.id} value={club.id}>
                        {club.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Password"
                    type="password"
                    fullWidth
                    error={!!errors.password}
                    helperText={errors.password?.message || (isEditMode ? "Leave blank to keep current password" : "")}
                    disabled={loading}
                    placeholder={isEditMode ? "Leave blank to keep current" : ""}
                  />
                )}
              />
            </Grid>

            {isEditMode && (
              <Grid item xs={12} md={6}>
                <Controller
                  name="is_active"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Switch
                          checked={field.value}
                          onChange={field.onChange}
                          disabled={loading}
                        />
                      }
                      label="Active User"
                    />
                  )}
                />
              </Grid>
            )}
          </Grid>

          <Box display="flex" gap={2} mt={4}>
            <Button
              type="submit"
              variant="contained"
              startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
              disabled={loading}
            >
              {isEditMode ? "Update User" : "Create User"}
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate("/users")}
              disabled={loading}
            >
              Cancel
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default UserFormPage;