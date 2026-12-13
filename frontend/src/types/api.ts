export interface ApiResponse<T> {
  data: T;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PaginationLinks {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
  links: PaginationLinks;
}

export interface ApiValidationErrors {
  message: string;
  errors?: Record<string, string[]>;
}

export interface HealthStatus {
  status: string;
  version: string;
}

export interface UserSummary {
  ulid: string;
  name: string;
  email: string;
  role: 'owner' | 'admin';
}

export interface PortfolioSummary {
  ulid: string;
  display_name: string;
  headline: string | null;
  is_published: boolean;
  niche: string | null;
  theme: string | null;
}

export interface MeData {
  user: UserSummary;
  portfolio: PortfolioSummary | null;
}

export interface LoginPayload {
  email: string;
  password: string;
  remember?: boolean;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}
