'use client'

import { useEffect, useState } from 'react'
import { UserButton, useUser } from '@clerk/nextjs'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', emoji: '🏠' },
  { href: '/dashboard/roll', label: 'Roll', emoji: '🎰' },
  { href: '/dashboard/inventory', label: 'Inventory', emoji: '🎒' },
  { href: '/dashboard/deposit', label: 'Deposit', emoji: '💳' },
  { href: '/dashboard/history', label: 'History', emoji: '📜' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useUser()
  const pathname = usePathname()
  const [balance, setBalance] = useState<number | null>(null)

  // Sync user to DB on mount
  useEffect(() => {
    if (user) {
      fetch('/api/user/sync', { method: 'POST' }).catch(console.error)
      fetch('/api/user/balance').then((r) => r.json()).then((d) => setBalance(d.balance ?? 0))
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

        {/* Balance & Deposit */}
        <div style={{ marginBottom: 16, background: '#F5F5F7', borderRadius: 10, padding: 12, border: '0.5px solid #E0E0E0' }}>
          <div style={{ fontSize: 11, color: '#6E6E73', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>Balance</div>
          <div style={{ fontSize: 18, fontWeight: 500, color: '#1D1D1F', letterSpacing: '-0.5px', marginBottom: 12 }}>
            RM {balance !== null ? balance.toFixed(2) : '...'}
          </div>
          <Link href="/dashboard/deposit" style={{ textDecoration: 'none' }}>
            <button style={{
              width: '100%', background: '#000000', color: '#FFFFFF', border: 'none', borderRadius: 8,
              padding: '8px', fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'opacity 0.2s'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.8')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              Deposit
            </button>
          </Link>
        </div>

        {/* User */}
        <div style={{ borderTop: '0.5px solid #E0E0E0', paddingTop: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
          <UserButton />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#1D1D1F' }}>{user?.firstName ?? 'User'}</div>
            <div style={{ fontSize: 11, color: '#6E6E73' }}>Member</div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, marginLeft: 220, padding: '32px', minHeight: '100vh', background: '#F5F5F7', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}>
        {children}
      </main>
    </div>
  )
}
