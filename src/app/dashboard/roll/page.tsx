'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { PACK_COSTS, PackType, RollResult as BackendRollResult, getTiersForPack, RollTier, ItemCategory } from '@/lib/odds'

type RollResponse = {
  rollId: string
  results: BackendRollResult[]
  newBalance: number
  totalCost: number
  error?: string
}

export default function RollPage() {
  const router = useRouter()
  const { isSignedIn } = useUser()

  const [wallet, setWallet] = useState<{ balance: number, points: number, tickets: number } | null>(null)
  const [currency, setCurrency] = useState<'RM' | 'TICKETS'>('RM')
  const [version, setVersion] = useState<PackType>('normal')
  const [category, setCategory] = useState<ItemCategory>('pokemon')
  const [quantity, setQuantity] = useState(1)
  const [rolling, setRolling] = useState(false)
  
  const [results, setResults] = useState<BackendRollResult[] | null>(null)
  const [revealedIdx, setRevealedIdx] = useState(-1)
  const [error, setError] = useState<string | null>(null)
  
  const [isRoulette, setIsRoulette] = useState(false)
  const [rouletteItems, setRouletteItems] = useState<RollTier[]>([])
  const [rouletteOffset, setRouletteOffset] = useState(0)
  const [rouletteDone, setRouletteDone] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const rouletteTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const gridTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const [skipped, setSkipped] = useState(false)

  const activeTiers = getTiersForPack(version)
  const packCost = PACK_COSTS[version]
  const totalCost = quantity * packCost
  
  let canAfford = false
  if (wallet) {
    if (currency === 'RM') canAfford = wallet.balance >= totalCost
    if (currency === 'TICKETS') canAfford = wallet.tickets >= quantity
  }

  const packMeta: Record<PackType, { name: string; chase: number }> = {
    normal: { name: 'Normal Pack', chase: 360.00 },
    high_class: { name: 'High Class Pack', chase: 700.00 },
    premium: { name: 'Premium Pack', chase: 1600.00 },
    ultra: { name: 'Ultra Pack', chase: 3000.00 }
  }

  useEffect(() => {
    fetch('/api/user/balance').then((r) => r.json()).then((d) => setWallet({ balance: d.balance ?? 0, points: d.points ?? 0, tickets: d.tickets ?? 0 }))
  }, [])

  function generateFakeItems(count: number): RollTier[] {
    return Array.from({ length: count }, () => {
      const rand = Math.random() * 100
      let cumulative = 0
      for (const t of activeTiers) {
        cumulative += t.probability
        if (rand < cumulative) return t
      }
      return activeTiers[activeTiers.length - 1]
    })
  }

  async function handleRoll() {
    if (!isSignedIn) {
      router.push('/sign-in')
      return
    }
    setError(null); setResults(null); setRevealedIdx(-1)
    setRouletteDone(false); setIsRoulette(false); setRouletteOffset(0)
    setSkipped(false)
    if (rouletteTimeoutRef.current) clearTimeout(rouletteTimeoutRef.current)
    if (gridTimeoutRef.current) clearTimeout(gridTimeoutRef.current)
    setRolling(true)
    
    try {
      const res = await fetch('/api/roll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ version, quantity, category, currency }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Roll failed.'); return }
      setWallet(w => w ? { ...w, balance: data.newBalance, points: data.newPoints, tickets: data.newTickets } : w)
      setResults(data.results)
      
      if (quantity === 1) {
        setIsRoulette(true)
        const winIndex = 50
        const items = generateFakeItems(60)
        items[winIndex] = data.results[0].tier 
        setRouletteItems(items)

        setTimeout(() => {
          if (!containerRef.current) return
          const containerWidth = containerRef.current.offsetWidth
          const itemWidth = 140
          const gap = 12
          const itemTotal = itemWidth + gap
          const randomOffset = (Math.random() * (itemWidth - 10)) - ((itemWidth - 10) / 2)
          const distanceToWin = (winIndex * itemTotal) - (containerWidth / 2) + (itemWidth / 2) + randomOffset
          
          setRouletteOffset(distanceToWin)

          rouletteTimeoutRef.current = setTimeout(() => {
            setRouletteDone(true)
            setRevealedIdx(0)
          }, 5500)
        }, 50)
      } else {
        let idx = 0
        const reveal = () => {
          setRevealedIdx(idx)
          idx++
          if (idx < data.results.length) {
            gridTimeoutRef.current = setTimeout(reveal, 600)
          }
        }
        gridTimeoutRef.current = setTimeout(reveal, 400)
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setRolling(false)
    }
  }

  function handleSkip() {
    setSkipped(true)
    if (isRoulette) {
      if (rouletteTimeoutRef.current) clearTimeout(rouletteTimeoutRef.current)
      setRouletteDone(true)
      setRevealedIdx(0)
    } else {
      if (gridTimeoutRef.current) clearTimeout(gridTimeoutRef.current)
      if (results) setRevealedIdx(results.length - 1)
    }
  }

  function resetRoll() {
    setResults(null)
    setRevealedIdx(-1)
    setIsRoulette(false)
    setRouletteDone(false)
    setSkipped(false)
    if (rouletteTimeoutRef.current) clearTimeout(rouletteTimeoutRef.current)
    if (gridTimeoutRef.current) clearTimeout(gridTimeoutRef.current)
  }

  const badgeColors: Record<string, { bg: string, text: string }> = {
    mythic: { bg: '#F5C4B3', text: '#993C1D' },
    legendary: { bg: '#FAC775', text: '#854F0B' },
    epic: { bg: '#CECBF6', text: '#3C3489' },
    rare: { bg: '#D1E8F6', text: '#265C83' },
    uncommon: { bg: '#E2E8F0', text: '#475569' },
    common: { bg: '#F1F5F9', text: '#64748B' },
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}>
      
      {/* Category Tabs */}
      {!results && (
        <div style={{ display: 'flex', gap: 32, borderBottom: '0.5px solid #E0E0E0', marginBottom: 32 }}>
          {(['pokemon', 'kpop', 'electronics'] as ItemCategory[]).map((c) => {
            const isActive = category === c
            const labels: Record<string, string> = { pokemon: 'Pokémon TCG', kpop: 'K-Pop Merch', electronics: 'Electronics' }
            return (
              <button
                key={c}
                onClick={() => setCategory(c)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  borderBottom: isActive ? '2px solid #1D1D1F' : '2px solid transparent',
                  color: isActive ? '#1D1D1F' : '#6E6E73',
                  padding: '0 0 12px 0', fontSize: 15, fontWeight: 500,
                  cursor: 'pointer', transition: 'color 0.2s',
                  letterSpacing: '-0.2px'
                }}
              >
                {labels[c]}
              </button>
            )
          })}
        </div>
      )}

      {!results ? (
        <>
          {/* Pack Selector */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
            {(['normal', 'high_class', 'premium', 'ultra'] as PackType[]).map((v) => {
              const isActive = version === v
              const p = packMeta[v]
              return (
                <div
                  key={v}
                  onClick={() => setVersion(v)}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 12,
                    padding: 20,
                    border: isActive ? '1.5px solid #1D1D1F' : '0.5px solid #E0E0E0',
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'border-color 0.15s ease'
                  }}
                >
                  {isActive && <div style={{ position: 'absolute', top: 12, right: 12, width: 8, height: 8, borderRadius: 4, background: '#1D1D1F' }} />}
                  <div style={{ fontSize: 11, color: '#6E6E73', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>Tier</div>
                  <div style={{ fontSize: 17, fontWeight: 500, color: '#1D1D1F', letterSpacing: '-0.3px', marginBottom: 12 }}>{p.name}</div>
                  <div style={{ fontSize: 14, color: '#1D1D1F', fontWeight: 500 }}>RM {PACK_COSTS[v].toFixed(2)}</div>
                  <div style={{ fontSize: 12, color: '#6E6E73', marginTop: 4 }}>Top Chase: RM {p.chase.toFixed(2)}</div>
                </div>
              )
            })}
          </div>

          {/* Hero Section */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            
            {/* Left Column (Stage) */}
            <div style={{ background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 12, padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ 
                width: 180, height: 260, background: '#F5F5F7', border: '0.5px solid #E0E0E0', borderRadius: 12, 
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12,
                marginBottom: 32
              }}>
                <div style={{ fontSize: 32, color: '#6E6E73' }}>?</div>
                <div style={{ fontSize: 13, color: '#6E6E73', fontWeight: 500 }}>{packMeta[version].name}</div>
              </div>

              {/* Quantity Stepper */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', background: '#F5F5F7', borderRadius: 8, padding: '4px' }}>
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} style={{ width: 32, height: 32, border: 'none', background: 'transparent', fontSize: 18, cursor: 'pointer', color: '#6E6E73' }}>-</button>
                  <div style={{ width: 40, textAlign: 'center', color: '#1D1D1F', fontWeight: 500, fontSize: 15 }}>{quantity}</div>
                  <button onClick={() => setQuantity(Math.min(50, quantity + 1))} style={{ width: 32, height: 32, border: 'none', background: 'transparent', fontSize: 18, cursor: 'pointer', color: '#6E6E73' }}>+</button>
                </div>
                <button 
                  onClick={() => {
                    if (!wallet) return
                    if (currency === 'RM') setQuantity(Math.max(1, Math.min(50, Math.floor(wallet.balance / packCost))))
                    if (currency === 'TICKETS') setQuantity(Math.max(1, Math.min(50, wallet.tickets)))
                  }}
                  style={{ background: '#F5F5F7', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 500, color: '#1D1D1F', cursor: 'pointer' }}
                >
                  MAX
                </button>
              </div>

              {/* Currency Selector */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 20, width: '100%' }}>
                <button onClick={() => setCurrency('RM')} style={{ flex: 1, padding: '8px', borderRadius: 8, border: currency === 'RM' ? '1.5px solid #1D1D1F' : '0.5px solid #E0E0E0', background: currency === 'RM' ? '#1D1D1F' : '#FFF', color: currency === 'RM' ? '#FFF' : '#1D1D1F', fontWeight: 500, cursor: 'pointer' }}>RM</button>
                <button onClick={() => setCurrency('TICKETS')} style={{ flex: 1, padding: '8px', borderRadius: 8, border: currency === 'TICKETS' ? '1.5px solid #3B82F6' : '0.5px solid #E0E0E0', background: currency === 'TICKETS' ? '#3B82F6' : '#FFF', color: currency === 'TICKETS' ? '#FFF' : '#1D1D1F', fontWeight: 500, cursor: 'pointer' }}>Tickets</button>
              </div>

              {/* Buy Button */}
              <button 
                onClick={handleRoll}
                disabled={rolling || !canAfford}
                style={{ 
                  width: '100%', background: '#1D1D1F', color: '#FFFFFF', border: 'none', borderRadius: 8, 
                  padding: '16px', fontSize: 15, fontWeight: 500, cursor: rolling || !canAfford ? 'not-allowed' : 'pointer',
                  opacity: rolling || !canAfford ? 0.5 : 1, transition: 'opacity 0.2s'
                }}
              >
                {rolling ? 'Processing...' : `Roll · ${currency === 'RM' ? 'RM ' + totalCost.toFixed(2) : quantity + ' 🎟️'}`}
              </button>
              {error && <div style={{ color: '#E3342F', marginTop: 16, fontSize: 13, textAlign: 'center' }}>{error}</div>}
            </div>

            {/* Right Column (Info Panels) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Odds Panel */}
              <div style={{ background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 12, padding: 24 }}>
                <div style={{ fontSize: 15, fontWeight: 500, color: '#1D1D1F', letterSpacing: '-0.3px', marginBottom: 16 }}>Drop Rates</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {activeTiers.map((t: any) => (
                    <div key={t.id} style={{ background: '#F5F5F7', borderRadius: 8, padding: '12px 16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <div style={{ fontSize: 12, color: '#6E6E73', fontWeight: 500 }}>{t.rarity}</div>
                        <div style={{ fontSize: 17, color: '#1D1D1F', fontWeight: 500, letterSpacing: '-0.3px' }}>{t.probability}%</div>
                      </div>
                      <div style={{ fontSize: 11, color: '#6E6E73' }}>RM {t.minAmount.toFixed(2)} - {t.maxAmount.toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Rewards Panel */}
              <div style={{ background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 12, padding: 24 }}>
                <div style={{ fontSize: 15, fontWeight: 500, color: '#1D1D1F', letterSpacing: '-0.3px', marginBottom: 16 }}>Top Rewards</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[...activeTiers].reverse().slice(0, 4).map((tier) => {
                    const badge = badgeColors[tier.id] || badgeColors['common']
                    return (
                      <div key={tier.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '0.5px solid #F5F5F7' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span style={{ background: badge.bg, color: badge.text, padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 500, letterSpacing: '0.2px' }}>
                            {tier.rarity}
                          </span>
                          <span style={{ fontSize: 14, color: '#1D1D1F', fontWeight: 500 }}>{tier.label}</span>
                        </div>
                        <div style={{ fontSize: 13, color: '#6E6E73' }}>Up to RM {tier.maxAmount.toFixed(0)}</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
            
          </div>
        </>
      ) : (
        /* Results Reveal */
        <div>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div style={{ fontSize: 24, fontWeight: 500, color: '#1D1D1F', letterSpacing: '-0.5px', marginBottom: 8 }}>
              {isRoulette && !rouletteDone ? 'Revealing...' : 'Your Results'}
            </div>
            <div style={{ color: '#6E6E73', fontSize: 15 }}>
              {(revealedIdx >= results.length - 1 || rouletteDone) 
                ? `Results saved to Inventory.`
                : 'Good luck'}
            </div>
          </div>
          
          {isRoulette ? (
            /* Apple-style Roulette */
            <div style={{ marginBottom: 40 }}>
              <div 
                ref={containerRef}
                style={{ 
                  width: '100%', height: 220, background: '#FFFFFF', border: '0.5px solid #E0E0E0', 
                  borderRadius: 12, position: 'relative', overflow: 'hidden',
                }}
              >
                <div style={{
                  position: 'absolute', top: 0, bottom: 0, left: '50%', width: 2,
                  background: '#1D1D1F', transform: 'translateX(-50%)', zIndex: 10,
                }} />

                <div style={{
                  display: 'flex', gap: 12, paddingTop: 35, paddingLeft: 12, width: 'max-content',
                  transform: `translateX(-${rouletteOffset}px)`,
                  transition: skipped ? 'none' : 'transform 5s cubic-bezier(0.15, 0.85, 0.15, 1)',
                  willChange: 'transform'
                }}>
                  {rouletteItems.map((tier, i) => {
                    const isWinner = i === 50
                    const badge = badgeColors[tier.id] || badgeColors['common']
                    return (
                      <div
                        key={i}
                        style={{
                          width: 140, height: 150, flexShrink: 0, borderRadius: 12,
                          background: '#F5F5F7',
                          border: isWinner && rouletteDone ? '1.5px solid #1D1D1F' : '0.5px solid #E0E0E0',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexDirection: 'column', gap: 12, textAlign: 'center',
                          transform: (rouletteDone && isWinner) ? 'scale(1.05)' : 'scale(1)',
                          zIndex: (rouletteDone && isWinner) ? 20 : 1,
                          transition: 'all 0.3s ease',
                        }}
                      >
                        <div style={{ background: badge.bg, color: badge.text, padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 500 }}>
                          {tier.rarity}
                        </div>
                        {isWinner && rouletteDone && (
                          <div style={{ color: '#1D1D1F', fontWeight: 500, fontSize: 13, padding: '0 8px', lineHeight: 1.3 }}>
                            {results[0].itemName || tier.label}
                            <div style={{ color: '#6E6E73', marginTop: 6, fontSize: 14 }}>RM {results[0].amount.toFixed(2)}</div>
                          </div>
                        )}
                        {(!isWinner || !rouletteDone) && (
                          <div style={{ color: '#6E6E73', fontSize: 12, padding: '0 8px' }}>{tier.label}</div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginBottom: 40 }}>
              {results.map((r, i) => {
                const revealed = i <= revealedIdx
                const badge = badgeColors[r.tier.id] || badgeColors['common']
                return (
                  <div key={i} style={{ aspectRatio: '3/4', perspective: 1000 }}>
                    <div style={{
                      width: '100%', height: '100%', position: 'relative',
                      transition: skipped ? 'none' : 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                      transformStyle: 'preserve-3d',
                      transform: revealed ? 'rotateY(180deg)' : 'rotateY(0deg)'
                    }}>
                      {/* Front */}
                      <div style={{
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backfaceVisibility: 'hidden',
                        background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 12,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12
                      }}>
                        <div style={{ fontSize: 24, color: '#6E6E73' }}>?</div>
                        <div style={{ fontSize: 12, color: '#6E6E73' }}>Roll #{i + 1}</div>
                      </div>

                      {/* Back */}
                      <div style={{
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backfaceVisibility: 'hidden',
                        background: '#F5F5F7', border: '0.5px solid #E0E0E0', borderRadius: 12,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, padding: 16, textAlign: 'center',
                        transform: 'rotateY(180deg)'
                      }}>
                        <div style={{ background: badge.bg, color: badge.text, padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 500 }}>
                          {r.tier.rarity}
                        </div>
                        <div style={{ color: '#1D1D1F', fontWeight: 500, fontSize: 14, lineHeight: 1.3 }}>{r.itemName || r.tier.label}</div>
                        <div style={{ color: '#6E6E73', fontSize: 15 }}>RM {r.amount.toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            {((isRoulette && !rouletteDone) || (!isRoulette && revealedIdx < results.length - 1)) ? (
              <button onClick={handleSkip} style={{ background: '#F5F5F7', color: '#1D1D1F', border: '0.5px solid #E0E0E0', borderRadius: 8, padding: '12px 24px', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>
                Skip Animation
              </button>
            ) : (
              <>
                <button onClick={resetRoll} style={{ background: '#F5F5F7', color: '#1D1D1F', border: '0.5px solid #E0E0E0', borderRadius: 8, padding: '12px 24px', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>
                  Back
                </button>
                <button 
                  onClick={handleRoll}
                  disabled={rolling || !canAfford}
                  style={{ 
                    background: '#1D1D1F', color: '#FFFFFF', border: 'none', borderRadius: 8, padding: '12px 24px', fontSize: 14, fontWeight: 500,
                    cursor: (rolling || !canAfford) ? 'not-allowed' : 'pointer', opacity: (rolling || !canAfford) ? 0.5 : 1
                  }}
                >
                  {rolling ? 'Processing...' : `Roll Again · ${currency === 'RM' ? 'RM ' + totalCost.toFixed(2) : quantity + ' 🎟️'}`}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
