import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  IconButton,
  Divider,
  Tabs,
  Tab,
  Badge,
  CircularProgress,
  Alert,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import PhoneIcon from "@mui/icons-material/Phone";
import EventIcon from "@mui/icons-material/Event";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import WarningIcon from "@mui/icons-material/Warning";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteIcon from "@mui/icons-material/Delete";
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead";
import EmailIcon from "@mui/icons-material/Email";
import SmsIcon from "@mui/icons-material/Sms";
import { notificationService } from "../../services/notification.service";
import { Notification } from "../../types";
import ClubFilter from "../../components/layout/ClubFilter";

const NotificationsPage: React.FC = () => {
  const [tabValue, setTabValue] = React.useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clubFilter, setClubFilter] = useState("all");

  // Get current user to check if super_admin
  const userStr = localStorage.getItem("user");
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const isSuperAdmin = currentUser?.role === "super_admin";

  // For non-super admin, use their club_id
  const userClubId = currentUser?.club_id;

  useEffect(() => {
    loadNotifications();
  }, [userClubId, tabValue, clubFilter, isSuperAdmin]);

  const loadNotifications = async () => {
    const clubId =
      isSuperAdmin && clubFilter !== "all" && clubFilter !== "no_club"
        ? clubFilter
        : userClubId;

    if (!clubId && !isSuperAdmin) {
      setError("No club ID found. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const params: any = {};
      if (tabValue === 1) {
        // Unread only
        params.status = "pending,sent,delivered";
      } else if (tabValue === 2) {
        // Read only
        params.status = "delivered";
      }

      const response = await notificationService.getAll(clubId, params);

      // ✅ CORRECT: Use response.notifications (based on NotificationListResponse interface)
      const notificationsList = response.notifications || [];
      setNotifications(notificationsList);
    } catch (err: any) {
      console.error("Failed to load notifications:", err);
      setError(err.response?.data?.detail || "Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      loadNotifications(); // Reload to get updated status
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await notificationService.delete(id);
      setNotifications((prev) => prev.filter((notif) => notif.id !== id));
    } catch (err) {
      console.error("Failed to delete notification:", err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead(userClubId || "");
      loadNotifications();
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };

  const getNotificationIcon = (type: string, channel: string) => {
    // Icon based on notification type
    switch (type) {
      case "escalation":
        return <WarningIcon />;
      case "booking_confirmation":
      case "booking_reminder":
      case "booking_cancellation":
        return <EventIcon />;
      case "lead_alert":
      case "follow_up_reminder":
        return <PersonAddIcon />;
      default:
        // Icon based on channel
        if (channel === "sms") return <SmsIcon />;
        if (channel === "email") return <EmailIcon />;
        if (channel === "phone") return <PhoneIcon />;
        return <NotificationsIcon />;
    }
  };

  const getNotificationColor = (type: string, status: string) => {
    if (status === "failed") return "#f44336";

    switch (type) {
      case "escalation":
        return "#ff9800";
      case "booking_confirmation":
        return "#4caf50";
      case "booking_reminder":
        return "#9c27b0";
      case "booking_cancellation":
        return "#f44336";
      case "lead_alert":
        return "#2196f3";
      case "follow_up_reminder":
        return "#ff5722";
      default:
        return "#757575";
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60)
      return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;
    if (diffHours < 24)
      return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    return date.toLocaleDateString();
  };

  // Filter notifications based on club filter for super admin
  const filteredNotifications = isSuperAdmin
    ? notifications.filter((notification) => {
        if (clubFilter === "all") return true;
        if (clubFilter === "no_club") return !notification.club_id;
        return notification.club_id === clubFilter;
      })
    : notifications;

  const unreadCount = filteredNotifications.filter(
    (n) => n.status === "pending" || n.status === "sent"
  ).length;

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
            Notifications
            {unreadCount > 0 && (
              <Chip
                label={`${unreadCount} new`}
                color="error"
                size="small"
                sx={{ ml: 2 }}
              />
            )}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Stay updated with important alerts and messages
          </Typography>
        </div>
        {unreadCount > 0 && (
          <IconButton
            onClick={handleMarkAllAsRead}
            color="primary"
            title="Mark all as read"
          >
            <MarkEmailReadIcon />
          </IconButton>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 2, mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            gap: 2,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab
              label={
                <Badge
                  badgeContent={filteredNotifications.length}
                  color="primary"
                >
                  All
                </Badge>
              }
            />
            <Tab
              label={
                <Badge badgeContent={unreadCount} color="error">
                  Unread
                </Badge>
              }
            />
            <Tab label="Read" />
          </Tabs>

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
      </Paper>

      <Paper>
        {filteredNotifications.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <NotificationsIcon
              sx={{ fontSize: 64, color: "text.secondary", mb: 2 }}
            />
            <Typography variant="h6" color="text.secondary">
              No notifications
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {tabValue === 1
                ? "You're all caught up!"
                : "No notifications to display"}
            </Typography>
          </Box>
        ) : (
          <List>
            {filteredNotifications.map((notification, index) => (
              <React.Fragment key={notification.id}>
                <ListItem
                  sx={{
                    bgcolor:
                      notification.status === "delivered"
                        ? "transparent"
                        : "action.hover",
                    "&:hover": { bgcolor: "action.selected" },
                  }}
                  secondaryAction={
                    <Box>
                      {notification.status !== "delivered" && (
                        <IconButton
                          edge="end"
                          onClick={() => handleMarkAsRead(notification.id)}
                          sx={{ mr: 1 }}
                          title="Mark as read"
                        >
                          <MarkEmailReadIcon />
                        </IconButton>
                      )}
                      <IconButton
                        edge="end"
                        onClick={() => handleDelete(notification.id)}
                        title="Delete"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  }
                >
                  <ListItemAvatar>
                    <Avatar
                      sx={{
                        bgcolor: getNotificationColor(
                          notification.notification_type,
                          notification.status
                        ),
                      }}
                    >
                      {getNotificationIcon(
                        notification.notification_type,
                        notification.channel
                      )}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          flexWrap: "wrap",
                        }}
                      >
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight:
                              notification.status === "delivered" ? 400 : 600,
                          }}
                        >
                          {notification.subject ||
                            notification.notification_type.replace(/_/g, " ")}
                        </Typography>
                        {notification.status !== "delivered" && (
                          <Chip label="New" color="error" size="small" />
                        )}
                        <Chip
                          label={notification.channel.toUpperCase()}
                          size="small"
                          variant="outlined"
                        />
                        <Chip
                          label={notification.status}
                          size="small"
                          color={
                            notification.status === "delivered"
                              ? "success"
                              : notification.status === "failed"
                              ? "error"
                              : "warning"
                          }
                        />
                      </Box>
                    }
                    secondary={
                      <>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                          {notification.message}
                        </Typography>
                        {notification.recipient_name && (
                          <Typography
                            variant="caption"
                            sx={{ display: "block" }}
                          >
                            To: {notification.recipient_name}
                            {notification.recipient_phone &&
                              ` (${notification.recipient_phone})`}
                            {notification.recipient_email &&
                              ` (${notification.recipient_email})`}
                          </Typography>
                        )}
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "block", mt: 0.5 }}
                        >
                          {formatTimestamp(notification.created_at)}
                          {notification.sent_at &&
                            ` • Sent: ${formatTimestamp(notification.sent_at)}`}
                          {notification.delivered_at &&
                            ` • Delivered: ${formatTimestamp(
                              notification.delivered_at
                            )}`}
                        </Typography>
                        {notification.error_message && (
                          <Typography
                            variant="caption"
                            color="error"
                            sx={{ display: "block", mt: 0.5 }}
                          >
                            Error: {notification.error_message}
                          </Typography>
                        )}
                      </>
                    }
                  />
                </ListItem>
                {index < filteredNotifications.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        )}
      </Paper>
    </Box>
  );
};

export default NotificationsPage;
