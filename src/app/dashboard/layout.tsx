'use client'

import { useEffect, useState } from 'react'
import { UserButton, useUser, SignOutButton } from '@clerk/nextjs'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', emoji: '🏠' },
  { href: '/dashboard/roll', label: 'Roll', emoji: '🎰' },
  { href: '/dashboard/inventory', label: 'Inventory', emoji: '🎒' },
  { href: '/dashboard/history', label: 'History', emoji: '📜' },
  { href: '/dashboard/deposit', label: 'Deposit', emoji: '💳' },
  { href: '/dashboard/account', label: 'Account', emoji: '👤' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useUser()
  const pathname = usePathname()
  const [wallet, setWallet] = useState<{ balance: number | null, points: number | null, tickets: number | null }>({
    balance: null, points: null, tickets: null
  })

  // Sync user to DB on mount
  useEffect(() => {
    if (user) {
      fetch('/api/user/sync', { method: 'POST' }).catch(console.error)
      fetch('/api/user/balance').then((r) => r.json()).then((d) => setWallet({ balance: d.balance ?? 0, points: d.points ?? 0, tickets: d.tickets ?? 0 }))
    }
  }, [user])

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* Sidebar */}
      <aside style={{
        width: 220,
        minHeight: '100vh',
        background: '#FFFFFF',
        borderRight: '0.5px solid #E0E0E0',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 16px',
        position: 'fixed',
        top: 0, left: 0, bottom: 0,
        zIndex: 40,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 8, marginBottom: 40 }}>
          <div style={{ fontSize: 22 }}>🎰</div>
          <span style={{ fontWeight: 500, fontSize: 17, color: '#1D1D1F', letterSpacing: '-0.3px' }}>
            LevelingHub
          </span>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1 }}>
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
                  borderRadius: 8, marginBottom: 4,
                  background: isActive ? '#F5F5F7' : 'transparent',
                  color: isActive ? '#1D1D1F' : '#6E6E73',
                  fontWeight: isActive ? 500 : 400,
                  fontSize: 14, cursor: 'pointer', transition: 'all 0.15s ease',
                  letterSpacing: '-0.1px'
                }}
                onMouseEnter={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = '#F5F5F7' }}
                onMouseLeave={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
                >
                  <span style={{ fontSize: 16 }}>{item.emoji}</span>
                  {item.label}
                </div>
              </Link>
            )
          })}
        </nav>

        {/* Wallet & Deposit */}
        <div style={{ marginBottom: 16, background: '#F5F5F7', borderRadius: 10, padding: 12, border: '0.5px solid #E0E0E0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 11, color: '#6E6E73', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Balance</div>
              <div style={{ fontSize: 16, fontWeight: 500, color: '#1D1D1F', letterSpacing: '-0.5px' }}>
                RM {wallet.balance !== null ? wallet.balance.toFixed(2) : '...'}
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: '#6E6E73', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Points</div>
              <div style={{ fontSize: 15, fontWeight: 500, color: '#F59E0B', letterSpacing: '-0.5px' }}>
                ⭐ {wallet.points !== null ? wallet.points : '...'}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: '#6E6E73', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Tickets</div>
              <div style={{ fontSize: 15, fontWeight: 500, color: '#3B82F6', letterSpacing: '-0.5px' }}>
                🎟️ {wallet.tickets !== null ? wallet.tickets : '...'}
              </div>
            </div>
          </div>

          <Link href="/dashboard/deposit" style={{ textDecoration: 'none' }}>
            <button style={{
              width: '100%', background: '#000000', color: '#FFFFFF', border: 'none', borderRadius: 8,
              padding: '8px', fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'opacity 0.2s'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.8')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              Deposit RM
            </button>
          </Link>
        </div>

        {/* User */}
        <div style={{ borderTop: '0.5px solid #E0E0E0', paddingTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <UserButton />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#1D1D1F' }}>{user?.firstName ?? 'User'}</div>
              <div style={{ fontSize: 11, color: '#6E6E73' }}>Member</div>
            </div>
          </div>
          <SignOutButton>
            <button style={{
              width: '100%', background: 'transparent', color: '#6E6E73', border: '0.5px solid #E0E0E0', borderRadius: 8,
              padding: '6px', fontSize: 12, fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#FEE2E2'; e.currentTarget.style.color = '#991B1B'; e.currentTarget.style.borderColor = '#FCA5A5' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#6E6E73'; e.currentTarget.style.borderColor = '#E0E0E0' }}
            >
              Sign Out
            </button>
          </SignOutButton>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, marginLeft: 220, padding: '32px', minHeight: '100vh', background: '#F5F5F7', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}>
        {children}
      </main>
    </div>
  )
}
