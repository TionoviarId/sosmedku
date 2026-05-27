import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const members = await prisma.teamMember.findMany({
    where: { userId: session.user!.id as string },
  })

  return NextResponse.json({ members })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { email, role } = await req.json()

    if (!email) return NextResponse.json({ error: "Email wajib diisi" }, { status: 400 })

    // Max 3 anggota tim di free plan
    const count = await prisma.teamMember.count({
      where: { userId: session.user!.id as string },
    })
    if (count >= 3) {
      return NextResponse.json({ error: "Maksimal 3 anggota tim di free plan" }, { status: 403 })
    }

    const member = await prisma.teamMember.create({
      data: {
        userId: session.user!.id as string,
        email,
        role: role ?? "EDITOR",
        status: "PENDING",
      },
    })

    // TODO: kirim email undangan ke member.email

    return NextResponse.json({ member }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await req.json()

  await prisma.teamMember.deleteMany({
    where: { id, userId: session.user!.id as string },
  })

  return NextResponse.json({ success: true })
}
