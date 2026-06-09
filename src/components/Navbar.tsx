'use client'

import { SignInButton, SignUpButton, UserButton, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export function Navbar() {
  const router = useRouter()
  const { isSignedIn } = useUser()

  return (
    <nav style={{ borderBottom: '0.5px solid #E0E0E0', background: '#FFFFFF', position: 'sticky', top: 0, zIndex: 50 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 24 }}>🎰</div>
          <span style={{ fontWeight: 500, fontSize: 18, color: '#1D1D1F', letterSpacing: '-0.3px' }}>
            LevelingHub
          </span>
        </Link>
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
  )
}
