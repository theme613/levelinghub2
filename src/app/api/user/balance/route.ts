import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { balance: true, username: true, email: true, createdAt: true },
  })

  if (!user) return Response.json({ error: 'User not found' }, { status: 404 })

  return Response.json(user)
}
