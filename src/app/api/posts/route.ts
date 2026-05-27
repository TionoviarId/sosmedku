import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { schedulePost } from "@/lib/queue"
import { z } from "zod"

const createPostSchema = z.object({
  caption: z.string().min(1),
  mediaUrls: z.array(z.string()).default([]),
  platforms: z.array(z.string()).min(1),
  hashtags: z.array(z.string()).default([]),
  status: z.enum(["DRAFT", "SCHEDULED"]).default("DRAFT"),
  scheduledAt: z.string().nullable().default(null),
})

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const status = searchParams.get("status")
  const limit = parseInt(searchParams.get("limit") ?? "50")

  const posts = await prisma.post.findMany({
    where: {
      userId: session.user!.id as string,
      ...(status ? { status: status as any } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { analytics: true },
  })

  return NextResponse.json({ posts })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const body = await req.json()
    const data = createPostSchema.parse(body)

    const post = await prisma.post.create({
      data: {
        userId: session.user!.id as string,
        caption: data.caption,
        mediaUrls: data.mediaUrls,
        platforms: data.platforms as any,
        hashtags: data.hashtags,
        status: data.status,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
      },
    })

    // Queue untuk auto-publish kalau SCHEDULED
    if (data.status === "SCHEDULED" && data.scheduledAt) {
      await schedulePost(post.id, new Date(data.scheduledAt))
    }

    return NextResponse.json({ post }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Data tidak valid", details: error.errors }, { status: 400 })
    }
    console.error(error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
