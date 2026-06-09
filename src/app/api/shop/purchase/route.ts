import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { NextRequest } from 'next/server'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { shopItemId, quantity = 1 } = body

  if (!shopItemId || quantity <= 0) {
    return Response.json({ error: 'Invalid item or quantity.' }, { status: 400 })
  }

  // Get user and item
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) return Response.json({ error: 'User not found' }, { status: 404 })

  const item = await prisma.shopItem.findUnique({ where: { id: shopItemId } })
  if (!item) return Response.json({ error: 'Item not found' }, { status: 404 })

  if (item.stock < quantity) {
    return Response.json({ error: 'Not enough stock available.' }, { status: 400 })
  }

  const totalCost = item.price * quantity
  const totalPoints = item.pointsAward * quantity

  if (user.balance < totalCost) {
    return Response.json({ error: `Insufficient balance. Need RM ${totalCost.toFixed(2)}, have RM ${user.balance.toFixed(2)}.` }, { status: 402 })
  }

  // Execute purchase
  const [purchase, updatedUser, updatedItem] = await prisma.$transaction([
    prisma.purchase.create({
      data: {
        userId,
        shopItemId,
        amount: totalCost,
        pointsEarned: totalPoints,
      }
    }),
    prisma.user.update({
      where: { id: userId },
      data: {
        balance: { decrement: totalCost },
        points: { increment: totalPoints }
      },
      select: { balance: true, points: true, tickets: true }
    }),
    prisma.shopItem.update({
      where: { id: shopItemId },
      data: { stock: { decrement: quantity } }
    })
  ])

  return Response.json({ purchase, newBalance: updatedUser.balance, newPoints: updatedUser.points })
}
