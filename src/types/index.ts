export type Platform = 'INSTAGRAM' | 'FACEBOOK' | 'TWITTER' | 'TIKTOK' | 'LINKEDIN' | 'YOUTUBE'
export type PostStatus = 'DRAFT' | 'SCHEDULED' | 'PUBLISHING' | 'PUBLISHED' | 'FAILED'
export type TeamRole = 'ADMIN' | 'EDITOR' | 'VIEWER'

export interface Post {
  id: string
  caption: string
  mediaUrls: string[]
  platforms: Platform[]
  status: PostStatus
  scheduledAt: string | null
  publishedAt: string | null
  hashtags: string[]
  createdAt: string
  analytics?: PostAnalytics[]
}

export interface PostAnalytics {
  platform: Platform
  likes: number
  comments: number
  shares: number
  views: number
  reach: number
}

export interface SocialAccount {
  id: string
  platform: Platform
  username: string
  profileImage: string | null
  isActive: boolean
}

export const PLATFORM_CONFIG: Record<Platform, { label: string; color: string; icon: string }> = {
  INSTAGRAM: { label: 'Instagram', color: '#E1306C', icon: '📸' },
  FACEBOOK: { label: 'Facebook', color: '#1877F2', icon: '👥' },
  TWITTER: { label: 'Twitter/X', color: '#000000', icon: '🐦' },
  TIKTOK: { label: 'TikTok', color: '#010101', icon: '🎵' },
  LINKEDIN: { label: 'LinkedIn', color: '#0A66C2', icon: '💼' },
  YOUTUBE: { label: 'YouTube', color: '#FF0000', icon: '▶️' },
}
