'use client'

import { SignInButton, SignUpButton, UserButton, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { NORMAL_TIERS, HIGH_CLASS_TIERS, PREMIUM_TIERS, ULTRA_TIERS, PACK_COSTS } from '@/lib/odds'

export default function HomePage() {
  const router = useRouter()
  const { isSignedIn } = useUser()

  const packs = [
    { name: 'Normal Pack', cost: PACK_COSTS.normal, tiers: NORMAL_TIERS },
    { name: 'High Class Pack', cost: PACK_COSTS.high_class, tiers: HIGH_CLASS_TIERS },
    { name: 'Premium Pack', cost: PACK_COSTS.premium, tiers: PREMIUM_TIERS },
    { name: 'Ultra Pack', cost: PACK_COSTS.ultra, tiers: ULTRA_TIERS },
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#FFFFFF', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}>
      {/* Nav */}
      <nav style={{ borderBottom: '0.5px solid #E0E0E0', background: '#FFFFFF', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ fontSize: 24 }}>🎰</div>
            <span style={{ fontWeight: 500, fontSize: 18, color: '#1D1D1F', letterSpacing: '-0.3px' }}>
              LevelingHub
            </span>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            {isSignedIn ? (
              <>
                <button 
                  onClick={() => router.push('/dashboard')}
                  style={{ background: '#1D1D1F', color: '#FFFFFF', border: 'none', borderRadius: 8, padding: '8px 20px', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}
                >
                  Dashboard
                </button>
                <UserButton />
              </>
            ) : (
              <>
                <SignInButton mode="modal">
                  <button style={{ background: 'transparent', border: '0.5px solid #E0E0E0', color: '#1D1D1F', borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontSize: 14, fontWeight: 500 }}>
                    Sign In
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button style={{ background: '#1D1D1F', color: '#FFFFFF', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontSize: 14, fontWeight: 500 }}>
                    Get Started
                  </button>
                </SignUpButton>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ textAlign: 'center', padding: '100px 24px 60px', maxWidth: 900, margin: '0 auto' }}>
        <h1 style={{ fontSize: 'clamp(42px, 7vw, 72px)', fontWeight: 500, lineHeight: 1.1, marginBottom: 24, color: '#1D1D1F', letterSpacing: '-1.5px' }}>
          Premium Prize Draw Platform
        </h1>
        <p style={{ color: '#6E6E73', fontSize: 20, lineHeight: 1.5, maxWidth: 600, margin: '0 auto 40px', fontWeight: 400, letterSpacing: '-0.2px' }}>
          Deposit funds, roll your luck, and win items like Pokémon TCG, K-Pop Merchandise, and Electronics.
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          {isSignedIn ? (
            <button 
              onClick={() => router.push('/dashboard/roll')}
              style={{ background: '#1D1D1F', color: '#FFFFFF', border: 'none', borderRadius: 8, padding: '14px 36px', fontSize: 16, fontWeight: 500, cursor: 'pointer' }}
            >
              Start Rolling
            </button>
          ) : (
            <>
              <SignUpButton mode="modal">
                <button style={{ background: '#1D1D1F', color: '#FFFFFF', border: 'none', borderRadius: 8, padding: '14px 36px', fontSize: 16, fontWeight: 500, cursor: 'pointer' }}>
                  Start Rolling
                </button>
              </SignUpButton>
              <SignInButton mode="modal">
                <button style={{ background: '#F5F5F7', border: '0.5px solid #E0E0E0', color: '#1D1D1F', borderRadius: 8, padding: '14px 36px', cursor: 'pointer', fontSize: 16, fontWeight: 500 }}>
                  Sign In
                </button>
              </SignInButton>
            </>
          )}
        </div>
      </section>

      {/* 3 Packs Comparison */}
      <section style={{ maxWidth: 1200, margin: '0 auto 80px', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h2 style={{ fontSize: 28, fontWeight: 500, marginBottom: 8, color: '#1D1D1F', letterSpacing: '-0.5px' }}>
            Choose Your Pack
          </h2>
          <p style={{ color: '#6E6E73', fontSize: 16 }}>Select a tier that fits your budget.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          {packs.map(pack => (
            <div key={pack.name} style={{ background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 16, overflow: 'hidden' }}>
              <div style={{ background: '#F5F5F7', padding: '24px', textAlign: 'center', borderBottom: '0.5px solid #E0E0E0' }}>
                <h3 style={{ fontSize: 20, fontWeight: 500, color: '#1D1D1F', marginBottom: 4, letterSpacing: '-0.3px' }}>{pack.name}</h3>
                <div style={{ fontSize: 14, fontWeight: 500, color: '#6E6E73' }}>Cost: RM {pack.cost.toFixed(2)}</div>
              </div>
              <div style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, color: '#6E6E73', fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  <span>Odds</span>
                  <span>Payout Range</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {pack.tiers.map((tier) => (
                    <div key={tier.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FFFFFF', padding: '12px 0', borderBottom: '0.5px solid #F5F5F7' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ color: '#1D1D1F', fontWeight: 500, fontSize: 15 }}>{tier.probability}%</span>
                        <span style={{ background: '#F5F5F7', border: '0.5px solid #E0E0E0', color: '#1D1D1F', borderRadius: 6, padding: '2px 8px', fontSize: 11, fontWeight: 500 }}>
                          {tier.rarity}
                        </span>
                      </div>
                      <div style={{ color: '#6E6E73', fontWeight: 400, fontSize: 14 }}>
                        RM {tier.minAmount.toFixed(2)} - {tier.maxAmount.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '0.5px solid #E0E0E0', padding: '32px 24px', textAlign: 'center', color: '#6E6E73', fontSize: 14 }}>
        <p>© 2025 LevelingHub. All prizes are simulated. Play responsibly.</p>
      </footer>
    </div>
  )
}
