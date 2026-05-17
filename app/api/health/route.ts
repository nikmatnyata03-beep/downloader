import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'MediaDL',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    node: process.version,
  })
}
