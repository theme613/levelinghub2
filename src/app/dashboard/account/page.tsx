'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'

type UserData = {
  username: string
  email: string
  balance: number
  points: number
  tickets: number
  deliveryAddress: string | null
  createdAt: string
}

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  background: '#F5F5F7',
  border: '0.5px solid #E0E0E0',
  borderRadius: 8,
  color: '#1D1D1F',
  fontSize: 15,
  fontWeight: 400,
  outline: 'none',
  transition: 'border-color 0.2s ease',
  fontFamily: 'inherit',
}

const labelStyle = {
  fontSize: 13,
  fontWeight: 500,
  color: '#1D1D1F',
  marginBottom: 6,
  display: 'block' as const,
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 16, padding: 28, marginBottom: 20 }}>
      <h2 style={{ fontSize: 17, fontWeight: 600, color: '#1D1D1F', marginBottom: 20, letterSpacing: '-0.3px' }}>{title}</h2>
      {children}
    </div>
  )
}

export default function AccountPage() {
  const { user: clerkUser } = useUser()
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)

  // form state
  const [username, setUsername] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')

  // feedback
  const [usernameStatus, setUsernameStatus] = useState<{ ok: boolean; msg: string } | null>(null)
  const [addressStatus, setAddressStatus] = useState<{ ok: boolean; msg: string } | null>(null)
  const [savingUsername, setSavingUsername] = useState(false)
  const [savingAddress, setSavingAddress] = useState(false)

  useEffect(() => {
    fetch('/api/user/balance')
      .then(r => r.json())
      .then((d: UserData) => {
        setUserData(d)
        setUsername(d.username ?? '')
        setDeliveryAddress(d.deliveryAddress ?? '')
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  async function saveUsername() {
    setSavingUsername(true)
    setUsernameStatus(null)
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      })
      const data = await res.json()
      if (!res.ok) {
        setUsernameStatus({ ok: false, msg: data.error ?? 'Failed to save.' })
      } else {
        setUserData(prev => prev ? { ...prev, username: data.username } : prev)
        setUsernameStatus({ ok: true, msg: 'Username updated!' })
      }
    } catch {
      setUsernameStatus({ ok: false, msg: 'Network error.' })
    } finally {
      setSavingUsername(false)
    }
  }

  async function saveAddress() {
    setSavingAddress(true)
    setAddressStatus(null)
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deliveryAddress }),
      })
      const data = await res.json()
      if (!res.ok) {
        setAddressStatus({ ok: false, msg: data.error ?? 'Failed to save.' })
      } else {
        setUserData(prev => prev ? { ...prev, deliveryAddress: data.deliveryAddress } : prev)
        setAddressStatus({ ok: true, msg: 'Delivery address saved!' })
      }
    } catch {
      setAddressStatus({ ok: false, msg: 'Network error.' })
    } finally {
      setSavingAddress(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <div style={{ color: '#6E6E73', fontSize: 15 }}>Loading account…</div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 620 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontWeight: 500, color: '#1D1D1F', letterSpacing: '-0.5px', marginBottom: 6 }}>Account</h1>
        <p style={{ color: '#6E6E73', fontSize: 15 }}>Manage your profile and delivery details.</p>
      </div>

      {/* Read-only info card */}
      <Section title="Account Info">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 4 }}>
          {[
            { label: 'Email', value: userData?.email ?? '—' },
            { label: 'Member since', value: userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString('en-MY', { year: 'numeric', month: 'long', day: 'numeric' }) : '—' },
            { label: 'Balance', value: `RM ${(userData?.balance ?? 0).toFixed(2)}` },
            { label: 'Points', value: `⭐ ${userData?.points ?? 0}` },
          ].map(({ label, value }) => (
            <div key={label}>
              <div style={{ fontSize: 11, color: '#6E6E73', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 3 }}>{label}</div>
              <div style={{ fontSize: 15, fontWeight: 500, color: '#1D1D1F' }}>{value}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* Change username */}
      <Section title="Change Username">
        <div style={{ marginBottom: 14 }}>
          <label htmlFor="username-input" style={labelStyle}>Username</label>
          <input
            id="username-input"
            type="text"
            value={username}
            onChange={e => { setUsername(e.target.value); setUsernameStatus(null) }}
            maxLength={30}
            placeholder="Your display name"
            style={inputStyle}
            onFocus={e => (e.target.style.borderColor = '#1D1D1F')}
            onBlur={e => (e.target.style.borderColor = '#E0E0E0')}
          />
          <div style={{ fontSize: 12, color: '#6E6E73', marginTop: 5 }}>{username.length}/30 characters</div>
        </div>
        {usernameStatus && (
          <div style={{
            padding: '10px 14px', borderRadius: 8, marginBottom: 14, fontSize: 13, fontWeight: 500,
            background: usernameStatus.ok ? '#DCFCE7' : '#FEE2E2',
            color: usernameStatus.ok ? '#166534' : '#991B1B',
            border: `0.5px solid ${usernameStatus.ok ? '#86EFAC' : '#FCA5A5'}`,
          }}>
            {usernameStatus.ok ? '✅' : '❌'} {usernameStatus.msg}
          </div>
        )}
        <button
          id="save-username-btn"
          onClick={saveUsername}
          disabled={savingUsername || !username.trim() || username.trim() === userData?.username}
          style={{
            background: '#1D1D1F', color: '#FFFFFF', border: 'none', borderRadius: 8,
            padding: '10px 24px', fontSize: 14, fontWeight: 500, cursor: 'pointer',
            opacity: savingUsername || !username.trim() || username.trim() === userData?.username ? 0.5 : 1,
            transition: 'opacity 0.2s',
          }}
        >
          {savingUsername ? 'Saving…' : 'Save Username'}
        </button>
      </Section>

      {/* Delivery location */}
      <Section title="Delivery Location">
        <div style={{ marginBottom: 14 }}>
          <label htmlFor="address-input" style={labelStyle}>Full Delivery Address</label>
          <textarea
            id="address-input"
            value={deliveryAddress}
            onChange={e => { setDeliveryAddress(e.target.value); setAddressStatus(null) }}
            placeholder="e.g. No. 12, Jalan Ampang, 50450 Kuala Lumpur, Malaysia"
            rows={4}
            style={{
              ...inputStyle,
              resize: 'vertical',
              lineHeight: 1.6,
            }}
            onFocus={e => (e.target.style.borderColor = '#1D1D1F')}
            onBlur={e => (e.target.style.borderColor = '#E0E0E0')}
          />
          <div style={{ fontSize: 12, color: '#6E6E73', marginTop: 5 }}>
            Used when we ship physical prizes to you.
          </div>
        </div>
        {addressStatus && (
          <div style={{
            padding: '10px 14px', borderRadius: 8, marginBottom: 14, fontSize: 13, fontWeight: 500,
            background: addressStatus.ok ? '#DCFCE7' : '#FEE2E2',
            color: addressStatus.ok ? '#166534' : '#991B1B',
            border: `0.5px solid ${addressStatus.ok ? '#86EFAC' : '#FCA5A5'}`,
          }}>
            {addressStatus.ok ? '✅' : '❌'} {addressStatus.msg}
          </div>
        )}
        <button
          id="save-address-btn"
          onClick={saveAddress}
          disabled={savingAddress || deliveryAddress === (userData?.deliveryAddress ?? '')}
          style={{
            background: '#1D1D1F', color: '#FFFFFF', border: 'none', borderRadius: 8,
            padding: '10px 24px', fontSize: 14, fontWeight: 500, cursor: 'pointer',
            opacity: savingAddress || deliveryAddress === (userData?.deliveryAddress ?? '') ? 0.5 : 1,
            transition: 'opacity 0.2s',
          }}
        >
          {savingAddress ? 'Saving…' : 'Save Address'}
        </button>
      </Section>

      {/* Clerk-managed — link to Clerk profile for password changes etc. */}
      <Section title="Security & Password">
        <p style={{ fontSize: 14, color: '#6E6E73', marginBottom: 16 }}>
          Password and social login are managed via your Clerk account.
          Click your profile avatar in the sidebar to access Clerk settings.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 28 }}>👤</div>
          <div style={{ fontSize: 13, color: '#6E6E73' }}>
            Signed in as <strong style={{ color: '#1D1D1F' }}>{clerkUser?.primaryEmailAddress?.emailAddress}</strong>
          </div>
        </div>
      </Section>
    </div>
  )
}
