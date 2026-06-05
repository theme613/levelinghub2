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

    // Fetch items to verify ownership and calculate total sell value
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

    let totalSellValue = 0
    const validItemIds = items.map(i => i.id)

    for (const item of items) {
      totalSellValue += item.amount ?? 0
    }

    // Atomic transaction: mark sold and increment balance
    const [_updatedItems, updatedUser] = await prisma.$transaction([
      prisma.inventoryItem.updateMany({
        where: { id: { in: validItemIds } },
        data: { status: 'SOLD' }
      }),
      prisma.user.update({
        where: { id: userId },
        data: { balance: { increment: totalSellValue } },
        select: { balance: true }
      })
    ])

    return Response.json({ success: true, newBalance: updatedUser.balance, soldAmount: totalSellValue, soldIds: validItemIds })
  } catch (error) {
    console.error('Mass Sell error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
