import { prisma } from '@/lib/prisma'
import { NextRequest } from 'next/server'
import { auth } from '@clerk/nextjs/server'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const { name, description, price, pointsAward, imageUrl, stock } = body

    if (!name || price == null || pointsAward == null || stock == null) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const item = await prisma.shopItem.create({
      data: {
        name,
        description: description || null,
        price: parseFloat(price),
        pointsAward: parseInt(pointsAward),
        imageUrl: imageUrl || null,
        stock: parseInt(stock)
      }
    })

    return Response.json({ success: true, item })
  } catch (error) {
    console.error(error)
    return Response.json({ error: 'Failed to create item' }, { status: 500 })
  }
}
