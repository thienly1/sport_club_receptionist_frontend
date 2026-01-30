import api from "./api";
import {
  User,
  CreateUserRequest,
  UpdateUserRequest,
  UserListResponse,
} from "../types";

export const userService = {
  /**
   * Get all users (super_admin only)
   */
  getAllUsers: async (): Promise<User[]> => {
    const response = await api.get<User[]>("/auth/users"); // Changed from /users to /auth/users
    return response.data;
  },

  /**
   * Get users with pagination
   */
  getUsers: async (
    page: number = 1,
    limit: number = 50
  ): Promise<UserListResponse> => {
    const response = await api.get<UserListResponse>(
      `/auth/users?skip=${(page - 1) * limit}&limit=${limit}`
    );
    return response.data;
  },

  /**
   * Get user by ID
   */
  getUserById: async (userId: string): Promise<User> => {
    const response = await api.get<User>(`/auth/users/${userId}`); // Changed from /users to /auth/users
    return response.data;
  },

  /**
   * Create new user
   */
  createUser: async (userData: CreateUserRequest): Promise<User> => {
    const response = await api.post<User>("/auth/register", userData); // Use register endpoint
    return response.data;
  },

  /**
   * Update user
   */
  updateUser: async (
    userId: string,
    userData: UpdateUserRequest
  ): Promise<User> => {
    const response = await api.put<User>(`/auth/users/${userId}`, userData); // Changed from /users to /auth/users
    return response.data;
  },

  /**
   * Delete user
   */
  deleteUser: async (userId: string): Promise<void> => {
    await api.delete(`/auth/users/${userId}`); // Changed from /users to /auth/users
  },

  /**
   * Get users by club
   */
  getUsersByClub: async (clubId: string): Promise<User[]> => {
    const response = await api.get<User[]>(`/auth/users/club/${clubId}`);
    return response.data;
  },
};
