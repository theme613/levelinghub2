import { auth, currentUser } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  let user = await prisma.user.findUnique({
    where: { id: userId },
    select: { balance: true, points: true, tickets: true, username: true, email: true, createdAt: true, deliveryAddress: true },
  })

  if (!user) {
    const clerkUser = await currentUser()
    user = await prisma.user.create({
      data: {
        id: userId,
        email: clerkUser?.emailAddresses[0]?.emailAddress ?? '',
        username: clerkUser?.username ?? clerkUser?.firstName ?? 'Unknown',
        balance: 0,
        points: 0,
        tickets: 0,
      },
      select: { balance: true, points: true, tickets: true, username: true, email: true, createdAt: true, deliveryAddress: true }
    })
  }

  return Response.json(user)
}
