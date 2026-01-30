import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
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
  Rating,
  CircularProgress,
  Alert,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import SearchIcon from "@mui/icons-material/Search";
import PhoneIcon from "@mui/icons-material/Phone";
import SentimentSatisfiedAltIcon from "@mui/icons-material/SentimentSatisfiedAlt";
import SentimentDissatisfiedIcon from "@mui/icons-material/SentimentDissatisfied";
import SentimentNeutralIcon from "@mui/icons-material/SentimentNeutral";
import WarningIcon from "@mui/icons-material/Warning";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import { conversationService } from "../../services/conversation.service";
import ClubFilter from "../../components/layout/ClubFilter";

const ConversationListPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [conversations, setConversations] = useState<any>(null);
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
    const loadConversations = async () => {
      const clubId = isSuperAdmin && clubFilter !== "all" && clubFilter !== "no_club" 
        ? clubFilter 
        : userClubId;

      if (!clubId && !isSuperAdmin) return;

      try {
        setIsLoading(true);
        setError(null);
        const data = await conversationService.getAll(clubId, {
          page: 1,
          size: 100,
        });
        setConversations(data);
      } catch (err: any) {
        setError(err.message || "Failed to load conversations");
      } finally {
        setIsLoading(false);
      }
    };

    loadConversations();
  }, [userClubId, clubFilter, isSuperAdmin]);

  const getStatusColor = (
    status: string
  ): "default" | "primary" | "success" | "warning" | "error" => {
    switch (status) {
      case "completed":
        return "success";
      case "active":
        return "primary";
      case "escalated":
        return "warning";
      case "abandoned":
        return "error";
      default:
        return "default";
    }
  };

  const getSentimentIcon = (sentiment: string | null) => {
    if (!sentiment) return null;

    switch (sentiment.toLowerCase()) {
      case "positive":
        return (
          <SentimentSatisfiedAltIcon
            sx={{ color: "success.main", fontSize: 20 }}
          />
        );
      case "negative":
        return (
          <SentimentDissatisfiedIcon
            sx={{ color: "error.main", fontSize: 20 }}
          />
        );
      case "neutral":
        return (
          <SentimentNeutralIcon
            sx={{ color: "text.secondary", fontSize: 20 }}
          />
        );
      default:
        return null;
    }
  };

  const getOutcomeColor = (
    outcome: string | null
  ): "default" | "success" | "warning" | "error" => {
    if (!outcome) return "default";

    const lowerOutcome = outcome.toLowerCase();
    if (lowerOutcome.includes("resolved") || lowerOutcome.includes("success"))
      return "success";
    if (lowerOutcome.includes("pending") || lowerOutcome.includes("follow"))
      return "warning";
    if (lowerOutcome.includes("failed") || lowerOutcome.includes("issue"))
      return "error";
    return "default";
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return "-";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const formatPrice = (price: number | null) => {
    if (!price) return "-";
    return `$${price.toFixed(2)}`;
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

  const conversationsList =
    (conversations as any)?.conversations ||
    conversations?.items ||
    conversations ||
    [];

  // Filter conversations based on search AND club filter
  const filteredConversations = conversationsList.filter((conv: any) => {
    // Search filter
    const matchesSearch = !search || 
      conv.phone_number?.toLowerCase().includes(search.toLowerCase()) ||
      conv.intent?.toLowerCase().includes(search.toLowerCase()) ||
      conv.outcome?.toLowerCase().includes(search.toLowerCase());
    
    // Club filter for super admin
    const matchesClub = !isSuperAdmin || clubFilter === "all" || 
      (clubFilter === "no_club" && !conv.club_id) ||
      conv.club_id === clubFilter;
    
    return matchesSearch && matchesClub;
  });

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
            Conversations
          </Typography>
          <Typography variant="body2" color="text.secondary">
            View call history and transcripts ({filteredConversations.length} total)
          </Typography>
        </div>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
          <TextField
            placeholder="Search conversations by phone number, intent, or outcome..."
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
                <TableCell>Phone Number</TableCell>
                <TableCell>Started At</TableCell>
                <TableCell>Duration</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Intent</TableCell>
                <TableCell>Outcome</TableCell>
                <TableCell>Sentiment</TableCell>
                <TableCell>Topics</TableCell>
                <TableCell>Satisfaction</TableCell>
                <TableCell>Escalated</TableCell>
                <TableCell>Resolution</TableCell>
                <TableCell>Cost</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredConversations.map((conversation: any) => (
                <TableRow key={conversation.id} hover>
                  <TableCell>
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      <PhoneIcon
                        sx={{ fontSize: 16, color: "text.secondary" }}
                      />
                      <Typography variant="body2">
                        {conversation.phone_number || "Unknown"}
                      </Typography>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2">
                      {formatDateTime(conversation.started_at)}
                    </Typography>
                    {conversation.ended_at && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                      >
                        Ended: {formatDate(conversation.ended_at)}
                      </Typography>
                    )}
                  </TableCell>

                  <TableCell>
                    <Typography
                      variant="body2"
                      sx={{ fontFamily: "monospace" }}
                    >
                      {formatDuration(conversation.call_duration)}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={conversation.status}
                      color={getStatusColor(conversation.status)}
                      size="small"
                    />
                  </TableCell>

                  <TableCell>
                    <Tooltip
                      title={conversation.intent || "No intent recorded"}
                    >
                      <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                        {conversation.intent || "-"}
                      </Typography>
                    </Tooltip>
                  </TableCell>

                  <TableCell>
                    {conversation.outcome ? (
                      <Chip
                        label={conversation.outcome}
                        color={getOutcomeColor(conversation.outcome)}
                        size="small"
                      />
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell>
                    <Tooltip title={conversation.sentiment || "No sentiment"}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                      >
                        {getSentimentIcon(conversation.sentiment)}
                        <Typography variant="caption">
                          {conversation.sentiment || "-"}
                        </Typography>
                      </Box>
                    </Tooltip>
                  </TableCell>

                  <TableCell>
                    {conversation.topics_discussed &&
                    conversation.topics_discussed.length > 0 ? (
                      <Tooltip title={conversation.topics_discussed.join(", ")}>
                        <Chip
                          label={`${conversation.topics_discussed.length} topics`}
                          size="small"
                          variant="outlined"
                        />
                      </Tooltip>
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell>
                    {conversation.customer_satisfaction ? (
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                      >
                        <Rating
                          value={conversation.customer_satisfaction}
                          readOnly
                          size="small"
                          max={5}
                        />
                        <Typography variant="caption">
                          ({conversation.customer_satisfaction}/5)
                        </Typography>
                      </Box>
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell>
                    {conversation.escalated_to_manager ? (
                      <Tooltip
                        title={
                          conversation.action_required || "Escalated to manager"
                        }
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        >
                          <WarningIcon
                            sx={{ color: "warning.main", fontSize: 20 }}
                          />
                          <Typography variant="caption" color="warning.main">
                            Yes
                          </Typography>
                        </Box>
                      </Tooltip>
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell>
                    {conversation.resolution_status ? (
                      <Chip
                        label={conversation.resolution_status}
                        size="small"
                        variant="outlined"
                      />
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell>
                    {conversation.call_cost ? (
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                      >
                        <AttachMoneyIcon
                          sx={{ fontSize: 16, color: "text.secondary" }}
                        />
                        <Typography variant="body2">
                          {formatPrice(conversation.call_cost)}
                        </Typography>
                      </Box>
                    ) : (
                      "-"
                    )}
                  </TableCell>

                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() =>
                        navigate(`/conversations/${conversation.id}`)
                      }
                      title="View conversation details"
                    >
                      <VisibilityIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {filteredConversations.length === 0 && (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <Typography color="text.secondary">
              {search
                ? "No conversations match your search"
                : "No conversations found"}
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default ConversationListPage;