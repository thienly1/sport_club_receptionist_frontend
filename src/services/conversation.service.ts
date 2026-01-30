import api from "./api";
import {
  Conversation,
  ConversationListResponse,
  ConversationMessagesResponse,
} from "../types";

export const conversationService = {
  /**
   * Get all conversations for a club
   */
  getAll: async (
    clubId: string,
    params?: {
      customer_id?: string;
      status?: string;
      page?: number;
      size?: number;
    }
  ): Promise<ConversationListResponse> => {
    const response = await api.get<ConversationListResponse>(
      "/conversations/",
      {
        params: { club_id: clubId, ...params },
      }
    );
    return response.data;
  },

  /**
   * Get conversation by ID
   */
  getById: async (id: string): Promise<Conversation> => {
    const response = await api.get<Conversation>(`/conversations/${id}`);
    return response.data;
  },

  /**
   * Get messages for a conversation
   */
  getMessages: async (
    conversationId: string
  ): Promise<ConversationMessagesResponse> => {
    const response = await api.get<ConversationMessagesResponse>(
      `/conversations/${conversationId}/messages`
    );
    return response.data;
  },

  /**
   * Update conversation
   */
  update: async (
    id: string,
    data: Partial<Conversation>
  ): Promise<Conversation> => {
    const response = await api.put<Conversation>(`/conversations/${id}`, data);
    return response.data;
  },

  /**
   * Escalate conversation to manager
   */
  escalate: async (id: string, reason: string): Promise<Conversation> => {
    const response = await api.post<Conversation>(
      `/conversations/${id}/escalate`,
      {
        reason,
      }
    );
    return response.data;
  },
};
