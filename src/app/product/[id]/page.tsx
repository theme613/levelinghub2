'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { SignInButton, useUser } from '@clerk/nextjs'
import { Navbar } from '@/components/Navbar'

type ShopItem = {
  id: string
  name: string
  description: string | null
  price: number
  pointsAward: number
  imageUrl: string | null
  stock: number
}

export default function ProductPage() {
  const { id } = useParams()
  const router = useRouter()
  const { isSignedIn } = useUser()
  const [item, setItem] = useState<ShopItem | null>(null)
  const [recommended, setRecommended] = useState<ShopItem[]>([])
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState(false)
  const [message, setMessage] = useState<{ text: string, type: 'error' | 'success' } | null>(null)
  const [cartToast, setCartToast] = useState(false)

  useEffect(() => {
    fetch(`/api/shop/item/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.item) {
          setItem(data.item)
          setRecommended(data.recommended || [])
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  const handlePurchase = async () => {
    if (!item || !isSignedIn) return
    setPurchasing(true)
    setMessage(null)
    try {
      const res = await fetch('/api/shop/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopItemId: item.id, quantity: 1 })
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage({ text: data.error || 'Purchase failed', type: 'error' })
      } else {
        setMessage({ text: `Successfully purchased! Earned ${data.purchase.pointsEarned} ⭐ Points.`, type: 'success' })
        setItem({ ...item, stock: item.stock - 1 })
        setTimeout(() => {
          window.location.reload()
        }, 1500)
      }
    } catch (e) {
      setMessage({ text: 'Network error.', type: 'error' })
    } finally {
      setPurchasing(false)
    }
  }

  const handleAddToCart = () => {
    if (!isSignedIn) return // Should be caught by SignInButton, but just in case
    setCartToast(true)
    setTimeout(() => setCartToast(false), 3000)
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#FFFFFF' }}>
        <Navbar />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading product...</div>
      </div>
    )
  }

  if (!item) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#FFFFFF' }}>
        <Navbar />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
          <div>Product not found.</div>
          <Link href="/" style={{ color: '#0066CC' }}>Back to Shop</Link>
        </div>
      </div>
    )
  }

  const buttonStyle = (isDisabled: boolean) => ({
    flex: 1, padding: '16px', fontSize: 15, fontWeight: 500, 
    borderRadius: 12, border: '1.5px solid #1D1D1F', background: '#FFFFFF', color: '#1D1D1F',
    opacity: isDisabled ? 0.5 : 1, cursor: isDisabled ? 'not-allowed' : 'pointer', width: '100%'
  })

  const primaryButtonStyle = (isDisabled: boolean) => ({
    flex: 1, padding: '16px', fontSize: 15, fontWeight: 500, 
    borderRadius: 12, border: 'none', background: '#1D1D1F', color: '#FFFFFF',
    opacity: isDisabled ? 0.5 : 1, cursor: isDisabled ? 'not-allowed' : 'pointer', width: '100%'
  })

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#FFFFFF', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}>
      <Navbar />

      <main style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px', flex: 1, width: '100%' }}>
        {/* Toast */}
        {cartToast && (
          <div style={{ 
            position: 'fixed', top: 20, right: 20, background: '#1D1D1F', color: '#FFF', 
            padding: '16px 24px', borderRadius: 12, zIndex: 1000, boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            animation: 'fadeIn 0.3s ease'
          }}>
            Added {item.name} to Cart! 🛒
          </div>
        )}

        <div style={{ marginBottom: 24 }}>
          <button onClick={() => router.push('/')} style={{ background: 'none', border: 'none', color: '#6E6E73', cursor: 'pointer', fontSize: 15, padding: 0 }}>
            ← Back to Shop
          </button>
        </div>

        {message && (
          <div style={{ 
            padding: '12px 16px', marginBottom: 20, borderRadius: 8, fontWeight: 500, fontSize: 14,
            background: message.type === 'error' ? '#FEE2E2' : '#DCFCE7',
            color: message.type === 'error' ? '#991B1B' : '#166534',
            border: `1px solid ${message.type === 'error' ? '#FCA5A5' : '#86EFAC'}`
          }}>
            {message.text}
          </div>
        )}

        {/* Main Product Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 40, marginBottom: 60 }}>
          {/* Left: Image */}
          <div style={{ 
            background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 24, overflow: 'hidden',
            aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ color: '#6E6E73' }}>No Image</div>
            )}
          </div>

          {/* Right: Info */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 14, color: '#F59E0B', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
              ⭐ +{item.pointsAward} Points with purchase
            </div>
            <h1 style={{ fontSize: 32, fontWeight: 600, color: '#1D1D1F', marginBottom: 16, lineHeight: 1.2 }}>
              {item.name}
            </h1>
            <div style={{ fontSize: 24, fontWeight: 600, color: '#1D1D1F', marginBottom: 24 }}>
              RM {item.price.toFixed(2)}
            </div>
            
            <div style={{ fontSize: 15, color: '#6E6E73', marginBottom: 32, lineHeight: 1.6, flex: 1 }}>
              {item.description || 'No description available for this item.'}
            </div>

            <div style={{ borderTop: '0.5px solid #E0E0E0', paddingTop: 24 }}>
              <div style={{ fontSize: 13, color: '#6E6E73', marginBottom: 16 }}>
                Stock Available: <strong>{item.stock}</strong>
              </div>

              <div style={{ display: 'flex', gap: 16 }}>
                {isSignedIn ? (
                  <>
                    <button 
                      onClick={handleAddToCart}
                      disabled={item.stock <= 0}
                      style={buttonStyle(item.stock <= 0)}
                    >
                      Add to Cart
                    </button>
                    <button 
                      onClick={handlePurchase}
                      disabled={item.stock <= 0 || purchasing}
                      style={primaryButtonStyle(item.stock <= 0 || purchasing)}
                    >
                      {purchasing ? 'Processing...' : item.stock <= 0 ? 'Out of Stock' : 'Buy Now'}
                    </button>
                  </>
                ) : (
                  <>
                    <SignInButton mode="modal">
                      <button style={buttonStyle(item.stock <= 0)}>
                        Add to Cart
                      </button>
                    </SignInButton>
                    <SignInButton mode="modal">
                      <button style={primaryButtonStyle(item.stock <= 0)}>
                        {item.stock <= 0 ? 'Out of Stock' : 'Sign in to Buy'}
                      </button>
                    </SignInButton>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Recommended Products */}
        {recommended.length > 0 && (
          <div style={{ borderTop: '0.5px solid #E0E0E0', paddingTop: 40 }}>
            <h2 style={{ fontSize: 22, fontWeight: 500, color: '#1D1D1F', marginBottom: 24 }}>
              Recommended Products
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
              {recommended.map(rec => (
                <Link href={`/product/${rec.id}`} key={rec.id} style={{ textDecoration: 'none' }}>
                  <div style={{ 
                    background: '#fff', border: '0.5px solid #E0E0E0', borderRadius: 16, overflow: 'hidden',
                    display: 'flex', flexDirection: 'column', height: '100%', cursor: 'pointer', transition: 'transform 0.2s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    {rec.imageUrl && (
                      <div style={{ height: 140, background: '#F5F5F7', backgroundImage: `url(${rec.imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                    )}
                    <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <h3 style={{ fontSize: 14, fontWeight: 600, color: '#1D1D1F', marginBottom: 8, lineHeight: 1.3 }}>
                        {rec.name}
                      </h3>
                      <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: 15, fontWeight: 600, color: '#1D1D1F' }}>
                          RM {rec.price.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '0.5px solid #E0E0E0', padding: '40px 24px', textAlign: 'center', color: '#6E6E73', fontSize: 14 }}>
        <p>© 2025 LevelingHub. All products and prizes are simulated. Play responsibly.</p>
      </footer>
    </div>
  )
}
