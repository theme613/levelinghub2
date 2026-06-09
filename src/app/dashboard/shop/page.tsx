'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

type ShopItem = {
  id: string
  name: string
  description: string | null
  price: number
  pointsAward: number
  imageUrl: string | null
  stock: number
}

export default function ShopPage() {
  const [items, setItems] = useState<ShopItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/shop/items')
      .then(res => res.json())
      .then(data => {
        setItems(data.items || [])
        setLoading(false)
      })
  }, [])

  if (loading) return <div>Loading shop items...</div>

  return (
    <div style={{ maxWidth: 900 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 500, marginBottom: 8, color: '#1D1D1F', letterSpacing: '-0.5px' }}>
          Shop
        </h1>
        <p style={{ color: '#6E6E73', fontSize: 16 }}>Buy items to earn points, then use points to roll!</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 24 }}>
        {items.map(item => (
          <Link href={`/dashboard/shop/${item.id}`} key={item.id} style={{ textDecoration: 'none' }}>
            <div style={{ 
              background: '#fff', border: '0.5px solid #E0E0E0', borderRadius: 16, overflow: 'hidden',
              display: 'flex', flexDirection: 'column', height: '100%', cursor: 'pointer', transition: 'transform 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              {item.imageUrl && (
                <div style={{ height: 160, background: '#F5F5F7', backgroundImage: `url(${item.imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
              )}
              <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontSize: 12, color: '#F59E0B', fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                  ⭐ +{item.pointsAward} Points
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 600, color: '#1D1D1F', marginBottom: 8, lineHeight: 1.3 }}>
                  {item.name}
                </h3>
                {item.description && (
                  <p style={{ fontSize: 13, color: '#6E6E73', marginBottom: 16, lineHeight: 1.5, flex: 1 }}>
                    {item.description.length > 60 ? item.description.substring(0, 60) + '...' : item.description}
                  </p>
                )}
                
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 18, fontWeight: 600, color: '#1D1D1F' }}>
                    RM {item.price.toFixed(2)}
                  </div>
                  <div style={{ fontSize: 12, color: '#6E6E73' }}>
                    Stock: {item.stock}
                  </div>
                </div>
                
                <div 
                  style={{ 
                    marginTop: 16, width: '100%', padding: '12px', fontSize: 14, fontWeight: 500, 
                    borderRadius: 8, border: 'none', background: '#1D1D1F', color: '#FFFFFF',
                    textAlign: 'center'
                  }}
                >
                  View Details
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
