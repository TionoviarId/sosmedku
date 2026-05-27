'use client'

import { useState } from 'react'
import { PLATFORM_CONFIG, Platform, SocialAccount } from '@/types'
import { Plus, Trash2, UserPlus, Loader2, Link2 } from 'lucide-react'

const PLATFORMS = Object.keys(PLATFORM_CONFIG) as Platform[]

export default function SettingsClient({ user, socialAccounts: initial, teamMembers: initialTeam }: {
  user: any
  socialAccounts: SocialAccount[]
  teamMembers: any[]
}) {
  const [socialAccounts, setSocialAccounts] = useState(initial)
  const [teamMembers, setTeamMembers] = useState(initialTeam)
  const [activeTab, setActiveTab] = useState<'accounts' | 'team' | 'profile'>('accounts')

  // Add social account form
  const [addingPlatform, setAddingPlatform] = useState<Platform | null>(null)
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)

  // Team invite
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('EDITOR')

  async function addSocialAccount() {
    if (!addingPlatform || !username) return
    setLoading(true)
    try {
      const res = await fetch('/api/social-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: addingPlatform, username }),
      })
      const data = await res.json()
      if (res.ok) {
        setSocialAccounts(prev => [...prev, data.account])
        setAddingPlatform(null)
        setUsername('')
      }
    } finally {
      setLoading(false)
    }
  }

  async function removeSocialAccount(id: string) {
    await fetch(`/api/social-accounts/${id}`, { method: 'DELETE' })
    setSocialAccounts(prev => prev.filter(a => a.id !== id))
  }

  async function inviteTeamMember() {
    if (!inviteEmail) return
    setLoading(true)
    try {
      const res = await fetch('/api/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      })
      const data = await res.json()
      if (res.ok) {
        setTeamMembers(prev => [...prev, data.member])
        setInviteEmail('')
      }
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    { id: 'accounts', label: 'Akun Sosmed' },
    { id: 'team', label: 'Tim' },
    { id: 'profile', label: 'Profil' },
  ]

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Tabs */}
      <div className="flex gap-2 bg-muted/50 p-1 rounded-xl w-fit">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.id ? 'bg-card shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Social accounts tab */}
      {activeTab === 'accounts' && (
        <div className="bg-card border rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">Akun Sosial Media</h2>
            <span className="text-sm text-muted-foreground">{socialAccounts.length} akun terhubung</span>
          </div>

          {/* Connected accounts */}
          <div className="space-y-2">
            {socialAccounts.map(account => (
              <div key={account.id} className="flex items-center gap-3 p-4 bg-muted/30 rounded-xl">
                <div className={`w-10 h-10 rounded-xl platform-${account.platform.toLowerCase()} flex items-center justify-center text-lg`}>
                  {PLATFORM_CONFIG[account.platform]?.icon}
                </div>
                <div>
                  <div className="font-medium text-sm">@{account.username}</div>
                  <div className="text-xs text-muted-foreground">{PLATFORM_CONFIG[account.platform]?.label}</div>
                </div>
                <div className="ml-auto flex items-center gap-3">
                  <div className="flex items-center gap-1 text-green-600 text-xs">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    Aktif
                  </div>
                  <button
                    onClick={() => removeSocialAccount(account.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add account */}
          {addingPlatform ? (
            <div className="border-2 border-dashed border-primary/30 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">{PLATFORM_CONFIG[addingPlatform]?.icon}</span>
                <span className="font-medium text-sm">{PLATFORM_CONFIG[addingPlatform]?.label}</span>
              </div>
              <input
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Username (tanpa @)"
                className="w-full bg-muted/30 border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <div className="flex gap-2">
                <button
                  onClick={addSocialAccount}
                  disabled={loading || !username}
                  className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-medium disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Link2 className="w-3 h-3" />}
                  Hubungkan
                </button>
                <button
                  onClick={() => { setAddingPlatform(null); setUsername('') }}
                  className="px-4 py-2 rounded-xl text-sm border hover:bg-muted/50"
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-sm text-muted-foreground mb-3">Tambah platform baru:</p>
              <div className="grid grid-cols-3 gap-2">
                {PLATFORMS.filter(p => !socialAccounts.find(a => a.platform === p)).map(platform => (
                  <button
                    key={platform}
                    onClick={() => setAddingPlatform(platform)}
                    className="flex items-center gap-2 p-3 border rounded-xl hover:bg-muted/50 transition-colors text-sm"
                  >
                    <span>{PLATFORM_CONFIG[platform]?.icon}</span>
                    <span className="truncate">{PLATFORM_CONFIG[platform]?.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Team tab */}
      {activeTab === 'team' && (
        <div className="bg-card border rounded-2xl p-6 space-y-5">
          <h2 className="font-display font-bold text-lg">Manajemen Tim</h2>

          {/* Members list */}
          <div className="space-y-2">
            {/* Owner */}
            <div className="flex items-center gap-3 p-4 bg-primary/5 border border-primary/20 rounded-xl">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                {user.name?.[0] ?? user.email[0]}
              </div>
              <div>
                <div className="font-medium text-sm">{user.name ?? user.email}</div>
                <div className="text-xs text-muted-foreground">{user.email}</div>
              </div>
              <span className="ml-auto text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium">Admin</span>
            </div>

            {teamMembers.map(member => (
              <div key={member.id} className="flex items-center gap-3 p-4 bg-muted/30 rounded-xl">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center font-bold text-sm">
                  {member.email[0].toUpperCase()}
                </div>
                <div>
                  <div className="font-medium text-sm">{member.email}</div>
                  <div className="text-xs text-muted-foreground capitalize">{member.role.toLowerCase()}</div>
                </div>
                <span className={`ml-auto text-xs px-2 py-1 rounded-full font-medium ${
                  member.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {member.status === 'ACTIVE' ? 'Aktif' : 'Pending'}
                </span>
              </div>
            ))}
          </div>

          {/* Invite form */}
          <div className="border-2 border-dashed border-muted-foreground/20 rounded-xl p-4 space-y-3">
            <h3 className="font-medium text-sm">Undang Anggota Baru</h3>
            <input
              value={inviteEmail}
              onChange={e => setInviteEmail(e.target.value)}
              placeholder="email@anggota.com"
              type="email"
              className="w-full bg-muted/30 border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <div className="flex gap-2">
              <select
                value={inviteRole}
                onChange={e => setInviteRole(e.target.value)}
                className="bg-muted/30 border rounded-xl px-3 py-2.5 text-sm focus:outline-none"
              >
                <option value="EDITOR">Editor</option>
                <option value="VIEWER">Viewer</option>
              </select>
              <button
                onClick={inviteTeamMember}
                disabled={loading || !inviteEmail}
                className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                Undang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile tab */}
      {activeTab === 'profile' && (
        <div className="bg-card border rounded-2xl p-6 space-y-5">
          <h2 className="font-display font-bold text-lg">Profil Saya</h2>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center font-display text-2xl font-bold text-primary">
              {user.name?.[0] ?? user.email[0]}
            </div>
            <div>
              <div className="font-semibold">{user.name ?? '-'}</div>
              <div className="text-sm text-muted-foreground">{user.email}</div>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">Fitur edit profil segera hadir.</p>
        </div>
      )}
    </div>
  )
}
