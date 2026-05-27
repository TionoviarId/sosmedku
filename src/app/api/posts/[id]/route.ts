import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { schedulePost, cancelScheduledPost } from "@/lib/queue"

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const post = await prisma.post.findFirst({
    where: { id: params.id, userId: session.user!.id as string },
    include: { analytics: true },
  })

  if (!post) return NextResponse.json({ error: "Post tidak ditemukan" }, { status: 404 })

  return NextResponse.json({ post })
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const body = await req.json()

    const existing = await prisma.post.findFirst({
      where: { id: params.id, userId: session.user!.id as string },
    })
    if (!existing) return NextResponse.json({ error: "Post tidak ditemukan" }, { status: 404 })

    // Cancel scheduled job lama kalau ada
    if (existing.status === "SCHEDULED") {
      await cancelScheduledPost(params.id)
    }

    const post = await prisma.post.update({
      where: { id: params.id },
      data: {
        ...(body.caption && { caption: body.caption }),
        ...(body.mediaUrls && { mediaUrls: body.mediaUrls }),
        ...(body.platforms && { platforms: body.platforms }),
        ...(body.hashtags && { hashtags: body.hashtags }),
        ...(body.status && { status: body.status }),
        ...(body.scheduledAt !== undefined && {
          scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : null,
        }),
      },
    })

    // Re-schedule kalau SCHEDULED
    if (body.status === "SCHEDULED" && body.scheduledAt) {
      await schedulePost(post.id, new Date(body.scheduledAt))
    }

    return NextResponse.json({ post })
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const post = await prisma.post.findFirst({
      where: { id: params.id, userId: session.user!.id as string },
    })
    if (!post) return NextResponse.json({ error: "Post tidak ditemukan" }, { status: 404 })

    // Cancel job kalau masih scheduled
    if (post.status === "SCHEDULED") {
      await cancelScheduledPost(params.id)
    }

    await prisma.post.delete({ where: { id: params.id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
