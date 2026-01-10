
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  plan: 'free' | 'pro' | 'premium';
  role?: string;
  twoFactorEnabled?: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export enum ToolType {
  YOUTUBE_SEO = 'youtube_seo',
  CHATBOT = 'chatbot',
  THUMBNAIL = 'thumbnail',
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface SeoResult {
  title: string;
  description: string;
  tags: string[];
  hashtags: string[];
  timestamp?: number;
}

export interface ThumbnailConcept {
  headline: string;
  visualDescription: string;
  colorPalette: string[];
  composition: string;
  imageUrl?: string;
  timestamp?: number;
}

export interface HistoryItem {
  id: string;
  type: ToolType;
  title: string; // Display title for the history list
  data: any;
  timestamp: number;
}

export interface VideoDetails {
  title: string;
  description: string;
  thumbnailUrl: string;
  tags: string[];
  hashtags?: string[];
  sources?: { title: string; uri: string }[];
}
