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

    const sellValue = item.amount ?? 0

    // Atomic transaction: mark sold and increment balance
    const [_updatedItem, updatedUser] = await prisma.$transaction([
      prisma.inventoryItem.update({
        where: { id: itemId },
        data: { status: 'SOLD' }
      }),
      prisma.user.update({
        where: { id: userId },
        data: { balance: { increment: sellValue } },
        select: { balance: true }
      })
    ])

    return Response.json({ success: true, newBalance: updatedUser.balance, soldAmount: sellValue })
  } catch (error) {
    console.error('Sell error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
