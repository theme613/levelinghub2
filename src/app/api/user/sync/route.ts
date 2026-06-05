import { auth, currentUser } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { NextRequest } from 'next/server'

export async function POST(_req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const clerkUser = await currentUser()
  if (!clerkUser) return Response.json({ error: 'User not found' }, { status: 404 })

  const email = clerkUser.emailAddresses[0]?.emailAddress ?? ''
  const username =
    clerkUser.username ??
    clerkUser.firstName ??
    email.split('@')[0] ??
    'User'

  const user = await prisma.user.upsert({
    where: { id: userId },
    update: { email, username },
    create: { id: userId, email, username, balance: 0 },
  })

  return Response.json({ user })
}
