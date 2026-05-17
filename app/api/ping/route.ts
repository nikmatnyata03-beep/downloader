import { NextRequest, NextResponse } from 'next/server'

// QStash akan POST ke endpoint ini setiap 10 menit
// Verifikasi signature agar hanya QStash yang bisa akses
export async function POST(req: NextRequest) {
  const signature = req.headers.get('upstash-signature')
  const token = process.env.QSTASH_TOKEN

  // Jika QSTASH_TOKEN di-set, validasi signature sederhana
  // Untuk produksi gunakan @upstash/qstash verifier
  if (token && !signature) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const now = new Date().toISOString()
  console.log(`[keep-alive] ping received at ${now}`)

  return NextResponse.json({
    ok: true,
    message: 'pong',
    timestamp: now,
    uptime: process.uptime(),
  })
}

// GET untuk manual test di browser
export async function GET() {
  return NextResponse.json({
    ok: true,
    message: 'ping endpoint active',
    timestamp: new Date().toISOString(),
  })
}
