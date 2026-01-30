import api from "./api";
import { Customer, CustomerCreate, CustomerListResponse} from "../types";


export const customerService = {
  /**
   * Get all customers for a club
   */
  getAll: async (
    clubId: string,
    params?: {
      status?: string;
      search?: string;
      page?: number;
      size?: number;
    }
  ): Promise<CustomerListResponse> => {
    const response = await api.get<CustomerListResponse>(`/customers`, {
      params: { club_id: clubId, ...params },
    });
    return response.data;
  },

  /**
   * Get customer by ID
   */
  getById: async (id: string): Promise<Customer> => {
    const response = await api.get<Customer>(`/customers/${id}`);
    return response.data;
  },

  /**
   * Get customer by phone
   */
  getByPhone: async (
    clubId: string,
    phone: string
  ): Promise<Customer | null> => {
    try {
      const response = await api.get<Customer>(`/customers/phone/${phone}`, {
        params: { club_id: clubId },
      });
      return response.data;
    } catch (error) {
      return null;
    }
  },

  /**
   * Create new customer
   */
  create: async (data: CustomerCreate): Promise<Customer> => {
    const response = await api.post<Customer>("/customers", data);
    return response.data;
  },

  /**
   * Update customer
   */
  update: async (
    id: string,
    data: Partial<CustomerCreate>
  ): Promise<Customer> => {
    const response = await api.put<Customer>(`/customers/${id}`, data);
    return response.data;
  },

  /**
   * Delete customer
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`/customers/${id}`);
  },

  /**
   * Search customers
   */
  search: async (
    clubId: string,
    query: string,
    params?: { page?: number; size?: number }
  ): Promise<CustomerListResponse> => {
    const response = await api.get<CustomerListResponse>(`/customers`, {
      params: { club_id: clubId, search: query, ...params },
    });
    return response.data;
  },
};
