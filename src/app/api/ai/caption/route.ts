import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import Groq from "groq-sdk"

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const TONE_MAP: Record<string, string> = {
  santai: "santai dan friendly, seperti ngobrol dengan teman",
  formal: "profesional dan formal",
  lucu: "lucu, humoris, dan menghibur",
  informatif: "informatif dan edukatif",
  promosi: "persuasif untuk promosi produk/jasa",
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { prompt, platforms, tone, mediaUrls } = await req.json()

    const platformList = Array.isArray(platforms) && platforms.length > 0
      ? platforms.join(", ")
      : "Instagram"

    const toneDesc = TONE_MAP[tone] ?? "santai dan friendly"

    const systemPrompt = `Kamu adalah content writer sosial media Indonesia yang kreatif dan berpengalaman. 
Selalu kembalikan response dalam format JSON valid tanpa markdown, tanpa backtick, tanpa penjelasan tambahan.`

    const userPrompt = `Buat caption untuk postingan sosial media dengan detail berikut:
${prompt ? `- Deskripsi tambahan dari user: ${prompt}` : '- Buat caption berdasarkan gambar yang diberikan'}
- Platform target: ${platformList}
- Tone: ${toneDesc}

Ketentuan:
- Tulis dalam Bahasa Indonesia yang natural
- Caption maksimal 300 kata
- Sertakan call-to-action yang relevan
- Gunakan emoji yang relevan tapi tidak berlebihan
${mediaUrls?.length > 0 ? '- Analisis gambar yang diberikan dan buat caption yang relate dengan konten gambar' : ''}

Format JSON response (tanpa backtick):
{
  "caption": "teks caption di sini",
  "hashtags": ["hashtag1", "hashtag2", "hashtag3"]
}`

    // Kalau ada gambar, pakai vision model
    const hasImages = mediaUrls && mediaUrls.length > 0 && 
      mediaUrls.some((url: string) => url.match(/\.(jpg|jpeg|png|gif|webp)$/i) || url.includes('cloudinary'))

    let text = ''

    if (hasImages) {
      // Pakai llama-4-scout untuk vision
      const imageUrl = mediaUrls[0] // Analisis gambar pertama

      const completion = await groq.chat.completions.create({
        model: "meta-llama/llama-4-scout-17b-16e-instruct",
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: { url: imageUrl },
              },
              {
                type: "text",
                text: userPrompt,
              },
            ],
          },
        ],
        temperature: 0.7,
        max_tokens: 1024,
      })

      text = completion.choices[0]?.message?.content ?? ""
    } else {
      // Tanpa gambar, pakai model teks biasa
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 1024,
      })

      text = completion.choices[0]?.message?.content ?? ""
    }

    try {
      const clean = text.replace(/```json|```/g, "").trim()
      const parsed = JSON.parse(clean)
      return NextResponse.json({
        caption: parsed.caption,
        hashtags: parsed.hashtags ?? [],
      })
    } catch {
      return NextResponse.json({ caption: text, hashtags: [] })
    }
  } catch (error: any) {
    console.error("Groq error:", error)
    return NextResponse.json({ error: "Gagal generate caption: " + error.message }, { status: 500 })
  }
}