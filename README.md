# SosmedKu 🚀

Platform manajemen sosial media all-in-one untuk kreator & UMKM Indonesia.

## Fitur

- 📅 **Kalender Jadwal Visual** — Drag & drop, tampilan bulanan/mingguan/harian
- 🤖 **AI Caption Generator** — Generate caption + hashtag otomatis dengan Claude AI
- ⚡ **Auto-publish** — Posting otomatis ke semua platform tepat waktu
- 👥 **Kolaborasi Tim** — Invite anggota, set role, gratis
- 📊 **Analytics** — Lihat performa postingan dalam satu dashboard
- 🇮🇩 **Fokus Indonesia** — UI Bahasa Indonesia, template lokal

## Tech Stack

- **Frontend & Backend**: Next.js 14 (App Router)
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: NextAuth v5
- **Job Scheduler**: BullMQ + Redis
- **Media Storage**: Cloudinary
- **Auto-publish**: Ayrshare API
- **AI Caption**: Anthropic Claude API
- **UI**: Tailwind CSS + Shadcn/UI + FullCalendar

---

## Setup & Instalasi

### 1. Clone & Install

```bash
git clone <repo-url>
cd sosmedku
npm install
```

### 2. Setup Environment Variables

Salin `.env.example` ke `.env.local` dan isi semua variabelnya:

```bash
cp .env.example .env.local
```

Daftar API key yang dibutuhkan:

| Service | Link Daftar | Keterangan |
|---|---|---|
| **Supabase** (Database) | https://supabase.com | Buat project baru, copy connection string |
| **Upstash** (Redis) | https://upstash.com | Buat Redis database, copy URL |
| **Cloudinary** (Media) | https://cloudinary.com | Buat akun, copy credentials |
| **Ayrshare** (Auto-publish) | https://ayrshare.com | Daftar, copy API key |
| **Anthropic** (AI) | https://console.anthropic.com | Buat API key |
| **Google OAuth** (Login) | https://console.cloud.google.com | Buat OAuth 2.0 credentials |

### 3. Setup Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema ke database
npm run db:push
```

### 4. Jalankan Development Server

Buka **2 terminal**:

**Terminal 1 — Next.js:**
```bash
npm run dev
```

**Terminal 2 — BullMQ Worker (untuk auto-publish):**
```bash
npm run worker
```

Buka http://localhost:3000

---

## Struktur Project

```
sosmedku/
├── src/
│   ├── app/
│   │   ├── api/                  # API Routes
│   │   │   ├── auth/             # NextAuth + Register
│   │   │   ├── posts/            # CRUD postingan
│   │   │   ├── ai/caption/       # AI caption generator
│   │   │   ├── upload/           # Upload media ke Cloudinary
│   │   │   ├── social-accounts/  # Manajemen akun sosmed
│   │   │   ├── analytics/        # Analytics data
│   │   │   └── team/             # Manajemen tim
│   │   ├── dashboard/            # Dashboard pages
│   │   │   ├── page.tsx          # Home dashboard
│   │   │   ├── calendar/         # Kalender jadwal
│   │   │   ├── create/           # Buat postingan baru
│   │   │   ├── analytics/        # Analytics page
│   │   │   └── settings/         # Pengaturan akun & tim
│   │   ├── login/                # Halaman login/register
│   │   └── page.tsx              # Landing page
│   ├── components/
│   │   ├── dashboard/            # Dashboard components
│   │   └── ui/                   # Shadcn UI components
│   ├── lib/
│   │   ├── auth.ts               # NextAuth config
│   │   ├── prisma.ts             # Prisma client
│   │   ├── ayrshare.ts           # Ayrshare integration
│   │   ├── cloudinary.ts         # Cloudinary upload
│   │   ├── queue.ts              # BullMQ queue
│   │   └── utils.ts              # Helper functions
│   ├── hooks/
│   │   └── use-toast.ts          # Toast hook
│   ├── types/
│   │   └── index.ts              # TypeScript types
│   ├── worker/
│   │   └── index.ts              # BullMQ worker
│   └── middleware.ts             # Auth middleware
├── prisma/
│   └── schema.prisma             # Database schema
├── .env.example                  # Template environment variables
└── package.json
```

---

## Deployment ke Vercel

1. Push code ke GitHub
2. Connect repo di https://vercel.com
3. Tambahkan semua environment variables di Vercel dashboard
4. Deploy!

> **Catatan**: BullMQ worker tidak bisa jalan di Vercel (serverless). Untuk production, jalankan worker di:
> - **Railway** (paling mudah) — https://railway.app
> - **Render** — https://render.com
> - **VPS** (DigitalOcean, dll)

### Deploy Worker ke Railway

```bash
# Tambahkan di package.json scripts:
"worker": "tsx src/worker/index.ts"

# Di Railway, set start command:
npm run worker
```

---

## Cara Pakai

### 1. Hubungkan Akun Sosmed
Masuk ke **Pengaturan → Akun Sosmed** → tambahkan username tiap platform

### 2. Buat Postingan
- Masuk ke **Buat Post**
- Upload foto/video (opsional)
- Ketik deskripsi → klik **Generate** untuk AI caption
- Pilih platform tujuan
- Set jadwal → klik **Jadwalkan Post**

### 3. Monitor di Kalender
Semua jadwal postingan tampil di **Kalender** — klik event untuk lihat detail

### 4. Lihat Analytics
Pergi ke **Analytics** untuk lihat performa semua postingan

---

## Lisensi

MIT — bebas digunakan dan dimodifikasi
