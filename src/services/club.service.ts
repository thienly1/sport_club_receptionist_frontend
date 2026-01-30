/**
 * Club Service - Adapted to Backend Routes
 * Matches: backend/app/routes/club.py
 */
import api from "./api";
import {
  Club,
  ClubCreate,
  ClubUpdate,
  ClubListResponse,
  PaginationParams,
} from "../types";

export const clubService = {
  /**
   * Create a new sport club
   * POST /clubs/
   * This will also create a VAPI assistant for the club
   */
  async create(data: ClubCreate): Promise<Club> {
    const response = await api.post<Club>("/clubs/", data);
    return response.data;
  },

  /**
   * List all clubs with pagination
   * GET /clubs/
   */
  async getAll(
    params: PaginationParams & { active_only?: boolean } = {}
  ): Promise<ClubListResponse> {
    const { skip = 0, limit = 50, active_only = true } = params;

    const response = await api.get<ClubListResponse>("/clubs/", {
      params: {
        skip,
        limit,
        active_only,
      },
    });
    return response.data;
  },

  /**
   * Get a specific club by ID
   * GET /clubs/{club_id}
   */
  async getById(id: string): Promise<Club> {
    const response = await api.get<Club>(`/clubs/${id}`);
    return response.data;
  },

  /**
   * Get a specific club by slug
   * GET /clubs/slug/{slug}
   */
  async getBySlug(slug: string): Promise<Club> {
    const response = await api.get<Club>(`/clubs/slug/${slug}`);
    return response.data;
  },

  /**
   * Update a club's information
   * PATCH /clubs/{club_id}
   */
  async update(id: string, data: ClubUpdate): Promise<Club> {
    const response = await api.patch<Club>(`/clubs/${id}`, data);
    return response.data;
  },

  /**
   * Delete a club (soft delete by setting is_active=False)
   * DELETE /clubs/{club_id}
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/clubs/${id}`);
  },

  /**
   * Manually sync club information to VAPI assistant
   * POST /clubs/{club_id}/sync-assistant
   */
  async syncAssistant(
    id: string
  ): Promise<{ message: string; assistant_id: string }> {
    const response = await api.post<{ message: string; assistant_id: string }>(
      `/clubs/${id}/sync-assistant`
    );
    return response.data;
  },
};
