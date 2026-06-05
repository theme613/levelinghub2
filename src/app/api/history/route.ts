import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { NextRequest } from 'next/server'

export async function GET(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = req.nextUrl
  const page = parseInt(searchParams.get('page') ?? '1')
  const take = 10
  const skip = (page - 1) * take

  const [rolls, total] = await prisma.$transaction([
    prisma.roll.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.roll.count({ where: { userId } }),
  ])

  const parsed = rolls.map((r: typeof rolls[number]) => ({
    ...r,
    results: JSON.parse(r.results),
  }))

  return Response.json({ rolls: parsed, total, page, pages: Math.ceil(total / take) })
}
