'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Sparkles, Upload, X, Loader2, Calendar, Send, Save, Image } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { PLATFORM_CONFIG, Platform } from '@/types'

const PLATFORMS = Object.keys(PLATFORM_CONFIG) as Platform[]

export default function CreatePostPage() {
  const router = useRouter()
  const [caption, setCaption] = useState('')
  const [hashtags, setHashtags] = useState<string[]>([])
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>([])
  const [mediaFiles, setMediaFiles] = useState<File[]>([])
  const [mediaPreviews, setMediaPreviews] = useState<string[]>([])
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]) // URL setelah upload ke Cloudinary
  const [scheduledAt, setScheduledAt] = useState('')
  const [aiPrompt, setAiPrompt] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [uploadLoading, setUploadLoading] = useState(false)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [tone, setTone] = useState('santai')
  const [error, setError] = useState('')

  const onDrop = useCallback(async (files: File[]) => {
    setMediaFiles(prev => [...prev, ...files])
    files.forEach(file => {
      const url = URL.createObjectURL(file)
      setMediaPreviews(prev => [...prev, url])
    })

    // Auto upload ke Cloudinary supaya AI bisa analisis
    setUploadLoading(true)
    try {
      const formData = new FormData()
      files.forEach(f => formData.append('files', f))
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (data.urls) {
        setUploadedUrls(prev => [...prev, ...data.urls])
      }
    } catch (e) {
      console.error('Upload failed:', e)
    } finally {
      setUploadLoading(false)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'video/*': [] },
    maxFiles: 10,
  })

  function removeMedia(index: number) {
    setMediaFiles(prev => prev.filter((_, i) => i !== index))
    setMediaPreviews(prev => prev.filter((_, i) => i !== index))
    setUploadedUrls(prev => prev.filter((_, i) => i !== index))
  }

  function togglePlatform(platform: Platform) {
    setSelectedPlatforms(prev =>
      prev.includes(platform) ? prev.filter(p => p !== platform) : [...prev, platform]
    )
  }

  async function generateCaption() {
    if (!aiPrompt.trim() && uploadedUrls.length === 0) return
    setAiLoading(true)
    try {
      const res = await fetch('/api/ai/caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt,
          platforms: selectedPlatforms,
          tone,
          mediaUrls: uploadedUrls, // Kirim URL gambar untuk dianalisis AI
        }),
      })
      const data = await res.json()
      if (data.caption) setCaption(data.caption)
      if (data.hashtags) setHashtags(data.hashtags)
    } catch (e) {
      setError('Gagal generate caption')
    } finally {
      setAiLoading(false)
    }
  }

  async function handleSubmit(status: 'DRAFT' | 'SCHEDULED') {
    if (!caption.trim()) return setError('Caption tidak boleh kosong')
    if (selectedPlatforms.length === 0) return setError('Pilih minimal 1 platform')
    if (status === 'SCHEDULED' && !scheduledAt) return setError('Pilih jadwal terlebih dahulu')

    setSubmitLoading(true)
    setError('')

    try {
      // Kalau belum upload, upload sekarang
      let mediaUrls = uploadedUrls
      if (mediaFiles.length > 0 && uploadedUrls.length === 0) {
        const formData = new FormData()
        mediaFiles.forEach(f => formData.append('files', f))
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData })
        const uploadData = await uploadRes.json()
        mediaUrls = uploadData.urls
      }

      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caption: caption + (hashtags.length > 0 ? '\n\n' + hashtags.map(h => `#${h}`).join(' ') : ''),
          mediaUrls,
          platforms: selectedPlatforms,
          hashtags,
          status,
          scheduledAt: status === 'SCHEDULED' ? new Date(scheduledAt).toISOString() : null,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Gagal menyimpan post')
      }

      router.push('/dashboard')
    } catch (e: any) {
      setError(e.message ?? 'Terjadi kesalahan')
    } finally {
      setSubmitLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left - Media & Caption */}
        <div className="lg:col-span-3 space-y-5">
          {/* Media upload */}
          <div className="bg-card border rounded-2xl p-5">
            <h2 className="font-display font-bold mb-4">Media</h2>
            {mediaPreviews.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-4">
                {mediaPreviews.map((url, i) => (
                  <div key={i} className="relative aspect-square">
                    <img src={url} alt="" className="w-full h-full object-cover rounded-lg" />
                    <button
                      onClick={() => removeMedia(i)}
                      className="absolute top-1 right-1 bg-black/60 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-black/80"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    {uploadedUrls[i] && (
                      <div className="absolute bottom-1 left-1 bg-green-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                        ✓
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/30 hover:border-primary/50'
              }`}
            >
              <input {...getInputProps()} />
              {uploadLoading ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  <p className="text-sm text-muted-foreground">Mengupload...</p>
                </div>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    {isDragActive ? 'Lepas file di sini...' : 'Drag foto/video atau klik untuk upload'}
                  </p>
                  <p className="text-xs text-muted-foreground/60 mt-1">Maks 10 file</p>
                </>
              )}
            </div>
          </div>

          {/* AI Caption */}
          <div className="bg-card border rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-violet-500" />
              <h2 className="font-display font-bold">AI Caption Generator</h2>
              {uploadedUrls.length > 0 && (
                <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full ml-auto">
                  <Image className="w-3 h-3" />
                  AI akan analisis gambar
                </span>
              )}
            </div>
            <div className="space-y-3">
              <textarea
                value={aiPrompt}
                onChange={e => setAiPrompt(e.target.value)}
                placeholder={uploadedUrls.length > 0 
                  ? "Tambahan info (opsional) — AI akan analisis gambar kamu otomatis..." 
                  : "Jelaskan postinganmu... (contoh: foto makanan soto betawi di warung, suasana pagi)"}
                rows={3}
                className="w-full bg-muted/30 border rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <div className="flex items-center gap-3">
                <select
                  value={tone}
                  onChange={e => setTone(e.target.value)}
                  className="bg-muted/30 border rounded-xl px-3 py-2 text-sm focus:outline-none"
                >
                  <option value="santai">😊 Santai</option>
                  <option value="formal">👔 Formal</option>
                  <option value="lucu">😄 Lucu</option>
                  <option value="informatif">📚 Informatif</option>
                  <option value="promosi">🎯 Promosi</option>
                </select>
                <button
                  onClick={generateCaption}
                  disabled={aiLoading || uploadLoading || (!aiPrompt.trim() && uploadedUrls.length === 0)}
                  className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                >
                  {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  {uploadedUrls.length > 0 ? 'Analisis & Generate' : 'Generate'}
                </button>
              </div>
            </div>
          </div>

          {/* Caption editor */}
          <div className="bg-card border rounded-2xl p-5">
            <h2 className="font-display font-bold mb-4">Caption</h2>
            <textarea
              value={caption}
              onChange={e => setCaption(e.target.value)}
              placeholder="Tulis caption postinganmu di sini..."
              rows={6}
              className="w-full bg-muted/30 border rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            {hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {hashtags.map((tag, i) => (
                  <span key={i} className="bg-primary/10 text-primary text-xs px-3 py-1 rounded-full">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
            <div className="text-right mt-2 text-xs text-muted-foreground">
              {caption.length} karakter
            </div>
          </div>
        </div>

        {/* Right - Platforms & Schedule */}
        <div className="lg:col-span-2 space-y-5">
          {/* Platforms */}
          <div className="bg-card border rounded-2xl p-5">
            <h2 className="font-display font-bold mb-4">Platform</h2>
            <div className="space-y-2">
              {PLATFORMS.map((platform) => {
                const config = PLATFORM_CONFIG[platform]
                const selected = selectedPlatforms.includes(platform)
                return (
                  <button
                    key={platform}
                    onClick={() => togglePlatform(platform)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                      selected
                        ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                        : 'border-transparent bg-muted/30 hover:bg-muted/50'
                    }`}
                  >
                    <span className="text-xl">{config.icon}</span>
                    <span className="text-sm font-medium">{config.label}</span>
                    {selected && (
                      <div className="ml-auto w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Schedule */}
          <div className="bg-card border rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-blue-500" />
              <h2 className="font-display font-bold">Jadwal</h2>
            </div>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={e => setScheduledAt(e.target.value)}
              min={new Date().toISOString().slice(0, 16)}
              className="w-full bg-muted/30 border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <p className="text-xs text-muted-foreground mt-2">
              Kosongkan untuk simpan sebagai draft
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="space-y-2">
            <button
              onClick={() => handleSubmit('SCHEDULED')}
              disabled={submitLoading || !scheduledAt}
              className="w-full flex items-center justify-center gap-2 bg-primary hover:opacity-90 disabled:opacity-50 text-white py-3 rounded-xl font-semibold text-sm transition-opacity"
            >
              {submitLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Jadwalkan Post
            </button>
            <button
              onClick={() => handleSubmit('DRAFT')}
              disabled={submitLoading}
              className="w-full flex items-center justify-center gap-2 border bg-card hover:bg-muted/50 py-3 rounded-xl font-semibold text-sm transition-colors"
            >
              <Save className="w-4 h-4" />
              Simpan Draft
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}