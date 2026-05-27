import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getAnalytics } from "@/lib/ayrshare"

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { postId } = await req.json()

    const post = await prisma.post.findFirst({
      where: { id: postId, userId: session.user!.id as string },
    })

    if (!post || !post.ayrsharePostId) {
      return NextResponse.json({ error: "Post belum dipublish atau tidak ditemukan" }, { status: 400 })
    }

    const data = await getAnalytics(post.ayrsharePostId, post.platforms)
    if (!data) return NextResponse.json({ error: "Gagal fetch analytics" }, { status: 500 })

    // Simpan analytics ke DB
    const saved = await Promise.all(
      post.platforms.map(async (platform) => {
        const platformData = data[platform.toLowerCase()] ?? {}
        return prisma.postAnalytics.create({
          data: {
            postId: post.id,
            platform,
            likes: platformData.likes ?? 0,
            comments: platformData.comments ?? 0,
            shares: platformData.shares ?? 0,
            views: platformData.views ?? 0,
            reach: platformData.reach ?? 0,
          },
        })
      })
    )

    return NextResponse.json({ analytics: saved })
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const analytics = await prisma.postAnalytics.findMany({
    where: { post: { userId: session.user!.id as string } },
    include: { post: { select: { caption: true, mediaUrls: true, platforms: true } } },
    orderBy: { fetchedAt: "desc" },
  })

  return NextResponse.json({ analytics })
}
