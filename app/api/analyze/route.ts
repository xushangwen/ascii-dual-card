import { NextRequest, NextResponse } from 'next/server'

const MODEL = 'gemini-3.1-flash-lite-preview'

const PROMPT = `Analyze this image carefully. Respond ONLY with a raw JSON object — no markdown, no code fences, no explanation.

The JSON must have exactly these two fields:
- "title": a short evocative phrase (4-7 words, title case) that captures the soul of what you see
- "description": a rich, philosophical meditation (3-5 sentences) inspired by the subject — weave together observation, metaphor, and a timeless truth. Write in the tradition of Borges, Pessoa, or Marcus Aurelius: unhurried, layered, quietly profound. Avoid clichés. Let the sentences breathe.

Example format:
{"title":"Shadows Cast by Living Things","description":"There is a kind of stillness that is not absence but accumulation — every silence a sediment of words unspoken. To look at something long enough is to begin to understand that all forms are temporary negotiations between matter and time. What we call beauty is often just the moment before disappearance, caught by an eye willing enough to slow down. The ancient Greeks had no single word for blue; perhaps some things only become visible once we learn to name them."}`

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'Missing API key' }, { status: 500 })
  }

  try {
    const { imageBase64 } = await req.json()

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } },
              { text: PROMPT },
            ],
          }],
        }),
      }
    )

    const data = await res.json()
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''

    // Extract JSON even if model wraps it in markdown code fences
    const match = raw.match(/\{[\s\S]*?\}/)
    if (match) {
      const parsed = JSON.parse(match[0])
      return NextResponse.json({
        title: String(parsed.title ?? ''),
        description: String(parsed.description ?? ''),
      })
    }

    return NextResponse.json({
      title: 'A Frame in Time',
      description: 'Every moment contains an entire world, waiting to be seen.',
    })
  } catch {
    return NextResponse.json({
      title: 'A Frame in Time',
      description: 'Every moment contains an entire world, waiting to be seen.',
    })
  }
}
