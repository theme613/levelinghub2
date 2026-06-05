import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { NextRequest } from 'next/server'
import { RollTier, BUDGET_TIERS } from '@/lib/odds'

export type InventoryItemView = {
  id: string
  tier: RollTier
  amount?: number // Only for V1
  sellValue: number
  version: string
  status: string
  itemName?: string
  category?: string
}

export async function GET(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const items = await prisma.inventoryItem.findMany({
      where: { userId, status: 'OWNED' },
      orderBy: { createdAt: 'desc' }
    })

    const inventory: InventoryItemView[] = items.map(item => {
      let tier = BUDGET_TIERS.find(t => t.id === item.tierId)
      let sellValue = item.amount ?? 0

      if (!tier) {
        tier = { id: item.tierId, label: 'Unknown', rarity: '???', probability: 0, color: '#999', minAmount: 0, maxAmount: 0 }
      }

      return {
        id: item.id,
        tier,
        amount: item.amount || undefined,
        sellValue,
        version: item.version,
        status: item.status,
        itemName: item.itemName || undefined,
        category: item.category || undefined
      }
    })

    return Response.json({ inventory })
  } catch (error) {
    console.error('Inventory error:', error)
    return Response.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
