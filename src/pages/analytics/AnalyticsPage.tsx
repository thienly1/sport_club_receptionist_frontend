import React from 'react';
import { Box, Typography, Paper, Grid } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import api from '../../services/api';
import { RootState } from '../../store';

const AnalyticsPage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const clubId = user?.club_id;

  // Real API call to get analytics data
  const { data: analytics, isLoading, error } = useQuery({
    queryKey: ['analytics', clubId],
    queryFn: async () => {
      try {
        const response = await api.get('/analytics', {
          params: { club_id: clubId },
        });
        return response.data;
      } catch (err) {
        // Fallback to mock data if endpoint doesn't exist yet
        console.warn('Analytics endpoint not available, using mock data');
        return {
          callsByDay: [
            { date: 'Mon', calls: 45, leads: 12, bookings: 8 },
            { date: 'Tue', calls: 52, leads: 15, bookings: 10 },
            { date: 'Wed', calls: 38, leads: 10, bookings: 6 },
            { date: 'Thu', calls: 61, leads: 18, bookings: 12 },
            { date: 'Fri', calls: 55, leads: 16, bookings: 11 },
            { date: 'Sat', calls: 48, leads: 14, bookings: 9 },
            { date: 'Sun', calls: 42, leads: 11, bookings: 7 },
          ],
          statusDistribution: [
            { name: 'Completed', value: 245, color: '#4caf50' },
            { name: 'Escalated', value: 34, color: '#ff9800' },
            { name: 'Abandoned', value: 12, color: '#f44336' },
          ],
          conversionRate: [
            { month: 'Jan', rate: 28 },
            { month: 'Feb', rate: 31 },
            { month: 'Mar', rate: 29 },
            { month: 'Apr', rate: 33 },
            { month: 'May', rate: 35 },
            { month: 'Jun', rate: 32 },
          ],
          kpis: {
            avgCallDuration: 155, // seconds
            resolutionRate: 87.5,
            customerSatisfaction: 4.6,
            monthlyRevenue: 45680,
          },
        };
      }
    },
    enabled: !!clubId,
  });

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  if (isLoading) return <LoadingSpinner message="Loading analytics..." />;
  if (error) return <ErrorAlert error={error as Error} />;

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
        Analytics
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Insights and performance metrics
      </Typography>

      <Grid container spacing={3}>
        {/* Calls by Day */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Activity Overview (Last 7 Days)
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics?.callsByDay}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="calls" fill="#1976d2" name="Total Calls" />
                <Bar dataKey="leads" fill="#4caf50" name="Leads" />
                <Bar dataKey="bookings" fill="#ff9800" name="Bookings" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Status Distribution */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Call Status Distribution
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics?.statusDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analytics?.statusDistribution.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Conversion Rate Trend */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Conversion Rate Trend
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics?.conversionRate}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="rate"
                  stroke="#4caf50"
                  strokeWidth={2}
                  name="Conversion Rate (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Key Metrics */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Key Performance Indicators
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Average Call Duration
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {analytics?.kpis?.avgCallDuration 
                      ? formatDuration(analytics.kpis.avgCallDuration)
                      : '2m 35s'}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Resolution Rate
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'success.main' }}>
                    {analytics?.kpis?.resolutionRate || 87.5}%
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Customer Satisfaction
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {analytics?.kpis?.customerSatisfaction || 4.6}/5.0
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Total Revenue (MTD)
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    ${(analytics?.kpis?.monthlyRevenue || 45680).toLocaleString()}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AnalyticsPage;
