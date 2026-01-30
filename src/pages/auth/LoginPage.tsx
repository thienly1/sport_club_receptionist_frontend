import React, { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  TextField,
  Button,
  Typography,
  Box,
  Link,
  InputAdornment,
  IconButton,
  Alert,
  CircularProgress,
  Paper,
  Divider,
  Chip,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  AdminPanelSettings,
  Business,
  Person,
} from "@mui/icons-material";
import { login, clearError } from "../../store/slices/authSlice";
import { RootState, AppDispatch } from "../../store";

// Validation schema
const schema = yup.object({
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup.string().required("Password is required"),
});

interface LoginFormData {
  email: string;
  password: string;
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((state: RootState) => state.auth);
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    dispatch(clearError());
    const result = await dispatch(login(data));

    if (login.fulfilled.match(result)) {
      const user = result.payload.user;
      const token = result.payload.access_token;

      // Store user and token in localStorage
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("access_token", token);

      console.log("=== LOGIN DEBUG INFO ===");
      console.log("✅ Login successful!");
      console.log("👤 User role:", user.role);
      console.log("🏢 User club_id:", user.club_id);
      console.log("🔑 Token stored:", token ? "Yes" : "No");

      // ✅ Store club_id for club admins and staff (but not for super admins)
      if (user.club_id && user.role !== "super_admin") {
        localStorage.setItem("club_id", user.club_id);
        console.log("💾 Club ID stored in localStorage:", user.club_id);

        // Verify it was stored
        const storedClubId = localStorage.getItem("club_id");
        console.log(
          "🔍 Verification - club_id from localStorage:",
          storedClubId
        );
      } else if (user.role === "super_admin") {
        // For super admin, remove any existing club_id since they don't belong to a specific club
        localStorage.removeItem("club_id");
        console.log("👑 Super Admin - no club ID stored");
      }

      console.log("=== END LOGIN DEBUG ===");

      // Navigate to dashboard
      navigate("/dashboard");
    }
  };

  return (
    <Box>
      <Typography
        variant="h4"
        sx={{ fontWeight: 700, mb: 1, textAlign: "center" }}
      >
        Welcome Back
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ mb: 4, textAlign: "center" }}
      >
        Sign in to your account to continue
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Email"
              fullWidth
              margin="normal"
              error={!!errors.email}
              helperText={errors.email?.message}
              autoComplete="email"
            />
          )}
        />

        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Password"
              type={showPassword ? "text" : "password"}
              fullWidth
              margin="normal"
              error={!!errors.password}
              helperText={errors.password?.message}
              autoComplete="current-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          )}
        />

        <Box sx={{ textAlign: "right", mb: 2 }}>
          <Link
            component={RouterLink}
            to="/forgot-password"
            variant="body2"
            sx={{ textDecoration: "none" }}
          >
            Forgot password?
          </Link>
        </Box>

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={loading}
          sx={{ mt: 2, mb: 2 }}
        >
          {loading ? <CircularProgress size={24} /> : "Sign In"}
        </Button>

        <Box sx={{ textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            Don't have an account?{" "}
            <Link
              component={RouterLink}
              to="/register"
              sx={{ textDecoration: "none" }}
            >
              Sign up
            </Link>
          </Typography>
        </Box>
      </form>

      <Divider sx={{ my: 4 }}>
        <Chip label="Account Types" size="small" />
      </Divider>

      {/* Role Information */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Paper sx={{ p: 2, border: "1px solid", borderColor: "error.light" }}>
          <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
            <AdminPanelSettings color="error" sx={{ mr: 1 }} />
            <Typography variant="subtitle2" fontWeight={600}>
              Super Admin
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            • Manage all clubs and users
            <br />
            • System-wide access and control
            <br />• View all analytics and reports
          </Typography>
        </Paper>

        <Paper sx={{ p: 2, border: "1px solid", borderColor: "primary.light" }}>
          <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
            <Business color="primary" sx={{ mr: 1 }} />
            <Typography variant="subtitle2" fontWeight={600}>
              Club Admin
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            • Manage your club's customers and bookings
            <br />
            • View club analytics and reports
            <br />• Manage club staff users
          </Typography>
        </Paper>

        <Paper
          sx={{ p: 2, border: "1px solid", borderColor: "secondary.light" }}
        >
          <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
            <Person color="secondary" sx={{ mr: 1 }} />
            <Typography variant="subtitle2" fontWeight={600}>
              Club Staff
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            • Create and manage customers
            <br />
            • Handle bookings and conversations
            <br />• Limited access to reports
          </Typography>
        </Paper>
      </Box>

      <Box sx={{ mt: 3, p: 2, bgcolor: "info.lighter", borderRadius: 1 }}>
        <Typography variant="body2" color="info.dark">
          💡 <strong>Note:</strong> Each role sees a different dashboard
          tailored to their permissions and responsibilities.
        </Typography>
      </Box>
    </Box>
  );
};

export default LoginPage;
