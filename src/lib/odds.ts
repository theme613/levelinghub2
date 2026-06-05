export type PackType = 'normal' | 'high_class' | 'premium' | 'ultra'
export type ItemCategory = 'pokemon' | 'kpop' | 'electronics'

export const PACK_COSTS: Record<PackType, number> = {
  normal: 20,
  high_class: 50,
  premium: 150,
  ultra: 250
}

export type RollTier = {
  id: string
  label: string
  rarity: string
  probability: number
  color: string
  minAmount: number
  maxAmount: number
}

const BASE_STYLES = [
  { id: 'common', label: 'Common Drop', rarity: 'D', probability: 43, color: '#4ade80' },
  { id: 'uncommon', label: 'Uncommon Drop', rarity: 'C', probability: 30, color: '#ef4444' },
  { id: 'rare', label: 'Rare Drop', rarity: 'B', probability: 22, color: '#3b82f6' },
  { id: 'epic', label: 'Epic Drop', rarity: 'A', probability: 3.5, color: '#a855f7' },
  { id: 'legendary', label: 'Legendary Drop', rarity: 'S', probability: 1.4, color: '#eab308' },
  { id: 'mythic', label: 'Mythic Drop', rarity: 'SS', probability: 0.1, color: '#d946ef' },
]

export const NORMAL_TIERS: RollTier[] = [
  { ...BASE_STYLES[0], minAmount: 8.00, maxAmount: 12.00 },
  { ...BASE_STYLES[1], minAmount: 12.00, maxAmount: 18.00 },
  { ...BASE_STYLES[2], minAmount: 18.00, maxAmount: 28.00 },
  { ...BASE_STYLES[3], minAmount: 30.00, maxAmount: 45.00 },
  { ...BASE_STYLES[4], minAmount: 60.00, maxAmount: 90.00 },
  { ...BASE_STYLES[5], minAmount: 200.00, maxAmount: 360.00 },
]

export const HIGH_CLASS_TIERS: RollTier[] = [
  { ...BASE_STYLES[0], minAmount: 20.00, maxAmount: 30.00 },
  { ...BASE_STYLES[1], minAmount: 30.00, maxAmount: 45.00 },
  { ...BASE_STYLES[2], minAmount: 45.00, maxAmount: 70.00 },
  { ...BASE_STYLES[3], minAmount: 80.00, maxAmount: 120.00 },
  { ...BASE_STYLES[4], minAmount: 150.00, maxAmount: 220.00 },
  { ...BASE_STYLES[5], minAmount: 400.00, maxAmount: 700.00 },
]

export const PREMIUM_TIERS: RollTier[] = [
  { ...BASE_STYLES[0], minAmount: 60.00, maxAmount: 90.00 },
  { ...BASE_STYLES[1], minAmount: 90.00, maxAmount: 140.00 },
  { ...BASE_STYLES[2], minAmount: 140.00, maxAmount: 220.00 },
  { ...BASE_STYLES[3], minAmount: 220.00, maxAmount: 330.00 },
  { ...BASE_STYLES[4], minAmount: 350.00, maxAmount: 550.00 },
  { ...BASE_STYLES[5], minAmount: 900.00, maxAmount: 1600.00 },
]

export const ULTRA_TIERS: RollTier[] = [
  { ...BASE_STYLES[0], minAmount: 100.00, maxAmount: 150.00 },
  { ...BASE_STYLES[1], minAmount: 150.00, maxAmount: 220.00 },
  { ...BASE_STYLES[2], minAmount: 220.00, maxAmount: 320.00 },
  { ...BASE_STYLES[3], minAmount: 330.00, maxAmount: 500.00 },
  { ...BASE_STYLES[4], minAmount: 550.00, maxAmount: 850.00 },
  { ...BASE_STYLES[5], minAmount: 1500.00, maxAmount: 3000.00 },
]

export function getTiersForPack(pack: PackType): RollTier[] {
  if (pack === 'high_class') return HIGH_CLASS_TIERS
  if (pack === 'premium') return PREMIUM_TIERS
  if (pack === 'ultra') return ULTRA_TIERS
  return NORMAL_TIERS
}

export type RollResult = {
  version: PackType
  tier: RollTier
  amount: number
  itemName?: string
  category?: string
}

