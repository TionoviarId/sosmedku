import Link from "next/link"
import { ArrowRight, Calendar, Zap, Users, BarChart3, Sparkles, Check } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#080b14] text-white overflow-hidden">
      {/* Bg effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/15 rounded-full blur-3xl" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="font-display text-2xl font-bold gradient-text">SosmedKu</div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-gray-400 hover:text-white transition-colors text-sm">
            Masuk
          </Link>
          <Link
            href="/login"
            className="bg-violet-600 hover:bg-violet-500 text-white px-5 py-2 rounded-xl text-sm font-medium transition-colors"
          >
            Mulai Gratis
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 text-center px-8 pt-20 pb-32 max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm px-4 py-2 rounded-full mb-8">
          <Sparkles className="w-4 h-4" />
          Dibuat khusus untuk kreator & UMKM Indonesia
        </div>
        <h1 className="font-display text-6xl md:text-7xl font-bold leading-tight mb-6">
          Satu dashboard untuk{" "}
          <span className="gradient-text">semua sosmed</span>
          {" "}kamu
        </h1>
        <p className="text-gray-400 text-xl max-w-2xl mx-auto mb-10">
          Jadwalkan, tulis caption dengan AI, dan publish otomatis ke Instagram, TikTok, Facebook, dan lebih banyak lagi — semuanya gratis.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-8 py-4 rounded-2xl text-lg font-semibold transition-all hover:scale-105"
          >
            Coba Gratis Sekarang
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-8 pb-32 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: <Sparkles className="w-6 h-6 text-violet-400" />,
              title: "AI Caption Generator",
              desc: "Upload foto/video, AI langsung buatkan caption + hashtag relevan dalam Bahasa Indonesia",
            },
            {
              icon: <Calendar className="w-6 h-6 text-teal-400" />,
              title: "Kalender Jadwal Visual",
              desc: "Drag & drop postingan di kalender. Lihat semua jadwal sebulan ke depan sekaligus",
            },
            {
              icon: <Zap className="w-6 h-6 text-yellow-400" />,
              title: "Auto-publish",
              desc: "Set jadwal sekali, sistem otomatis publish tepat waktu ke semua platform yang dipilih",
            },
            {
              icon: <Users className="w-6 h-6 text-blue-400" />,
              title: "Kolaborasi Tim",
              desc: "Invite anggota tim, set role, dan approve konten sebelum dipublish — gratis",
            },
            {
              icon: <BarChart3 className="w-6 h-6 text-pink-400" />,
              title: "Analytics Sederhana",
              desc: "Lihat performa postingan dalam Bahasa Indonesia, tanpa angka yang bikin pusing",
            },
            {
              icon: <span className="text-2xl">🇮🇩</span>,
              title: "Fokus Indonesia",
              desc: "Template lokal, kalender hari libur nasional, dan hashtag trending Indonesia",
            },
          ].map((f, i) => (
            <div
              key={i}
              className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-colors"
            >
              <div className="mb-4">{f.icon}</div>
              <h3 className="font-display font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="relative z-10 px-8 pb-32 max-w-2xl mx-auto text-center">
        <h2 className="font-display text-4xl font-bold mb-4">Gratis. Serius.</h2>
        <p className="text-gray-400 mb-10">Tidak butuh kartu kredit.</p>
        <div className="bg-white/5 border border-violet-500/30 rounded-3xl p-8">
          <div className="text-5xl font-display font-bold mb-2">Rp 0</div>
          <div className="text-gray-400 mb-8">untuk selamanya</div>
          <ul className="space-y-3 text-left mb-8">
            {[
              "6 platform sosmed (IG, FB, TikTok, Twitter, LinkedIn, YouTube)",
              "AI caption generator tanpa batas",
              "Kalender jadwal visual",
              "Auto-publish otomatis",
              "Kolaborasi tim (hingga 3 orang)",
              "Analytics dasar",
            ].map((item, i) => (
              <li key={i} className="flex items-center gap-3 text-sm">
                <Check className="w-5 h-5 text-teal-400 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <Link
            href="/login"
            className="block w-full bg-violet-600 hover:bg-violet-500 text-white py-4 rounded-xl font-semibold transition-colors"
          >
            Mulai Sekarang — Gratis
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 text-center pb-10 text-gray-600 text-sm">
        Dibuat dengan ❤️ untuk kreator Indonesia
      </footer>
    </div>
  )
}
