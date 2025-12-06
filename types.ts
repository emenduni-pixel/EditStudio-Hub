export interface Metric {
  date: string;
  channel: 'Meta' | 'Google Ads' | 'TikTok' | 'Shopify' | 'Email' | 'Klaviyo' | 'Omnisend' | 'Mailchimp';
  impressions: number;
  clicks: number;
  spend: number;
  revenue: number;
  conversions: number;
}

export interface Client {
  id: string;
  name: string;
  logo: string;
  connectedSources: string[];
}

export interface ThemeSettings {
  primaryColor: string;
  fontFamily: string;
  agencyLogoUrl: string;
  clientLogoUrl: string;
  subdomain: string;
}

export interface AggregatedData {
  totalSpend: number;
  totalRevenue: number;
  totalConversions: number;
  roas: number;
  dailyTrend: { date: string; spend: number; revenue: number }[];
  channelBreakdown: { name: string; value: number; fill: string }[];
}

export interface Creative {
  id: string;
  thumbnailUrl: string;
  name: string;
  platform: 'Meta' | 'TikTok' | 'Google';
  status: 'ACTIVE' | 'PAUSED' | 'AUTO_PAUSED';
  spend: number;
  revenue: number;
  roas: number;
  ctr: number;
  format: 'Image' | 'Video' | 'Carousel';
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  CREATIVE = 'CREATIVE',
  CONNECTORS = 'CONNECTORS',
  ARCHITECTURE = 'ARCHITECTURE',
  SETTINGS = 'SETTINGS'
}

export interface ArchitectureSection {
  id: string;
  title: string;
  content: string; // Markdown/Text description
  code?: string;   // Code snippet if applicable
  language?: string;
}