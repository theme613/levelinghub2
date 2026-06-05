'use client'

import { useEffect, useState } from 'react'

const QUICK_AMOUNTS = [10, 20, 50, 100, 200, 500]

export default function DepositPage() {
  const [balance, setBalance] = useState<number | null>(null)
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/user/balance')
      .then((r) => r.json())
      .then((d) => setBalance(d.balance ?? 0))
  }, [])

  async function handleDeposit() {
    const amt = parseFloat(amount)
    if (!amt || amt <= 0) { setError('Please enter a valid amount.'); return }
    setLoading(true); setError(null); setSuccess(null)
    try {
      const res = await fetch('/api/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: amt }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Deposit failed.'); return }
      setBalance(data.newBalance)
      setSuccess(`Successfully deposited RM ${amt.toFixed(2)}! New balance: RM ${data.newBalance.toFixed(2)}`)
      setAmount('')
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 600 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 500, marginBottom: 8, color: '#1D1D1F', letterSpacing: '-0.5px' }}>
          Deposit Funds
        </h1>
        <p style={{ color: '#6E6E73', fontSize: 16 }}>Add balance to your wallet and start rolling</p>
      </div>

      {/* Current Balance */}
      <div style={{ padding: '24px', marginBottom: 24, background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 16 }}>
        <div style={{ color: '#6E6E73', fontSize: 12, fontWeight: 500, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Current Balance</div>
        <div style={{ fontSize: 36, fontWeight: 500, color: '#1D1D1F', letterSpacing: '-1px' }}>
          RM {balance !== null ? balance.toFixed(2) : '...'}
        </div>
      </div>

      {/* Deposit Card */}
      <div style={{ padding: '32px', background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 16 }}>
        {/* Quick amounts */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ color: '#1D1D1F', fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Quick Select</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {QUICK_AMOUNTS.map((a) => (
              <button
                key={a}
                onClick={() => setAmount(a.toString())}
                style={{
                  padding: '12px',
                  borderRadius: 8,
                  border: `0.5px solid ${amount === a.toString() ? '#1D1D1F' : '#E0E0E0'}`,
                  background: amount === a.toString() ? '#1D1D1F' : '#FFFFFF',
                  color: amount === a.toString() ? '#FFFFFF' : '#1D1D1F',
                  cursor: 'pointer',
                  fontWeight: 500,
                  fontSize: 15,
                  transition: 'all 0.15s ease',
                }}
              >
                RM {a}
              </button>
            ))}
          </div>
        </div>

        {/* Custom amount input */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ color: '#1D1D1F', fontSize: 14, fontWeight: 500, marginBottom: 8 }}>Or enter custom amount</div>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: '#6E6E73', fontWeight: 500, fontSize: 16 }}>RM</span>
            <input
              type="number"
              min="1"
              max="10000"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              style={{
                width: '100%',
                padding: '14px 16px 14px 52px',
                background: '#F5F5F7',
                border: '0.5px solid #E0E0E0',
                borderRadius: 8,
                color: '#1D1D1F',
                fontSize: 18,
                fontWeight: 500,
                outline: 'none',
                transition: 'border-color 0.2s ease',
              }}
              onFocus={(e) => { e.target.style.borderColor = '#1D1D1F' }}
              onBlur={(e) => { e.target.style.borderColor = '#E0E0E0' }}
            />
          </div>
        </div>

        {/* Rolls preview */}
        {amount && parseFloat(amount) > 0 && (
          <div style={{ background: '#F5F5F7', border: '0.5px solid #E0E0E0', borderRadius: 8, padding: '12px 16px', marginBottom: 20, color: '#1D1D1F', fontSize: 14, fontWeight: 500 }}>
            💡 RM {parseFloat(amount).toFixed(2)} = <strong>{Math.floor(parseFloat(amount) / 10)} normal rolls</strong> (RM 10 per roll)
          </div>
        )}

        {/* Feedback */}
        {error && (
          <div style={{ background: '#FEE2E2', border: '0.5px solid #FCA5A5', borderRadius: 8, padding: '12px 16px', marginBottom: 16, color: '#991B1B', fontSize: 14, fontWeight: 500 }}>
            ❌ {error}
          </div>
        )}
        {success && (
          <div style={{ background: '#DCFCE7', border: '0.5px solid #86EFAC', borderRadius: 8, padding: '12px 16px', marginBottom: 16, color: '#166534', fontSize: 14, fontWeight: 500 }}>
            ✅ {success}
          </div>
        )}

        <button
          onClick={handleDeposit}
          disabled={loading || !amount || parseFloat(amount) <= 0}
          style={{ 
            width: '100%', padding: '16px', fontSize: 16, fontWeight: 500, borderRadius: 8, border: 'none',
            background: '#1D1D1F', color: '#FFFFFF',
            opacity: loading || !amount ? 0.5 : 1, cursor: loading || !amount ? 'not-allowed' : 'pointer',
            transition: 'opacity 0.2s ease'
          }}
        >
          {loading ? 'Processing...' : `Deposit RM ${parseFloat(amount || '0').toFixed(2)}`}
        </button>

        <p style={{ color: '#6E6E73', fontSize: 13, textAlign: 'center', marginTop: 16 }}>
          This is a simulated deposit system for demo purposes.
        </p>
      </div>
    </div>
  )
}
