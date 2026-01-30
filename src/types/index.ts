// ============================================================================
// COMPLETE TYPES FILE - Matches Database Schema + Has PaginatedResponse
// ============================================================================

// ============================================================================
// USER & AUTH TYPES
// ============================================================================

export enum UserRole {
  SUPER_ADMIN = "super_admin",
  CLUB_ADMIN = "club_admin",
  CLUB_STAFF = "club_staff",
  VIEWER = "viewer",
}

export interface User {
  id: string;
  club_id: string | null;
  email: string;
  username: string;
  full_name: string;
  phone: string | null;
  role: UserRole | string;
  is_active: boolean;
  is_verified: boolean;
  last_login: string | null;
  last_password_change: string;
  failed_login_attempts: number;
  locked_until: string | null;
  created_at: string;
  updated_at: string;
  club_name: string; 
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  full_name: string;
  phone?: string;
  club_id?: string;
  role?: string;
}

// ============================================================================
// CLUB TYPES
// ============================================================================

export interface Club {
  id: string;
  name: string;
  slug: string;
  email: string;
  phone: string;
  address: string | null;
  city: string | null;
  postal_code: string | null;
  country: string;
  description: string | null;
  website: string | null;
  matchi_club_id: string | null;
  matchi_booking_url: string | null;
  membership_types: any[];
  pricing_info: Record<string, any>;
  facilities: any[];
  opening_hours: Record<string, any>;
  policies: string | null;
  ai_assistant_id: string | null;
  custom_greeting: string | null;
  knowledge_base: Record<string, any>;
  vapi_phone_number: string | null;
  is_active: boolean;
  subscription_tier: string;
  manager_name: string | null;
  manager_phone: string | null;
  manager_email: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClubCreate {
  name: string;
  slug: string;
  email: string;
  phone: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
  description?: string;
  website?: string;
  matchi_club_id?: string;
  matchi_booking_url?: string;
  membership_types?: any[];
  pricing_info?: Record<string, any>;
  facilities?: any[];
  opening_hours?: Record<string, any>;
  policies?: string;
  custom_greeting?: string;
  knowledge_base?: Record<string, any>;
  manager_name?: string;
  manager_phone?: string;
  manager_email?: string;
}

export interface ClubUpdate {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
  description?: string;
  website?: string;
  matchi_booking_url?: string;
  membership_types?: any[];
  pricing_info?: Record<string, any>;
  facilities?: any[];
  opening_hours?: Record<string, any>;
  policies?: string;
  custom_greeting?: string;
  knowledge_base?: Record<string, any>;
  is_active?: boolean;
  manager_name?: string;
  manager_phone?: string;
  manager_email?: string;
}


// ============================================================================
// USER MANAGEMENT TYPES 
// ============================================================================

// In your types/index.ts, make sure you have these:

export interface UserResponse {
  id: string;
  club_id: string | null;
  email: string;
  username: string;
  full_name: string;
  phone: string | null;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  last_login: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateUserRequest {
  email: string;
  username: string;
  password: string;
  full_name: string;
  phone?: string;
  club_id?: string;
  role?: string;
}

export interface UpdateUserRequest {
  email?: string;
  username?: string;
  full_name?: string;
  phone?: string;
  role?: string;
  club_id?: string;
  is_active?: boolean;
}


// ============================================================================
// CUSTOMER TYPES
// ============================================================================

export enum CustomerStatus {
  LEAD = "lead",
  INTERESTED = "interested",
  TRIAL = "trial",
  MEMBER = "member",
  INACTIVE = "inactive",
}

export interface Customer {
  id: string;
  club_id: string;
  name: string;
  phone: string;
  email: string | null;
  source: string | null;
  status: CustomerStatus | string;
  interested_in: string | null;
  membership_type_interest: string | null;
  preferred_contact_method: string | null;
  notes: string | null;
  requires_follow_up: boolean;
  follow_up_date: string | null;
  is_high_priority: boolean;
  converted_to_member: boolean;
  conversion_date: string | null;
  consent_marketing: boolean;
  first_contact_date: string;
  last_contact_date: string;
  created_at: string;
  updated_at: string;
}

export interface CustomerCreate {
  club_id: string;
  name: string;
  phone: string;
  email?: string;
  source?: string;
  status?: CustomerStatus | string;
  interested_in?: string;
  membership_type_interest?: string;
  preferred_contact_method?: string;
  notes?: string;
  requires_follow_up?: boolean;
  follow_up_date?: string;
  is_high_priority?: boolean;
  consent_marketing?: boolean;
}

export interface CustomerUpdate {
  name?: string;
  phone?: string;
  email?: string;
  status?: CustomerStatus | string;
  interested_in?: string;
  membership_type_interest?: string;
  preferred_contact_method?: string;
  notes?: string;
  requires_follow_up?: boolean;
  follow_up_date?: string;
  is_high_priority?: boolean;
  converted_to_member?: boolean;
  conversion_date?: string;
  consent_marketing?: boolean;
}

// ============================================================================
// CONVERSATION TYPES
// ============================================================================

export enum ConversationStatus {
  ACTIVE = "active",
  COMPLETED = "completed",
  ESCALATED = "escalated",
  ABANDONED = "abandoned",
}

export interface Conversation {
  id: string;
  club_id: string;
  customer_id: string;
  vapi_call_id: string | null;
  vapi_assistant_id: string | null;
  phone_number: string | null;
  call_duration: number | null;
  call_cost: number | null;
  status: ConversationStatus | string;
  intent: string | null;
  summary: string | null;
  sentiment: string | null;
  topics_discussed: any[];
  questions_asked: any[];
  outcome: string | null;
  action_required: string | null;
  escalated_to_manager: boolean;
  customer_satisfaction: number | null;
  resolution_status: string | null;
  started_at: string;
  ended_at: string | null;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// MESSAGE TYPES
// ============================================================================

export enum MessageRole {
  CUSTOMER = "customer",
  ASSISTANT = "assistant",
  SYSTEM = "system",
}

export interface Message {
  id: string;
  conversation_id: string;
  role: MessageRole | string;
  content: string;
  timestamp: string;
  duration: number | null;
  vapi_message_id: string | null;
  function_call: Record<string, any> | null;
  created_at?: string;
}

// ============================================================================
// BOOKING TYPES
// ============================================================================

export enum BookingType {
  COURT = "court",
  COACHING = "coaching",
  TRIAL = "trial",
  EVENT = "event",
  OTHER = "other",
}

export enum BookingStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
  NO_SHOW = "no_show",
}

export interface Booking {
  id: string;
  club_id: string;
  customer_id: string;
  conversation_id: string | null;
  booking_type: BookingType | string;
  status: BookingStatus | string;
  resource_name: string | null;
  description: string | null;
  booking_date: string;
  start_time: string;
  end_time: string;
  duration_minutes: number | null;
  price: number | null;
  currency: string;
  payment_status: string | null;
  contact_name: string;
  contact_phone: string;
  contact_email: string | null;
  notes: string | null;
  special_requests: string | null;
  matchi_booking_id: string | null;
  synced_to_matchi: string | null;
  confirmation_code: string | null;
  confirmation_sent_at: string | null;
  cancellation_reason: string | null;
  cancelled_at: string | null;
  cancelled_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface BookingCreate {
  club_id: string;
  customer_id: string;
  booking_type: BookingType | string;
  resource_name?: string;
  description?: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  duration_minutes?: number;
  price?: number;
  currency?: string;
  contact_name: string;
  contact_phone: string;
  contact_email?: string;
  notes?: string;
  special_requests?: string;
}

export interface BookingUpdate {
  booking_type?: BookingType | string;
  status?: BookingStatus | string;
  resource_name?: string;
  description?: string;
  booking_date?: string;
  start_time?: string;
  end_time?: string;
  price?: number;
  contact_name?: string;
  contact_phone?: string;
  contact_email?: string;
  notes?: string;
  special_requests?: string;
}

// ============================================================================
// NOTIFICATION TYPES
// ============================================================================

export enum NotificationType {
  ESCALATION = "escalation",
  BOOKING_CONFIRMATION = "booking_confirmation",
  BOOKING_REMINDER = "booking_reminder",
  BOOKING_CANCELLATION = "booking_cancellation",
  LEAD_ALERT = "lead_alert",
  FOLLOW_UP_REMINDER = "follow_up_reminder",
  SYSTEM_ALERT = "system_alert",
}

export enum NotificationChannel {
  SMS = "sms",
  EMAIL = "email",
  WEBHOOK = "webhook",
  PUSH = "push",
}

export enum NotificationStatus {
  PENDING = "pending",
  SENT = "sent",
  DELIVERED = "delivered",
  FAILED = "failed",
  BOUNCED = "bounced",
}

export interface Notification {
  id: string;
  club_id: string;
  customer_id: string | null;
  conversation_id: string | null;
  booking_id: string | null;
  notification_type: NotificationType | string;
  channel: NotificationChannel | string;
  status: NotificationStatus | string;
  recipient_name: string | null;
  recipient_phone: string | null;
  recipient_email: string | null;
  subject: string | null;
  message: string;
  template_used: string | null;
  context_data: Record<string, any>;
  provider: string | null;
  provider_message_id: string | null;
  provider_status: string | null;
  provider_response: Record<string, any> | null;
  sent_at: string | null;
  delivered_at: string | null;
  failed_at: string | null;
  error_message: string | null;
  retry_count: number;
  max_retries: number;
  next_retry_at: string | null;
  cost: number | null;
  currency: string;
  priority: string;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// DASHBOARD TYPES
// ============================================================================

export interface DashboardStats {
  total_customers: number;
  new_customers_this_month: number;
  total_bookings: number;
  bookings_today: number;
  bookings_this_month: number;
  revenue_this_month: number;
  revenue_today: number;
  active_conversations: number;
  pending_follow_ups: number;
  unread_notifications: number;
}

export interface SuperAdminStats {
  total_clubs: number;
  active_clubs: number;
  total_users: number;
  total_customers: number;
  total_bookings_this_month: number;
  total_revenue_this_month: number;
}

export interface ChartData {
  date: string;
  calls: number;
  leads: number;
  bookings: number;
}

// ============================================================================
// API RESPONSE TYPES - INCLUDING PaginatedResponse!
// ============================================================================

export interface ApiResponse<T> {
  data: T;
  message?: string;
}


export interface UserListResponse {
  users: User[];
  total: number;
  page: number;
  page_size: number;
}


export interface ClubListResponse {
  clubs: Club[];
  total: number;
  page: number;
  page_size: number;
}

export interface CustomerListResponse {
  customers: Customer[];
  total: number;
  page: number;
  page_size: number;
};

export interface BookingListResponse {
  bookings: Booking[];
  total: number;
  page: number;
  page_size: number;
}

export interface ConversationListResponse {
  conversations: Conversation[];
  total: number;
  page: number;
  page_size: number;
}


export interface ConversationMessagesResponse {
  conversation_id: string;
  messages: Message[];
  total: number;
}

export interface NotificationListResponse {
  notifications: Notification[];
  total: number;
  page: number;
  page_size: number;
}

// ============================================================================
// PAGINATION & FILTERS
// ============================================================================

export interface PaginationParams {
  skip?: number;
  limit?: number;
}

export interface CustomerFilters extends PaginationParams {
  club_id?: string;
  status?: CustomerStatus | string;
  requires_follow_up?: boolean;
  search?: string;
}

export interface BookingFilters extends PaginationParams {
  club_id?: string;
  customer_id?: string;
  status?: BookingStatus | string;
  from_date?: string;
  to_date?: string;
}

export interface ConversationFilters extends PaginationParams {
  club_id?: string;
  customer_id?: string;
}

// ============================================================================
// ERROR & UTILITY TYPES
// ============================================================================

export interface ApiError {
  detail: string;
  status?: number;
}

export interface MessageResponse {
  message: string;
}

export interface SuccessResponse {
  success: boolean;
  message?: string;
}

export interface TokenRefresh {
  refresh_token: string;
}

export interface PasswordChange {
  old_password: string;
  new_password: string;
}

export interface UserUpdate {
  email?: string;
  username?: string;
  full_name?: string;
  phone?: string;
}
