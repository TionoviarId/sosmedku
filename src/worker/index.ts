import 'dotenv/config'
import { Worker } from 'bullmq'
import { connection } from '@/lib/queue'
import { prisma } from '@/lib/prisma'
import { publishPost } from '@/lib/ayrshare'
import { publishToInstagram, getInstagramUserId } from '@/lib/meta'

console.log('🚀 SosmedKu Worker started...')

const worker = new Worker(
  'scheduled-posts',
  async (job) => {
    const { postId } = job.data
    console.log(`📤 Processing post: ${postId}`)

    await prisma.post.update({
      where: { id: postId },
      data: { status: 'PUBLISHING' },
    })

    try {
      const post = await prisma.post.findUnique({
        where: { id: postId },
        include: { user: true },
      })

      if (!post) throw new Error('Post tidak ditemukan')
      if (post.status === 'PUBLISHED') return

      const instagramPlatforms = post.platforms.filter(p => p === 'INSTAGRAM')
      const otherPlatforms = post.platforms.filter(p => p !== 'INSTAGRAM')

      let ayrsharePostId: string | undefined

      // Publish ke Instagram via Meta API langsung (tanpa watermark)
      if (instagramPlatforms.length > 0 && process.env.META_ACCESS_TOKEN && post.mediaUrls.length > 0) {
        try {
          const accessToken = process.env.META_ACCESS_TOKEN!
          const igUserId = await getInstagramUserId(accessToken)
          await publishToInstagram({
            caption: post.caption,
            mediaUrls: post.mediaUrls,
            accessToken,
            igUserId,
          })
          console.log(`✅ Post ${postId} berhasil dipublish ke Instagram via Meta API`)
        } catch (err: any) {
          console.error(`⚠️ Meta API gagal, fallback ke Ayrshare:`, err.message)
          // Fallback ke Ayrshare kalau Meta API gagal
          if (process.env.AYRSHARE_API_KEY) {
            const result = await publishPost({
              post: post.caption,
              platforms: post.platforms,
              mediaUrls: post.mediaUrls,
            })
            ayrsharePostId = result.id
          }
        }
      }
      // Publish platform lain via Ayrshare
      else if (otherPlatforms.length > 0 && process.env.AYRSHARE_API_KEY) {
        const result = await publishPost({
          post: post.caption,
          platforms: otherPlatforms,
          mediaUrls: post.mediaUrls,
        })
        ayrsharePostId = result.id
      }
      // Fallback ke Ayrshare untuk semua platform
      else if (process.env.AYRSHARE_API_KEY) {
        const result = await publishPost({
          post: post.caption,
          platforms: post.platforms,
          mediaUrls: post.mediaUrls,
        })
        ayrsharePostId = result.id
      }

      await prisma.post.update({
        where: { id: postId },
        data: {
          status: 'PUBLISHED',
          publishedAt: new Date(),
          ayrsharePostId: ayrsharePostId ?? null,
        },
      })

      console.log(`✅ Post ${postId} berhasil dipublish`)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      console.error(`❌ Post ${postId} gagal:`, message)

      await prisma.post.update({
        where: { id: postId },
        data: { status: 'FAILED', errorMessage: message },
      })

      throw error
    }
  },
  { connection, concurrency: 5 }
)

worker.on('completed', (job) => console.log(`✅ Job ${job.id} selesai`))
worker.on('failed', (job, error) => console.error(`❌ Job ${job?.id} gagal:`, error.message))

process.on('SIGTERM', async () => {
  await worker.close()
  process.exit(0)
})