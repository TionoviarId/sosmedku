import { Queue, Worker, Job } from 'bullmq'
import IORedis from 'ioredis'

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  tls: process.env.REDIS_URL?.startsWith('rediss://') ? {} : undefined,
})

export const postQueue = new Queue('scheduled-posts', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 200,
  },
})

export async function schedulePost(postId: string, scheduledAt: Date) {
  const delay = scheduledAt.getTime() - Date.now()
  if (delay < 0) throw new Error('Jadwal tidak boleh di masa lalu')

  await postQueue.add(
    'publish-post',
    { postId },
    {
      delay,
      jobId: `post-${postId}`,
    }
  )
}

export async function cancelScheduledPost(postId: string) {
  const job = await postQueue.getJob(`post-${postId}`)
  if (job) await job.remove()
}

export { connection }
