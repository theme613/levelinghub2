import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import Database from 'better-sqlite3'
import path from 'node:path'

const dbPath = path.join(process.cwd(), 'prisma', 'dev.db')
const sqlite = new Database(dbPath)
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` })
const prisma = new PrismaClient({ adapter })

async function main() {
  await prisma.shopItem.createMany({
    data: [
      {
        name: 'Pokemon TCG Booster Box (Temporal Forces)',
        description: 'A full booster box containing 36 packs.',
        price: 450.0,
        pointsAward: 450,
        imageUrl: 'https://images.unsplash.com/photo-1613771404721-1f92d799e49f?w=400&q=80',
        stock: 50,
      },
      {
        name: 'K-Pop Mystery Album (Random Artist)',
        description: 'Includes 1 random signed album and photocards.',
        price: 120.0,
        pointsAward: 120,
        imageUrl: 'https://images.unsplash.com/photo-1621252171569-b5d1e2e34789?w=400&q=80',
        stock: 30,
      },
      {
        name: 'Premium Display Case for Collectibles',
        description: 'Acrylic display case for your prized pulls.',
        price: 45.0,
        pointsAward: 45,
        imageUrl: 'https://images.unsplash.com/photo-1596704017254-9bd121b6e0b7?w=400&q=80',
        stock: 100,
      },
      {
        name: 'Virtual High-Tier Starter Pack',
        description: 'Instantly grants RM100 value in rolls, plus exclusive badges.',
        price: 99.0,
        pointsAward: 200,
        imageUrl: 'https://images.unsplash.com/photo-1607519154462-817ab57cdcb8?w=400&q=80',
        stock: 999,
      }
    ]
  })
  console.log('Seeded shop items.')
}

main().catch(console.error)
