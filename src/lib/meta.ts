const META_GRAPH_URL = 'https://graph.instagram.com/v19.0'

interface MetaPublishOptions {
  caption: string
  mediaUrls: string[]
  accessToken: string
  igUserId: string
}

// Step 1: Upload media container
async function createMediaContainer(options: MetaPublishOptions) {
  const { caption, mediaUrls, accessToken, igUserId } = options

  // Single image/video
  if (mediaUrls.length === 1) {
    const url = mediaUrls[0]
    const isVideo = url.match(/\.(mp4|mov|avi)$/i)

    const params = new URLSearchParams({
      access_token: accessToken,
      caption,
      ...(isVideo
        ? { video_url: url, media_type: 'REELS' }
        : { image_url: url }),
    })

    const res = await fetch(`${META_GRAPH_URL}/${igUserId}/media`, {
      method: 'POST',
      body: params,
    })

    const data = await res.json()
    if (!res.ok) throw new Error(data.error?.message ?? 'Gagal upload media ke Instagram')
    return data.id as string
  }

  // Carousel (multiple images)
  const containerIds: string[] = []
  for (const imageUrl of mediaUrls) {
    const params = new URLSearchParams({
      access_token: accessToken,
      image_url: imageUrl,
      is_carousel_item: 'true',
    })
    const res = await fetch(`${META_GRAPH_URL}/${igUserId}/media`, {
      method: 'POST',
      body: params,
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error?.message ?? 'Gagal upload carousel item')
    containerIds.push(data.id)
  }

  // Buat carousel container
  const params = new URLSearchParams({
    access_token: accessToken,
    media_type: 'CAROUSEL',
    caption,
    children: containerIds.join(','),
  })
  const res = await fetch(`${META_GRAPH_URL}/${igUserId}/media`, {
    method: 'POST',
    body: params,
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message ?? 'Gagal buat carousel')
  return data.id as string
}

// Step 2: Publish container
async function publishContainer(containerId: string, accessToken: string, igUserId: string) {
  const params = new URLSearchParams({
    access_token: accessToken,
    creation_id: containerId,
  })

  const res = await fetch(`${META_GRAPH_URL}/${igUserId}/media_publish`, {
    method: 'POST',
    body: params,
  })

  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message ?? 'Gagal publish ke Instagram')
  return data.id as string
}

// Main publish function
export async function publishToInstagram(options: MetaPublishOptions) {
  // Kalau tidak ada media, buat text-only post (tidak didukung IG, gunakan gambar default)
  if (options.mediaUrls.length === 0) {
    throw new Error('Instagram membutuhkan minimal 1 gambar atau video')
  }

  const containerId = await createMediaContainer(options)

  // Tunggu sebentar untuk processing (terutama video)
  await new Promise(resolve => setTimeout(resolve, 3000))

  const postId = await publishContainer(containerId, options.accessToken, options.igUserId)
  return postId
}

// Get Instagram User ID dari access token
export async function getInstagramUserId(accessToken: string): Promise<string> {
  const res = await fetch(
    `${META_GRAPH_URL}/me?fields=id,username&access_token=${accessToken}`
  )
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message ?? 'Gagal get Instagram user ID')
  return data.id
}