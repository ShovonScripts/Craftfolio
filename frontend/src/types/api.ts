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

export interface UpdatePasswordPayload {
  current_password: string;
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
  avatar?: MediaAsset | null;
  showreel_media?: MediaAsset | null;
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
  include_starter_pack?: boolean;
}

export interface StarterPreset {
  key: string;
  name: string;
  description: string;
  niche: string;
  counts: {
    projects: number;
    services: number;
    testimonials: number;
    skills: number;
    clients: number;
  };
}

export interface ApplyPresetResult {
  applied_preset: string;
  counts: Record<string, number>;
  portfolio: Portfolio;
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
  avatar_media_ulid?: string | null;
  showreel_media_ulid?: string | null;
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

export interface Category {
  id: number;
  name: string;
  slug: string;
  position: number;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface ProjectMediaItem {
  id: number;
  position: number;
  caption: string | null;
  media?: MediaAsset;
}

export interface BeforeAfterPair {
  id: number;
  label_before: string;
  label_after: string;
  position: number;
  before_media?: MediaAsset;
  after_media?: MediaAsset;
}

export interface Project {
  ulid: string;
  type: 'video' | 'gallery' | 'case_study';
  title: string;
  slug: string;
  summary: string | null;
  description: string | null;
  client_name: string | null;
  role: string | null;
  year: number | null;
  tools: string[];
  video_provider: 'youtube' | 'vimeo' | 'upload' | null;
  video_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  position: number;
  views_count: number;
  category?: Category | null;
  cover?: MediaAsset | null;
  preview?: MediaAsset | null;
  tags?: Tag[];
  media_items?: ProjectMediaItem[];
  before_after_pairs?: BeforeAfterPair[];
  created_at: string | null;
  updated_at: string | null;
}

export interface CreateProjectPayload {
  type: 'video' | 'gallery' | 'case_study';
  title: string;
  slug?: string;
  category_id?: number | null;
  summary?: string | null;
  description?: string | null;
  client_name?: string | null;
  role?: string | null;
  year?: number | null;
  tools?: string[];
  video_provider?: 'youtube' | 'vimeo' | 'upload' | null;
  video_url?: string | null;
  cover_media_ulid?: string | null;
  preview_media_ulid?: string | null;
  tag_ids?: number[];
  is_featured?: boolean;
  is_published?: boolean;
}

export type UpdateProjectPayload = Partial<CreateProjectPayload>;

export interface ServiceItem {
  id: number;
  title: string;
  description: string | null;
  price_from: number | null;
  currency: string;
  unit: string | null;
  icon: string | null;
  position: number;
  is_visible: boolean;
}

export interface TestimonialItem {
  id: number;
  author_name: string;
  author_role: string | null;
  author_company: string | null;
  quote: string;
  rating: number | null;
  position: number;
  is_visible: boolean;
  avatar?: MediaAsset | null;
}

export interface ClientItem {
  id: number;
  name: string;
  url: string | null;
  position: number;
  logo?: MediaAsset | null;
}

export interface SkillItem {
  id: number;
  name: string;
  level: number | null;
  group: string | null;
  position: number;
}

export interface SocialLinkItem {
  id: number;
  platform: string;
  url: string;
  position: number;
}

export interface PublicPortfolio {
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
  published_at: string | null;
  niche?: Niche;
  theme?: Theme;
  avatar?: MediaAsset | null;
  showreel_media?: MediaAsset | null;
  sections: SectionItem[];
  categories: Category[];
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  clients: ClientItem[];
  skills: SkillItem[];
  social_links: SocialLinkItem[];
}

export interface SitemapData {
  is_published: boolean;
  updated_at: string | null;
  projects: Array<{
    slug: string;
    updated_at: string | null;
  }>;
}

export interface AnalyticsSummary {
  range: '7d' | '30d' | '90d';
  totals: {
    page_views: number;
    project_views: number;
    contact_submits: number;
    showreel_plays: number;
    link_clicks: number;
    unique_visitors: number;
  };
  unread_messages: number;
}

export interface TopProjectStat {
  ulid: string;
  title: string;
  slug: string;
  views: number;
}

export interface ContactMessageItem {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string | null;
}

export interface InstallerRequirements {
  php_version: string;
  php_required: string;
  php_ok: boolean;
  extensions: Array<{ name: string; loaded: boolean }>;
  permissions: Array<{ path: string; writable: boolean }>;
  all_passed: boolean;
}

export interface InstallerStatus {
  installed: boolean;
  requirements: InstallerRequirements | null;
  niches: Array<{ key: string; label: string; icon: string | null }>;
  themes: Array<{ key: string; name: string; config: Record<string, unknown> }>;
}

export interface InstallerDbPayload {
  host: string;
  port: number;
  database: string;
  username: string;
  password?: string;
  collation?: string;
}

export interface InstallerRunPayload {
  name: string;
  email: string;
  password: string;
  niche: string;
  theme: string;
  headline?: string;
  publish?: boolean;
  include_starter_pack?: boolean;
  app_url?: string;
  frontend_url?: string;
  revalidate_secret?: string;
  db?: InstallerDbPayload;
  mail?: {
    host?: string;
    port?: number;
    username?: string;
    password?: string;
    encryption?: 'tls' | 'ssl' | 'smtps' | 'null';
    from_address?: string;
  };
}

export interface InstallerRunResult {
  installed: boolean;
  portfolio: Portfolio;
  warnings: string[];
  frontend_env: string;
  cron_commands: string[];
}
