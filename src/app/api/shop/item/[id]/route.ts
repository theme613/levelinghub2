import { prisma } from '@/lib/prisma'
import { NextRequest } from 'next/server'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  const item = await prisma.shopItem.findUnique({
    where: { id }
  })

  if (!item) {
    return Response.json({ error: 'Item not found' }, { status: 404 })
  }

  // Get recommended items (random 4 other items)
  const allItems = await prisma.shopItem.findMany({
    where: { id: { not: id } }
  })
  const recommended = allItems.sort(() => 0.5 - Math.random()).slice(0, 4)

  return Response.json({ item, recommended })
}
