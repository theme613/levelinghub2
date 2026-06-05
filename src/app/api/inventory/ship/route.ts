import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { NextRequest } from 'next/server'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { itemId } = await req.json()
    if (!itemId) return Response.json({ error: 'Item ID required' }, { status: 400 })

    const item = await prisma.inventoryItem.findUnique({
      where: { id: itemId }
    })

    if (!item || item.userId !== userId) {
      return Response.json({ error: 'Item not found' }, { status: 404 })
    }

    if (item.status !== 'OWNED') {
      return Response.json({ error: 'Item already sold or shipped' }, { status: 400 })
    }

    // Mark as shipped
    await prisma.inventoryItem.update({
      where: { id: itemId },
      data: { status: 'SHIPPED' }
    })

    return Response.json({ success: true })
  } catch (error) {
    console.error('Ship error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
