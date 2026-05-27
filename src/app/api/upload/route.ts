import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { uploadMedia } from "@/lib/cloudinary"

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const formData = await req.formData()
    const files = formData.getAll("files") as File[]

    if (files.length === 0) {
      return NextResponse.json({ error: "Tidak ada file" }, { status: 400 })
    }

    const uploadPromises = files.map(async (file) => {
      const buffer = Buffer.from(await file.arrayBuffer())
      const result = await uploadMedia(buffer, {
        folder: `sosmedku/${session.user!.id}`,
        resource_type: file.type.startsWith("video/") ? "video" : "image",
      })
      return result.url
    })

    const urls = await Promise.all(uploadPromises)
    return NextResponse.json({ urls })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Gagal upload file" }, { status: 500 })
  }
}
