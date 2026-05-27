import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import AnalyticsCharts from "@/components/dashboard/AnalyticsCharts"

export default async function AnalyticsPage() {
  const session = await auth()
  const userId = session!.user!.id as string

  const [posts, analytics] = await Promise.all([
    prisma.post.findMany({
      where: { userId },
      include: { analytics: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
    prisma.postAnalytics.findMany({
      where: { post: { userId } },
      orderBy: { fetchedAt: 'desc' },
    }),
  ])

  const totalLikes = analytics.reduce((sum, a) => sum + a.likes, 0)
  const totalComments = analytics.reduce((sum, a) => sum + a.comments, 0)
  const totalShares = analytics.reduce((sum, a) => sum + a.shares, 0)
  const totalReach = analytics.reduce((sum, a) => sum + a.reach, 0)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Likes', value: totalLikes.toLocaleString('id'), emoji: '❤️' },
          { label: 'Total Komentar', value: totalComments.toLocaleString('id'), emoji: '💬' },
          { label: 'Total Share', value: totalShares.toLocaleString('id'), emoji: '🔁' },
          { label: 'Total Jangkauan', value: totalReach.toLocaleString('id'), emoji: '👁️' },
        ].map((stat) => (
          <div key={stat.label} className="bg-card border rounded-2xl p-5">
            <div className="text-2xl mb-2">{stat.emoji}</div>
            <div className="font-display text-3xl font-bold">{stat.value}</div>
            <div className="text-muted-foreground text-sm mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      <AnalyticsCharts posts={posts as any} analytics={analytics as any} />

      {/* Per-post analytics */}
      <div className="bg-card border rounded-2xl p-6">
        <h2 className="font-display font-bold text-lg mb-4">Performa Per Postingan</h2>
        {posts.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">Belum ada data analytics</p>
        ) : (
          <div className="space-y-3">
            {posts.filter(p => p.analytics.length > 0).map(post => {
              const totalLikes = post.analytics.reduce((s, a) => s + a.likes, 0)
              const totalReach = post.analytics.reduce((s, a) => s + a.reach, 0)
              return (
                <div key={post.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/30 transition-colors">
                  {post.mediaUrls[0] ? (
                    <img src={post.mediaUrls[0]} alt="" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-12 h-12 bg-muted rounded-lg flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium line-clamp-1">{post.caption}</p>
                  </div>
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <span>❤️ {totalLikes}</span>
                    <span>👁️ {totalReach}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
