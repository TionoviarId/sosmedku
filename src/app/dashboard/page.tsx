import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { Calendar, FileText, TrendingUp, Zap, Plus } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { id as idLocale } from "date-fns/locale"
import { PLATFORM_CONFIG } from "@/types"

export default async function DashboardPage() {
  const session = await auth()
  const userId = session!.user!.id as string

  const [totalPosts, scheduledPosts, publishedPosts, recentPosts, socialAccounts] =
    await Promise.all([
      prisma.post.count({ where: { userId } }),
      prisma.post.count({ where: { userId, status: 'SCHEDULED' } }),
      prisma.post.count({ where: { userId, status: 'PUBLISHED' } }),
      prisma.post.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      prisma.socialAccount.findMany({ where: { userId, isActive: true } }),
    ])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Selamat pagi' : hour < 17 ? 'Selamat siang' : 'Selamat malam'

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {greeting}, {session?.user?.name?.split(' ')[0] ?? 'Kamu'} 👋
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {format(new Date(), "EEEE, d MMMM yyyy", { locale: idLocale })}
          </p>
        </div>
        <Link
          href="/dashboard/create"
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Buat Postingan
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Post', value: totalPosts, icon: FileText, color: 'text-violet-600', bg: 'bg-violet-50' },
          { label: 'Terjadwal', value: scheduledPosts, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Terpublish', value: publishedPosts, icon: Zap, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Akun Terhubung', value: socialAccounts.length, icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map((stat) => (
          <div key={stat.label} className="bg-card border rounded-2xl p-5">
            <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center mb-3`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div className="font-display text-3xl font-bold">{stat.value}</div>
            <div className="text-muted-foreground text-sm mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent posts */}
        <div className="lg:col-span-2 bg-card border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-bold text-lg">Postingan Terbaru</h2>
            <Link href="/dashboard/calendar" className="text-primary text-sm hover:underline">
              Lihat kalender →
            </Link>
          </div>
          {recentPosts.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-3">📝</div>
              <p className="text-muted-foreground text-sm">Belum ada postingan</p>
              <Link
                href="/dashboard/create"
                className="inline-flex items-center gap-1 text-primary text-sm mt-3 hover:underline"
              >
                <Plus className="w-3 h-3" /> Buat postingan pertama
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentPosts.map((post) => (
                <div key={post.id} className="flex items-start gap-4 p-3 rounded-xl hover:bg-muted/50 transition-colors">
                  {post.mediaUrls[0] ? (
                    <img src={post.mediaUrls[0]} alt="" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm line-clamp-1 font-medium">{post.caption}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium status-${post.status.toLowerCase()}`}>
                        {post.status === 'DRAFT' ? 'Draft' :
                         post.status === 'SCHEDULED' ? 'Terjadwal' :
                         post.status === 'PUBLISHED' ? 'Terpublish' :
                         post.status === 'PUBLISHING' ? 'Publishing...' : 'Gagal'}
                      </span>
                      {post.scheduledAt && (
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(post.scheduledAt), "d MMM, HH:mm", { locale: idLocale })}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {post.platforms.slice(0, 3).map((platform) => (
                      <span key={platform} className="text-lg" title={PLATFORM_CONFIG[platform]?.label}>
                        {PLATFORM_CONFIG[platform]?.icon}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Connected accounts */}
        <div className="bg-card border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-bold text-lg">Akun Sosmed</h2>
            <Link href="/dashboard/settings" className="text-primary text-sm hover:underline">
              Kelola →
            </Link>
          </div>
          {socialAccounts.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">🔗</div>
              <p className="text-muted-foreground text-sm mb-4">Belum ada akun terhubung</p>
              <Link
                href="/dashboard/settings"
                className="text-sm bg-primary text-primary-foreground px-4 py-2 rounded-xl hover:opacity-90 transition-opacity"
              >
                Hubungkan Akun
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {socialAccounts.map((account) => (
                <div key={account.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30">
                  <div className={`w-8 h-8 rounded-lg platform-${account.platform.toLowerCase()} flex items-center justify-center text-white text-sm`}>
                    {PLATFORM_CONFIG[account.platform]?.icon}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{account.username}</div>
                    <div className="text-xs text-muted-foreground">{PLATFORM_CONFIG[account.platform]?.label}</div>
                  </div>
                  <div className="ml-auto w-2 h-2 rounded-full bg-green-400" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
