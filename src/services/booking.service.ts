import api from "./api";
import { Booking, BookingCreate, BookingListResponse } from "../types";


export const bookingService = {
  /**
   * Get all bookings for a club
   */
  getAll: async (
    clubId: string,
    params?: {
      status?: string;
      date_from?: string;
      date_to?: string;
      page?: number;
      size?: number;
    }
  ): Promise<BookingListResponse> => {
    const response = await api.get<BookingListResponse>("/bookings/", {
      params: { club_id: clubId, ...params },
    });
    return response.data;
  },

  /**
   * Get booking by ID
   */
  getById: async (id: string): Promise<Booking> => {
    const response = await api.get<Booking>(`/bookings/${id}`);
    return response.data;
  },

  /**
   * Create new booking
   */
  create: async (data: BookingCreate): Promise<Booking> => {
    const response = await api.post<Booking>("/bookings/", data);
    return response.data;
  },

  /**
   * Update booking
   */
  update: async (
    id: string,
    data: Partial<BookingCreate>
  ): Promise<Booking> => {
    const response = await api.put<Booking>(`/bookings/${id}`, data);
    return response.data;
  },

  /**
   * Delete booking
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`/bookings/${id}`);
  },

  /**
   * Cancel booking
   */
  cancel: async (id: string, reason?: string): Promise<Booking> => {
    const response = await api.post<Booking>(`/bookings/${id}/cancel`, {
      cancellation_reason: reason,
    });
    return response.data;
  },
};
