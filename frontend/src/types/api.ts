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

export interface Niche {
  key: string;
  label: string;
  icon: string | null;
  default_sections: string[];
  project_types: string[];
}

export interface ThemeConfig {
  bg: string;
  bg_elevated: string;
  fg: string;
  fg_muted: string;
  border: string;
  accent: string;
  accent_fg: string;
  accent_secondary?: string;
  font_display: string;
  font_body: string;
  motion_level: 'full' | 'reduced';
}

export interface Theme {
  key: string;
  name: string;
  config: ThemeConfig;
  is_active: boolean;
}

export interface SectionItem {
  type: string;
  position: number;
  is_visible: boolean;
  content: Record<string, unknown>;
}

export interface Portfolio {
  ulid: string;
  display_name: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  email_public: string | null;
  phone_public: string | null;
  availability: 'available' | 'busy' | 'closed';
  showreel_url: string | null;
  settings: Record<string, unknown>;
  seo: Record<string, unknown>;
  is_published: boolean;
  published_at: string | null;
  niche?: Niche;
  theme?: Theme;
  sections?: SectionItem[];
}

export interface SetupPortfolioPayload {
  niche: string;
  theme: string;
  display_name: string;
  headline?: string;
  bio?: string;
  location?: string;
  email_public?: string;
}

export interface UpdatePortfolioPayload {
  niche?: string;
  theme?: string;
  display_name?: string;
  headline?: string | null;
  bio?: string | null;
  location?: string | null;
  email_public?: string | null;
  phone_public?: string | null;
  availability?: 'available' | 'busy' | 'closed';
  showreel_url?: string | null;
  settings?: Record<string, unknown>;
  seo?: Record<string, unknown>;
}

export interface MediaAsset {
  ulid: string;
  kind: 'image' | 'video' | 'file';
  status: 'pending' | 'processing' | 'ready' | 'failed';
  alt_text: string | null;
  width: number | null;
  height: number | null;
  duration_sec: number | null;
  blurhash: string | null;
  original_name: string;
  mime: string;
  size_bytes: number;
  urls: {
    original: string;
    thumb?: string;
    md?: string;
    lg?: string;
  };
}

export interface MediaUploadSign {
  mode: 'local' | 's3';
  method: 'POST' | 'PUT';
  upload_url: string;
  disk: string;
}

export interface OEmbedResult {
  provider: 'youtube' | 'vimeo';
  thumbnail_url: string | null;
  title: string | null;
  embed_url: string;
}
