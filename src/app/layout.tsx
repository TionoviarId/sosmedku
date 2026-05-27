import type { Metadata } from "next"
import { Plus_Jakarta_Sans, Syne, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
})

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
})

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
})

export const metadata: Metadata = {
  title: "SosmedKu — Manajemen Sosial Media",
  description: "Jadwalkan dan kelola semua postingan sosmed kamu di satu tempat",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${plusJakarta.variable} ${syne.variable} ${jetbrains.variable} font-sans antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  )
}
