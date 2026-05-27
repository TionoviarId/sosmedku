import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const accounts = await prisma.socialAccount.findMany({
    where: { userId: session.user!.id as string },
  })

  return NextResponse.json({ accounts })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { platform, username } = await req.json()

    if (!platform || !username) {
      return NextResponse.json({ error: "Platform dan username wajib diisi" }, { status: 400 })
    }

    const account = await prisma.socialAccount.upsert({
      where: {
        userId_platform_username: {
          userId: session.user!.id as string,
          platform,
          username,
        },
      },
      update: { isActive: true },
      create: {
        userId: session.user!.id as string,
        platform,
        username,
        isActive: true,
      },
    })

    return NextResponse.json({ account }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
