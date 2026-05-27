'use client'

import { useEffect, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { EventClickArg } from '@fullcalendar/core'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { X, Calendar, ExternalLink } from 'lucide-react'
import { PLATFORM_CONFIG, Post } from '@/types'
import Link from 'next/link'

const STATUS_COLORS: Record<string, string> = {
  DRAFT: '#94a3b8',
  SCHEDULED: '#3b82f6',
  PUBLISHING: '#f59e0b',
  PUBLISHED: '#22c55e',
  FAILED: '#ef4444',
}

export default function CalendarPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/posts')
      .then(res => res.json())
      .then(data => {
        setPosts(data.posts ?? [])
        setLoading(false)
      })
  }, [])

  const events = posts
    .filter(p => p.scheduledAt || p.publishedAt)
    .map(p => ({
      id: p.id,
      title: p.caption.slice(0, 40) + (p.caption.length > 40 ? '...' : ''),
      start: p.scheduledAt ?? p.publishedAt!,
      backgroundColor: STATUS_COLORS[p.status] ?? '#7c3aed',
      borderColor: STATUS_COLORS[p.status] ?? '#7c3aed',
      extendedProps: { post: p },
    }))

  function handleEventClick(info: EventClickArg) {
    setSelectedPost(info.event.extendedProps.post as Post)
  }

  return (
    <div className="animate-fade-in">
      <div className="bg-card border rounded-2xl p-6">
        {loading ? (
          <div className="h-96 skeleton rounded-xl" />
        ) : (
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay',
            }}
            buttonText={{
              today: 'Hari Ini',
              month: 'Bulan',
              week: 'Minggu',
              day: 'Hari',
            }}
            events={events}
            eventClick={handleEventClick}
            height="auto"
            locale="id"
          />
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
        <span className="font-medium">Status:</span>
        {Object.entries(STATUS_COLORS).map(([status, color]) => (
          <div key={status} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
            <span>{status === 'DRAFT' ? 'Draft' :
              status === 'SCHEDULED' ? 'Terjadwal' :
              status === 'PUBLISHING' ? 'Publishing' :
              status === 'PUBLISHED' ? 'Terpublish' : 'Gagal'}</span>
          </div>
        ))}
      </div>

      {/* Post detail modal */}
      {selectedPost && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedPost(null)}>
          <div className="bg-card border rounded-2xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <h3 className="font-display font-bold">Detail Postingan</h3>
              <button onClick={() => setSelectedPost(null)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedPost.mediaUrls[0] && (
              <img src={selectedPost.mediaUrls[0]} alt="" className="w-full h-48 object-cover rounded-xl mb-4" />
            )}

            <p className="text-sm mb-4 line-clamp-4">{selectedPost.caption}</p>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium status-${selectedPost.status.toLowerCase()}`}>
                  {selectedPost.status}
                </span>
              </div>
              {selectedPost.scheduledAt && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Dijadwalkan</span>
                  <span className="font-medium">
                    {format(new Date(selectedPost.scheduledAt), "d MMM yyyy, HH:mm", { locale: idLocale })}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Platform</span>
                <div className="flex gap-1">
                  {selectedPost.platforms.map(p => (
                    <span key={p} title={PLATFORM_CONFIG[p]?.label}>{PLATFORM_CONFIG[p]?.icon}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
