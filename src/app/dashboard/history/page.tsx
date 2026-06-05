'use client'

import { useEffect, useState } from 'react'

type RollResult = {
  version: 'v1' | 'v2' | 'budget' | 'normal' | 'high_class' | 'premium' | 'ultra'
  tier: { rarity: string; color: string; label: string; id: string }
  amount?: number
  itemName?: string
  category?: string
}

type Roll = {
  id: string
  version: string
  quantity: number
  totalCost: number
  results: RollResult[]
  createdAt: string
}

export default function HistoryPage() {
  const [rolls, setRolls] = useState<Roll[]>([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/history?page=${page}`)
      .then((r) => r.json())
      .then((d) => {
        setRolls(d.rolls ?? [])
        setPages(d.pages ?? 1)
        setTotal(d.total ?? 0)
        setLoading(false)
      })
  }, [page])

  const badgeColors: Record<string, { bg: string, text: string }> = {
    mythic: { bg: '#F5C4B3', text: '#993C1D' },
    legendary: { bg: '#FAC775', text: '#854F0B' },
    epic: { bg: '#CECBF6', text: '#3C3489' },
    rare: { bg: '#D1E8F6', text: '#265C83' },
    uncommon: { bg: '#E2E8F0', text: '#475569' },
    common: { bg: '#F1F5F9', text: '#64748B' },
  }

  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 500, marginBottom: 8, color: '#1D1D1F', letterSpacing: '-0.5px' }}>
          Roll History
        </h1>
        <p style={{ color: '#6E6E73', fontSize: 16 }}>{total} total roll sessions</p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#1D1D1F', fontWeight: 500 }}>Loading history...</div>
      ) : rolls.length === 0 ? (
        <div style={{ padding: '60px', textAlign: 'center', background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 16 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🎲</div>
          <p style={{ color: '#6E6E73', fontSize: 15 }}>No roll history yet. Go roll!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {rolls.map((roll) => {
            const isExpanded = expanded === roll.id
            const bestResult = roll.results.reduce((best, r) => {
              const score = ['common','c','uncommon','b','rare','a','epic','spr','legendary','darkwin','mythic']
              const bIdx = score.indexOf(best?.tier?.rarity?.toLowerCase() ?? '')
              const rIdx = score.indexOf(r.tier.rarity.toLowerCase())
              return rIdx > bIdx ? r : best
            }, roll.results[0])

            const bestBadge = badgeColors[bestResult?.tier?.id] || badgeColors['common']

            return (
              <div key={roll.id} style={{ background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 16, overflow: 'hidden', transition: 'all 0.2s' }}>
                {/* Header row */}
                <div
                  style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', flexWrap: 'wrap', gap: 10, background: isExpanded ? '#F5F5F7' : 'transparent' }}
                  onClick={() => setExpanded(isExpanded ? null : roll.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ background: '#F5F5F7', padding: '10px', borderRadius: 8, fontSize: 18 }}>
                      {roll.version === 'normal' ? '💰' : roll.version === 'high_class' ? '💎' : roll.version === 'premium' ? '👑' : roll.version === 'ultra' ? '🔥' : roll.version === 'budget' ? '💵' : roll.version === 'v1' ? '💰' : '🎁'}
                    </div>
                    <div>
                      <div style={{ fontWeight: 500, color: '#1D1D1F', fontSize: 15 }}>
                        {roll.version === 'normal' ? 'Normal Pack' : roll.version === 'high_class' ? 'High Class Pack' : roll.version === 'premium' ? 'Premium Pack' : roll.version === 'ultra' ? 'Ultra Pack' : roll.version === 'budget' ? 'Budget Pack' : roll.version === 'v1' ? 'Legacy Cash' : 'Legacy Blind Box'} × {roll.quantity}
                      </div>
                      <div style={{ color: '#6E6E73', fontSize: 13, marginTop: 2 }}>
                        {new Date(roll.createdAt).toLocaleString()} · RM {roll.totalCost.toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {bestResult && (
                      <span style={{ background: bestBadge.bg, color: bestBadge.text, borderRadius: 6, padding: '4px 10px', fontSize: 12, fontWeight: 500 }}>
                        Best: {bestResult.tier.rarity}{bestResult.amount ? ` RM ${bestResult.amount.toFixed(0)}` : ''}
                      </span>
                    )}
                    <span style={{ color: '#6E6E73', fontSize: 14 }}>{isExpanded ? '▲' : '▼'}</span>
                  </div>
                </div>

                {/* Expanded results */}
                {isExpanded && (
                  <div style={{ borderTop: '0.5px solid #E0E0E0', padding: '16px 20px', background: '#FFFFFF' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {roll.results.map((r, i) => {
                        const badge = badgeColors[r.tier.id] || badgeColors['common']
                        return (
                          <div key={i} style={{
                            display: 'flex', alignItems: 'center', gap: 8,
                            background: '#F5F5F7', border: '0.5px solid #E0E0E0',
                            borderRadius: 8, padding: '8px 12px',
                          }}>
                            <span style={{ fontWeight: 500, color: '#6E6E73', fontSize: 12 }}>#{i + 1}</span>
                            <span style={{ background: badge.bg, color: badge.text, borderRadius: 4, padding: '2px 6px', fontSize: 11, fontWeight: 500 }}>{r.tier.rarity}</span>
                            <span style={{ color: '#1D1D1F', fontSize: 13, fontWeight: 500 }}>{r.itemName || r.tier.label}</span>
                            {r.amount && <span style={{ color: '#6E6E73', fontWeight: 500, fontSize: 13 }}>RM {r.amount.toFixed(2)}</span>}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 32 }}>
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            style={{ padding: '10px 20px', borderRadius: 8, border: '0.5px solid #E0E0E0', background: '#FFFFFF', color: '#1D1D1F', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1, fontWeight: 500 }}
          >
            ← Prev
          </button>
          <span style={{ color: '#6E6E73', fontSize: 14 }}>Page {page} of {pages}</span>
          <button
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            disabled={page === pages}
            style={{ padding: '10px 20px', borderRadius: 8, border: '0.5px solid #E0E0E0', background: '#FFFFFF', color: '#1D1D1F', cursor: page === pages ? 'not-allowed' : 'pointer', opacity: page === pages ? 0.4 : 1, fontWeight: 500 }}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}
