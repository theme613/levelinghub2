import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { NextRequest } from 'next/server'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { itemIds } = await req.json()
    if (!itemIds || !Array.isArray(itemIds) || itemIds.length === 0) {
      return Response.json({ error: 'Item IDs required' }, { status: 400 })
    }

    const items = await prisma.inventoryItem.findMany({
      where: {
        id: { in: itemIds },
        userId: userId,
        status: 'OWNED'
      }
    })

    if (items.length === 0) {
      return Response.json({ error: 'No valid items found' }, { status: 404 })
    }

    const validItemIds = items.map(i => i.id)

    // Mark as SHIPPED
    await prisma.inventoryItem.updateMany({
      where: { id: { in: validItemIds } },
      data: { status: 'SHIPPED' }
    })

    return Response.json({ success: true, shippedIds: validItemIds })
  } catch (error) {
    console.error('Mass Ship error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
