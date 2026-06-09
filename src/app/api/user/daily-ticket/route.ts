import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'

export async function POST() {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  // For demo purposes, we allow claiming 1 free ticket
  const user = await prisma.user.update({
    where: { id: userId },
    data: { tickets: { increment: 1 } },
    select: { tickets: true }
  })

  return Response.json({ success: true, tickets: user.tickets })
}
