const AYRSHARE_BASE_URL = 'https://app.ayrshare.com/api'

interface AyrsharePostOptions {
  post: string
  platforms: string[]
  mediaUrls?: string[]
  scheduleDate?: string // ISO 8601 format
}

interface AyrshareResponse {
  status: string
  id: string
  postIds?: Record<string, string>
  errors?: Array<{ platform: string; message: string }>
}

function getPlatformKey(platform: string): string {
  const map: Record<string, string> = {
    INSTAGRAM: 'instagram',
    FACEBOOK: 'facebook',
    TWITTER: 'twitter',
    TIKTOK: 'tiktok',
    LINKEDIN: 'linkedin',
    YOUTUBE: 'youtube',
  }
  return map[platform] ?? platform.toLowerCase()
}

export async function publishPost(options: AyrsharePostOptions): Promise<AyrshareResponse> {
  const response = await fetch(`${AYRSHARE_BASE_URL}/post`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.AYRSHARE_API_KEY}`,
    },
    body: JSON.stringify({
      post: options.post,
      platforms: options.platforms.map(getPlatformKey),
      mediaUrls: options.mediaUrls,
      scheduleDate: options.scheduleDate,
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message ?? 'Ayrshare API error')
  }

  return response.json()
}

export async function deletePost(id: string, platforms: string[]): Promise<void> {
  await fetch(`${AYRSHARE_BASE_URL}/post`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.AYRSHARE_API_KEY}`,
    },
    body: JSON.stringify({ id, platforms: platforms.map(getPlatformKey) }),
  })
}

export async function getAnalytics(id: string, platforms: string[]) {
  const response = await fetch(`${AYRSHARE_BASE_URL}/analytics/post`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.AYRSHARE_API_KEY}`,
    },
    body: JSON.stringify({ id, platforms: platforms.map(getPlatformKey) }),
  })

  if (!response.ok) return null
  return response.json()
}
