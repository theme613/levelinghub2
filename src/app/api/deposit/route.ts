import { auth, currentUser } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { NextRequest } from 'next/server'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  const clerkUser = await currentUser()

  const body = await req.json()
  const amount = parseFloat(body.amount)

  if (!amount || amount <= 0 || amount > 10000) {
    return Response.json({ error: 'Invalid amount. Must be between RM 1 and RM 10,000.' }, { status: 400 })
  }

  const [deposit, user] = await prisma.$transaction([
    prisma.user.upsert({
      where: { id: userId },
      update: { balance: { increment: amount } },
      create: {
        id: userId,
        email: clerkUser?.emailAddresses[0]?.emailAddress ?? '',
        username: clerkUser?.username ?? clerkUser?.firstName ?? 'Unknown',
        balance: amount,
      },
      select: { balance: true },
    }),
    prisma.deposit.create({
      data: { userId, amount, note: body.note ?? 'Manual deposit' },
    }),
  ])

  return Response.json({ deposit, newBalance: user.balance })
}

export async function GET() {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const deposits = await prisma.deposit.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 20,
  })

  return Response.json({ deposits })
}
