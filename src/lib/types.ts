export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  features: string[];
  image_url: string;
  affiliate_url: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  description: string;
  image_url: string;
  project_url: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface Review {
  id: string;
  name: string;
  role: string;
  rating: number;
  content: string;
  status: ReviewStatus;
  is_featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface SiteSetting {
  key: string;
  value: string;
}

export type SettingsMap = Record<string, string>;

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdItem {
  id: string;
  title: string;
  content: string;
  link_url: string;
  link_label: string;
  bg_color: string;
  price_old: string;
  price_new: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ActivityFeedItem {
  id: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}
