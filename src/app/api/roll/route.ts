import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { NextRequest } from 'next/server'
import { rollPack, PACK_COSTS, PackType } from '@/lib/odds'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const version: PackType = ['normal', 'high_class', 'premium', 'ultra'].includes(body.version) ? body.version : 'normal'
  const category = ['pokemon', 'kpop', 'electronics'].includes(body.category) ? body.category : undefined
  const quantity = Math.min(Math.max(parseInt(body.quantity) || 1, 1), 50)
  const totalCost = quantity * PACK_COSTS[version]

  const currency = ['RM', 'TICKETS'].includes(body.currency) ? body.currency : 'RM'

  // Check balance
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { balance: true, tickets: true } })
  if (!user) return Response.json({ error: 'User not found' }, { status: 404 })

  if (currency === 'RM' && user.balance < totalCost) {
    return Response.json({ error: `Insufficient balance. Need RM ${totalCost.toFixed(2)}, have RM ${user.balance.toFixed(2)}.` }, { status: 402 })
  }
  if (currency === 'TICKETS' && user.tickets < quantity) {
    return Response.json({ error: `Insufficient tickets. Need ${quantity} 🎟️, have ${user.tickets} 🎟️.` }, { status: 402 })
  }

  // Run RNG
  const results = Array.from({ length: quantity }, () => rollPack(version, category))

  // Atomic: deduct balance + save roll + save inventory items
  const rollId = crypto.randomUUID()
  const inventoryData = results.map(r => ({
    userId,
    rollId,
    version,
    tierId: r.tier.id,
    amount: r.amount,
    itemName: r.itemName,
    category: r.category,
    status: 'OWNED',
  }))

  const userUpdateData: any = {}
  if (currency === 'RM') userUpdateData.balance = { decrement: totalCost }
  if (currency === 'TICKETS') userUpdateData.tickets = { decrement: quantity }

  const [roll, updatedUser, ..._items] = await prisma.$transaction([
    prisma.roll.create({
      data: {
        id: rollId,
        userId,
        version,
        quantity,
        totalCost,
        results: JSON.stringify(results),
      },
    }),
    prisma.user.update({
      where: { id: userId },
      data: userUpdateData,
      select: { balance: true, points: true, tickets: true },
    }),
    ...inventoryData.map(data => prisma.inventoryItem.create({ data }))
  ])

  return Response.json({
    rollId: roll.id,
    version,
    quantity,
    totalCost,
    results,
    newBalance: updatedUser.balance,
    newPoints: updatedUser.points,
    newTickets: updatedUser.tickets,
  })
}
