import { Client } from './types';

export const CLIENTS: Client[] = [
  {
    id: 'c1',
    name: 'Apex Fitness Gear',
    logo: 'AF',
    connectedSources: ['Shopify', 'Meta', 'Google Ads']
  },
  {
    id: 'c2',
    name: 'Lumina Home Decor',
    logo: 'LH',
    connectedSources: ['Shopify', 'TikTok', 'Meta', 'Pinterest']
  }
];

export const COLORS = {
  primary: '#3b82f6',
  secondary: '#8b5cf6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  charts: ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899']
};