/**
 * Auth Service - Adapted to Backend Routes
 * Matches: backend/app/routes/auth.py
 */
import api from "./api";
import {
  User,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  PasswordChange,
  UserUpdate,
  MessageResponse,
} from "../types";

export const authService = {
  /**
   * Register a new user
   * POST /auth/register
   */
  async register(data: RegisterRequest): Promise<User> {
    const response = await api.post<User>("/auth/register", data);
    return response.data;
  },

  /**
   * Login with email and password
   * POST /auth/login
   * Returns access token, refresh token, and user info
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>("/auth/login", credentials);
    const { access_token, refresh_token } = response.data;

    // Store tokens
    localStorage.setItem("access_token", access_token);
    localStorage.setItem("refresh_token", refresh_token);

    return response.data;
  },

  /**
   * Refresh access token using refresh token
   * POST /auth/refresh
   */
  async refreshToken(refreshToken: string): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>("/auth/refresh", {
      refresh_token: refreshToken,
    });

    const { access_token, refresh_token } = response.data;

    // Update stored tokens
    localStorage.setItem("access_token", access_token);
    localStorage.setItem("refresh_token", refresh_token);

    return response.data;
  },

  /**
   * Get current user information
   * GET /auth/me
   */
  async getCurrentUser(): Promise<User> {
    const response = await api.get<User>("/auth/me");
    return response.data;
  },

  /**
   * Update current user information
   * PUT /auth/me
   */
  async updateCurrentUser(data: UserUpdate): Promise<User> {
    const response = await api.put<User>("/auth/me", data);
    return response.data;
  },

  /**
   * Change current user's password
   * POST /auth/change-password
   */
  async changePassword(data: PasswordChange): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>(
      "/auth/change-password",
      data
    );
    return response.data;
  },

  /**
   * Logout current user (client should delete tokens)
   * POST /auth/logout
   */
  async logout(): Promise<MessageResponse> {
    const response = await api.post<MessageResponse>("/auth/logout");

    // Clear tokens
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");

    return response.data;
  },

  /**
   * Get stored access token
   */
  getAccessToken(): string | null {
    return localStorage.getItem("access_token");
  },

  /**
   * Get stored refresh token
   */
  getRefreshToken(): string | null {
    return localStorage.getItem("refresh_token");
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  },

  /**
   * Clear all stored auth data
   */
  clearAuth(): void {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  },
};

// ============================================================================
// ADMIN USER MANAGEMENT (Super Admin only)
// ============================================================================

export const userManagementService = {
  /**
   * List all users (Super Admin only)
   * GET /auth/users
   */
  async listUsers(skip: number = 0, limit: number = 100): Promise<User[]> {
    const response = await api.get<User[]>("/auth/users", {
      params: { skip, limit },
    });
    return response.data;
  },

  /**
   * Get user by ID (Super Admin only)
   * GET /auth/users/{user_id}
   */
  async getUser(userId: string): Promise<User> {
    const response = await api.get<User>(`/auth/users/${userId}`);
    return response.data;
  },

  /**
   * Update any user (Super Admin only)
   * PUT /auth/users/{user_id}
   */
  async updateUser(userId: string, data: UserUpdate): Promise<User> {
    const response = await api.put<User>(`/auth/users/${userId}`, data);
    return response.data;
  },

  /**
   * Delete user (Super Admin only)
   * DELETE /auth/users/{user_id}
   */
  async deleteUser(userId: string): Promise<MessageResponse> {
    const response = await api.delete<MessageResponse>(`/auth/users/${userId}`);
    return response.data;
  },
};
