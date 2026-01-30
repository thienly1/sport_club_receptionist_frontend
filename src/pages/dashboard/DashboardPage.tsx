import React from "react";
import { Alert } from "@mui/material";
import SuperAdminDashboard from "./SuperAdminDashboard";
import ClubAdminDashboard from "./ClubAdminDashboard";
import ClubStaffDashboard from "./ClubStaffDashboard";

const DashboardPage: React.FC = () => {
  // Get user from localStorage
  const userStr = localStorage.getItem("user");

  if (!userStr) {
    return <Alert severity="error">No user found. Please log in again.</Alert>;
  }

  const user = JSON.parse(userStr);
  const role = user.role;

  console.log("🔐 User role:", role);

  // Route to appropriate dashboard based on role
  switch (role) {
    case "super_admin":
      return <SuperAdminDashboard />;

    case "club_admin":
      return <ClubAdminDashboard />;

    case "club_staff":
      return <ClubStaffDashboard />;

    case "viewer":
      return (
        <Alert severity="info">
          Viewer dashboard coming soon. You have read-only access to all pages.
        </Alert>
      );

    default:
      return (
        <Alert severity="error">
          Unknown role: {role}. Please contact support.
        </Alert>
      );
  }
};

export default DashboardPage;
