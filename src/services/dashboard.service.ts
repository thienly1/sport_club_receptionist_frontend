import api from "./api";
import { DashboardStats, SuperAdminStats} from "../types";

export const dashboardService = {
  /**
   * Get dashboard stats for a specific club (club_admin, club_staff)
   */
  getClubStats: async (clubId: string): Promise<DashboardStats> => {
    const response = await api.get<DashboardStats>(
      `/dashboard/club/${clubId}/stats`
    );
    return response.data;
  },

  /**
   * Get system-wide stats (super_admin only)
   */
  getSuperAdminStats: async (): Promise<SuperAdminStats> => {
    const response = await api.get<SuperAdminStats>(
      "/dashboard/super-admin/stats"
    );
    return response.data;
  },

  /**
   * Get stats for a specific club (super_admin viewing specific club)
   */
  getClubStatsForSuperAdmin: async (
    clubId: string
  ): Promise<DashboardStats> => {
    const response = await api.get<DashboardStats>(
      `/dashboard/club/${clubId}/stats`
    );
    return response.data;
  },
};
