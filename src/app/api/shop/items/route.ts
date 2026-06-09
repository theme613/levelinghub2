import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const items = await prisma.shopItem.findMany({
      orderBy: { createdAt: 'desc' }
    })
    console.log('Fetched items length:', items.length)
    return NextResponse.json({ items })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