export const CATEGORY_ITEMS: Record<ItemCategory, Record<string, string[]>> = {
  pokemon: {
    common: ['Common Base Set Card', 'Holo Energy Card', 'Common Trainer Card', 'Standard Reverse Holo', 'V Card (Basic)'],
    uncommon: ['Uncommon Reverse Holo', 'VMAX Card', 'Radiant Pokemon', 'Trainer Gallery Card', 'Full Art Trainer'],
    rare: ['Secret Rare Energy', 'Alternate Art V', 'Gold Secret Rare', 'Rainbow Rare VMAX', 'Promotional Box Exclusive'],
    epic: ['Vintage Base Set Holo', 'Alternate Art VMAX', 'Charizard VMAX Shiny', 'Shining Pokemon (Neo Series)'],
    legendary: ['1st Edition Base Set Holo', 'Gold Star Pokemon', 'Mario Pikachu Promo', 'Poncho Pikachu Promo'],
    mythic: ['Pikachu Illustrator', '1st Edition Shadowless Charizard', 'Umbreon Gold Star (POP Series 5)', 'Trophy Kangaskhan']
  },
  kpop: {
    common: ['Standard Photocard', 'Sticker Set', 'Lanyard', 'Keyring', 'Mini Poster'],
    uncommon: ['Pre-order Benefit Photocard', 'Acrylic Standee', 'Trading Card (Special)', 'Tour T-Shirt', 'Photobook'],
    rare: ['Broadcast Photocard', 'Signed Album (Generic)', 'Official Lightstick', 'Season\'s Greetings Set', 'Tour Hoodie'],
    epic: ['Signed Polaroid', 'Limited Edition Vinyl', 'VIP Tour Merch Package', 'Fansign Exclusive Photocard'],
    legendary: ['Hand-written Letter from Idol', 'Stage Worn Outfit Piece', '1st Anniversary Limited Merch'],
    mythic: ['Exclusive 1-of-1 Signed Polaroid', 'All-Access Backstage Pass (Replica)', 'Debut Showcase Exclusive Ticket']
  },
  electronics: {
    common: ['Wired Earbuds', 'USB-C Cable (2m)', 'Phone Case', 'Screen Protector', 'Mouse Pad'],
    uncommon: ['Wireless Mouse', 'Power Bank (10000mAh)', 'Bluetooth Speaker', 'Smart Plug', 'Desk Lamp'],
    rare: ['Mechanical Keyboard', 'Gaming Headset', '1TB NVMe SSD', 'Smartwatch (Entry)', 'Webcam (1080p)'],
    epic: ['AirPods Pro 2', 'Nintendo Switch Lite', '27" 144Hz Monitor', 'Apple TV 4K', 'Oculus Quest 2'],
    legendary: ['PlayStation 5', 'iPhone 15 Pro', 'Steam Deck OLED', 'iPad Pro M4', 'GeForce RTX 4080'],
    mythic: ['GeForce RTX 4090', 'MacBook Pro M3 Max', 'Sony A7 IV Camera', 'LG OLED 65" C3 TV']
  }
}

// ─── Engine ─────────────────────────────────────────────────────────────────
function rollWithOdds<T extends { probability: number }>(tiers: T[]): T {
  const rand = Math.random() * 100
  let cumulative = 0
  for (const tier of tiers) {
    cumulative += tier.probability
    if (rand < cumulative) return tier
  }
  return tiers[tiers.length - 1]
}

export function rollPack(pack: PackType, category?: ItemCategory): RollResult {
  const tiers = getTiersForPack(pack)
  const tier = rollWithOdds(tiers)
  // Calculate random amount within range
  const amount = parseFloat((Math.random() * (tier.maxAmount - tier.minAmount) + tier.minAmount).toFixed(2))
  
  let itemName: string | undefined
  if (category && CATEGORY_ITEMS[category]) {
    const pool = CATEGORY_ITEMS[category][tier.id]
    if (pool && pool.length > 0) {
      itemName = pool[Math.floor(Math.random() * pool.length)]
    }
  }

  return { version: pack, tier, amount, itemName, category }
}

export function getRarityScore(tierId: string): number {
  const map: Record<string, number> = {
    common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5, mythic: 6
  }
  return map[tierId] ?? 1
}
