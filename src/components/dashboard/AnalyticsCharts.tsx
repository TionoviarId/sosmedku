'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'

export default function AnalyticsCharts({ posts, analytics }: { posts: any[]; analytics: any[] }) {
  // Platform distribution
  const platformCounts: Record<string, number> = {}
  posts.forEach(post => {
    post.platforms.forEach((p: string) => {
      platformCounts[p] = (platformCounts[p] ?? 0) + 1
    })
  })
  const platformData = Object.entries(platformCounts).map(([platform, count]) => ({
    platform: platform.charAt(0) + platform.slice(1).toLowerCase(),
    count,
  }))

  // Posts per week (last 8 weeks)
  const weeksData: Record<string, number> = {}
  posts.forEach(post => {
    const date = new Date(post.createdAt)
    const week = `W${Math.ceil(date.getDate() / 7)} ${date.toLocaleString('id', { month: 'short' })}`
    weeksData[week] = (weeksData[week] ?? 0) + 1
  })
  const weeklyData = Object.entries(weeksData).slice(-8).map(([week, count]) => ({ week, count }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Posts by platform */}
      <div className="bg-card border rounded-2xl p-6">
        <h2 className="font-display font-bold mb-4">Post per Platform</h2>
        {platformData.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-8">Belum ada data</p>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={platformData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="platform" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  background: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '12px',
                  fontSize: 12,
                }}
              />
              <Bar dataKey="count" name="Jumlah Post" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Weekly posting frequency */}
      <div className="bg-card border rounded-2xl p-6">
        <h2 className="font-display font-bold mb-4">Frekuensi Posting</h2>
        {weeklyData.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-8">Belum ada data</p>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="week" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  background: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '12px',
                  fontSize: 12,
                }}
              />
              <Line
                type="monotone"
                dataKey="count"
                name="Jumlah Post"
                stroke="hsl(var(--accent))"
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--accent))', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
