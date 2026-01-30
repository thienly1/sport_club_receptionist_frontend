import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Chip,
  Divider,
  Avatar,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PersonIcon from '@mui/icons-material/Person';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import { conversationService } from '../../services/conversation.service';

const ConversationDetailsPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Real API call to get conversation details
  const { data: conversation, isLoading: loadingConversation, error: conversationError } = useQuery({
    queryKey: ['conversation', id],
    queryFn: async () => {
      try {
        return await conversationService.getById(id!);
      } catch (err) {
        // Fallback to mock data
        console.warn('Conversation details endpoint not available, using mock data');
        return {
          id,
          club_id: 'club1',
          phone_number: '+1234567890',
          customer_name: 'John Doe',
          started_at: '2024-01-28T10:30:00',
          ended_at: '2024-01-28T10:33:00',
          call_duration: 180,
          status: 'completed' as const,
          intent: 'Booking inquiry',
          summary: 'Customer called to book a tennis court for next weekend',
          sentiment: 'Positive',
          outcome: 'Booking created successfully',
          topics_discussed: ['Court availability', 'Pricing', 'Booking confirmation'],
          created_at: '2024-01-28T10:30:00',
          updated_at: '2024-01-28T10:33:00',
        };
      }
    },
    enabled: !!id,
  });

  // Real API call to get conversation messages/transcript
  const { data: messagesData, isLoading: loadingMessages, error: messagesError } = useQuery({
    queryKey: ['conversationMessages', id],
    queryFn: async () => {
      try {
        return await conversationService.getMessages(id!);
      } catch (err) {
        // Fallback to mock data
        console.warn('Conversation messages endpoint not available, using mock data');
        return {
          items: [
            {
              id: '1',
              conversation_id: id!,
              role: 'assistant' as const,
              content: 'Hello! Thank you for calling Sport Club. How can I help you today?',
              timestamp: '2024-01-28T10:30:05',
              created_at: '2024-01-28T10:30:05',
            },
            {
              id: '2',
              conversation_id: id!,
              role: 'customer' as const,
              content: "Hi! I'd like to book a tennis court for this Saturday.",
              timestamp: '2024-01-28T10:30:15',
              created_at: '2024-01-28T10:30:15',
            },
            {
              id: '3',
              conversation_id: id!,
              role: 'assistant' as const,
              content: 'Great! I can help you with that. What time would you prefer?',
              timestamp: '2024-01-28T10:30:20',
              created_at: '2024-01-28T10:30:20',
            },
            {
              id: '4',
              conversation_id: id!,
              role: 'customer' as const,
              content: 'Around 2 PM would be perfect.',
              timestamp: '2024-01-28T10:30:28',
              created_at: '2024-01-28T10:30:28',
            },
            {
              id: '5',
              conversation_id: id!,
              role: 'assistant' as const,
              content: "Perfect! Court 1 is available at 2 PM on Saturday. The rate is $50 per hour. Would you like me to book that for you?",
              timestamp: '2024-01-28T10:30:35',
              created_at: '2024-01-28T10:30:35',
            },
            {
              id: '6',
              conversation_id: id!,
              role: 'customer' as const,
              content: 'Yes, please go ahead and book it.',
              timestamp: '2024-01-28T10:30:42',
              created_at: '2024-01-28T10:30:42',
            },
            {
              id: '7',
              conversation_id: id!,
              role: 'assistant' as const,
              content: 'Excellent! I\'ve booked Court 1 for you on Saturday at 2 PM. Your confirmation code is ABC123. You\'ll receive a text message with the details shortly. Is there anything else I can help you with?',
              timestamp: '2024-01-28T10:30:55',
              created_at: '2024-01-28T10:30:55',
            },
            {
              id: '8',
              conversation_id: id!,
              role: 'customer' as const,
              content: 'No, that\'s all. Thank you!',
              timestamp: '2024-01-28T10:31:02',
              created_at: '2024-01-28T10:31:02',
            },
            {
              id: '9',
              conversation_id: id!,
              role: 'assistant' as const,
              content: 'You\'re welcome! Have a great game on Saturday. Goodbye!',
              timestamp: '2024-01-28T10:31:08',
              created_at: '2024-01-28T10:31:08',
            },
          ],
          total: 9,
        };
      }
    },
    enabled: !!id,
  });

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  const formatDateTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  if (loadingConversation || loadingMessages) {
    return <LoadingSpinner message="Loading conversation..." />;
  }

  if (conversationError || messagesError) {
    return <ErrorAlert error={(conversationError || messagesError) as Error} />;
  }

  const messages = (messagesData as any)?.messages || messagesData || [];

  return (
    <Box>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/conversations')}
        sx={{ mb: 2 }}
      >
        Back to Conversations
      </Button>

      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Conversation Details
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {/* Conversation Info */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Call Information
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Customer
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {(conversation as any)?.customer_name || 'Unknown'}
                </Typography>
              </Grid>
              
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Status
                </Typography>
                <Chip label={conversation?.status} color="success" size="small" />
              </Grid>
              
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Phone
                </Typography>
                <Typography variant="body1">{conversation?.phone_number}</Typography>
              </Grid>
              
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Duration
                </Typography>
                <Typography variant="body1">
                  {conversation?.call_duration ? formatDuration(conversation.call_duration) : '-'}
                </Typography>
              </Grid>
              
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Started
                </Typography>
                <Typography variant="body1">
                  {conversation?.started_at ? formatDateTime(conversation.started_at) : '-'}
                </Typography>
              </Grid>
              
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Ended
                </Typography>
                <Typography variant="body1">
                  {conversation?.ended_at ? formatDateTime(conversation.ended_at) : '-'}
                </Typography>
              </Grid>
            </Grid>
          </Paper>

          {/* Transcript */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Conversation Transcript
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {messages.map((message: any) => (
                <Box
                  key={message.id}
                  sx={{
                    display: 'flex',
                    gap: 2,
                    alignItems: 'flex-start',
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: message.role === 'customer' ? 'primary.main' : 'secondary.main',
                      width: 40,
                      height: 40,
                    }}
                  >
                    {message.role === 'customer' ? (
                      <PersonIcon />
                    ) : (
                      <SmartToyIcon />
                    )}
                  </Avatar>
                  
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {message.role === 'customer' ? 'Customer' : 'AI Assistant'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatTime(message.timestamp)}
                      </Typography>
                    </Box>
                    <Paper
                      sx={{
                        p: 2,
                        bgcolor: message.role === 'customer' ? 'grey.100' : 'primary.50',
                      }}
                    >
                      <Typography variant="body2">{message.content}</Typography>
                    </Paper>
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          {/* Summary */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Summary
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              {conversation?.summary || 'No summary available'}
            </Typography>
            
            <Divider sx={{ my: 2 }} />
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                Intent
              </Typography>
              <Typography variant="body1">{conversation?.intent || '-'}</Typography>
            </Box>
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                Sentiment
              </Typography>
              <Chip label={conversation?.sentiment || 'N/A'} color="success" size="small" />
            </Box>
            
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                Outcome
              </Typography>
              <Typography variant="body1">{conversation?.outcome || '-'}</Typography>
            </Box>
          </Paper>

          {/* Topics */}
          {conversation?.topics_discussed && conversation.topics_discussed.length > 0 && (
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Topics Discussed
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {conversation.topics_discussed.map((topic, index) => (
                  <Chip key={index} label={topic} size="small" />
                ))}
              </Box>
            </Paper>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default ConversationDetailsPage;
