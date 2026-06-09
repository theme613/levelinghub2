import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { NextRequest } from 'next/server'

export async function PATCH(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { username, deliveryAddress } = body

  const data: { username?: string; deliveryAddress?: string } = {}

  if (username !== undefined) {
    const trimmed = username.trim()
    if (!trimmed || trimmed.length < 2) {
      return Response.json({ error: 'Username must be at least 2 characters.' }, { status: 400 })
    }
    if (trimmed.length > 30) {
      return Response.json({ error: 'Username must be 30 characters or less.' }, { status: 400 })
    }
    data.username = trimmed
  }

  if (deliveryAddress !== undefined) {
    data.deliveryAddress = deliveryAddress.trim() || null
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data,
    select: { username: true, deliveryAddress: true, email: true },
  })

  return Response.json(updated)
}
