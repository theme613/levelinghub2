'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

type UserData = {
  balance: number
  username: string
  email: string
  createdAt: string
}

type HistoryItem = {
  id: string
  version: string
  quantity: number
  totalCost: number
  results: { version: string; tier: { rarity: string; color: string }; amount?: number }[]
  createdAt: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<UserData | null>(null)
  const [recentRolls, setRecentRolls] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/user/balance').then((r) => r.json()),
      fetch('/api/history?page=1').then((r) => r.json()),
    ]).then(([userData, historyData]) => {
      setUser(userData)
      setRecentRolls(historyData.rolls?.slice(0, 3) ?? [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <div style={{ color: '#1D1D1F', fontSize: 16, fontWeight: 500 }}>Loading...</div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 500, marginBottom: 8, color: '#1D1D1F', letterSpacing: '-0.5px' }}>
          Welcome back
        </h1>
        <p style={{ color: '#6E6E73', fontSize: 16 }}>Ready to try your luck today?</p>
      </div>

      {/* Balance Card */}
      <div style={{ padding: '32px', marginBottom: 24, background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ color: '#6E6E73', fontSize: 12, fontWeight: 500, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Wallet Balance</div>
            <div style={{ fontSize: 40, fontWeight: 500, color: '#1D1D1F', letterSpacing: '-1px' }}>
              RM {(user?.balance ?? 0).toFixed(2)}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button 
              onClick={() => router.push('/dashboard/deposit')} 
              style={{ background: '#F5F5F7', color: '#1D1D1F', border: '0.5px solid #E0E0E0', borderRadius: 8, padding: '12px 24px', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}
            >
              Deposit
            </button>
            <button 
              onClick={() => router.push('/dashboard/roll')} 
              style={{ background: '#1D1D1F', color: '#FFFFFF', border: 'none', borderRadius: 8, padding: '12px 24px', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}
            >
              Roll Now
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'Total Rolls', value: recentRolls.reduce((a, r) => a + r.quantity, 0) + '+' },
          { label: 'Available Packs', value: '4 Types' },
          { label: 'Top Prize', value: 'RM 450.00' },
        ].map((s) => (
          <div key={s.label} style={{ background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 12, padding: '20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ fontWeight: 500, fontSize: 20, color: '#1D1D1F', letterSpacing: '-0.3px' }}>{s.value}</div>
            <div style={{ color: '#6E6E73', fontSize: 13, fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Rolls */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ fontSize: 20, fontWeight: 500, color: '#1D1D1F', letterSpacing: '-0.3px' }}>Recent Rolls</h2>
          <button onClick={() => router.push('/dashboard/history')} style={{ background: 'transparent', border: 'none', color: '#1D1D1F', cursor: 'pointer', fontSize: 14, fontWeight: 500 }}>
            View all →
          </button>
        </div>
        
        {recentRolls.length === 0 ? (
          <div style={{ background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 12, padding: '40px', textAlign: 'center', color: '#6E6E73' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🎲</div>
            <p style={{ fontSize: 15, marginBottom: 16 }}>No rolls yet. Hit the button and start winning!</p>
            <button 
              onClick={() => router.push('/dashboard/roll')}
              style={{ background: '#1D1D1F', color: '#FFFFFF', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}
            >
              Make Your First Roll
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {recentRolls.map((roll) => (
              <div key={roll.id} style={{ background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ background: '#F5F5F7', padding: '10px', borderRadius: 8, fontSize: 18 }}>
                    {roll.version === 'normal' ? '💰' : roll.version === 'high_class' ? '💎' : roll.version === 'premium' ? '👑' : '🔥'}
                  </div>
                  <div>
                    <div style={{ fontWeight: 500, color: '#1D1D1F', fontSize: 15 }}>
                      {roll.version === 'normal' ? 'Normal Pack' : roll.version === 'high_class' ? 'High Class Pack' : roll.version === 'premium' ? 'Premium Pack' : 'Ultra Pack'} × {roll.quantity}
                    </div>
                    <div style={{ color: '#6E6E73', fontSize: 13, marginTop: 2 }}>
                      Cost: RM {roll.totalCost.toFixed(2)} · {new Date(roll.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {roll.results.slice(0, 5).map((r, i) => (
                    <span key={i} style={{ background: '#F5F5F7', border: '0.5px solid #E0E0E0', color: '#1D1D1F', borderRadius: 6, padding: '4px 8px', fontSize: 11, fontWeight: 500 }}>
                      {r.tier.rarity}{r.amount ? ` RM ${r.amount.toFixed(0)}` : ''}
                    </span>
                  ))}
                  {roll.results.length > 5 && <span style={{ color: '#6E6E73', fontSize: 12, padding: '4px 8px' }}>+{roll.results.length - 5}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
