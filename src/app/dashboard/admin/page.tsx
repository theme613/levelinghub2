'use client'

import { useState } from 'react'

export default function AdminDashboard() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    pointsAward: '',
    imageUrl: '',
    stock: ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      const res = await fetch('/api/admin/shop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const data = await res.json()

      if (!res.ok) {
        setMessage({ text: data.error || 'Failed to create item', type: 'error' })
      } else {
        setMessage({ text: 'Product created successfully!', type: 'success' })
        setFormData({ name: '', description: '', price: '', pointsAward: '', imageUrl: '', stock: '' })
      }
    } catch (err) {
      setMessage({ text: 'Network error.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 600 }}>
      <h1 style={{ fontSize: 28, fontWeight: 500, marginBottom: 8, color: '#1D1D1F', letterSpacing: '-0.5px' }}>
        Admin Dashboard
      </h1>
      <p style={{ color: '#6E6E73', fontSize: 16, marginBottom: 32 }}>
        Add new products to the shop. (Visible to everyone for testing purposes).
      </p>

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

      <form onSubmit={handleSubmit} style={{ background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 16, padding: 32 }}>
        
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#1D1D1F', marginBottom: 8 }}>Product Name *</label>
          <input required name="name" value={formData.name} onChange={handleChange} style={{ width: '100%', padding: '12px', borderRadius: 8, border: '1px solid #E0E0E0', fontSize: 15 }} />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#1D1D1F', marginBottom: 8 }}>Description</label>
          <textarea name="description" value={formData.description} onChange={handleChange} rows={3} style={{ width: '100%', padding: '12px', borderRadius: 8, border: '1px solid #E0E0E0', fontSize: 15, fontFamily: 'inherit' }} />
        </div>

        <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#1D1D1F', marginBottom: 8 }}>Price (RM) *</label>
            <input required type="number" step="0.01" name="price" value={formData.price} onChange={handleChange} style={{ width: '100%', padding: '12px', borderRadius: 8, border: '1px solid #E0E0E0', fontSize: 15 }} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#1D1D1F', marginBottom: 8 }}>Points Awarded *</label>
            <input required type="number" name="pointsAward" value={formData.pointsAward} onChange={handleChange} style={{ width: '100%', padding: '12px', borderRadius: 8, border: '1px solid #E0E0E0', fontSize: 15 }} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 16, marginBottom: 32 }}>
          <div style={{ flex: 2 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#1D1D1F', marginBottom: 8 }}>Image URL</label>
            <input name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="https://..." style={{ width: '100%', padding: '12px', borderRadius: 8, border: '1px solid #E0E0E0', fontSize: 15 }} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 500, color: '#1D1D1F', marginBottom: 8 }}>Stock *</label>
            <input required type="number" name="stock" value={formData.stock} onChange={handleChange} style={{ width: '100%', padding: '12px', borderRadius: 8, border: '1px solid #E0E0E0', fontSize: 15 }} />
          </div>
        </div>

        <button type="submit" disabled={loading} style={{ 
          width: '100%', background: '#1D1D1F', color: '#FFFFFF', border: 'none', borderRadius: 8, 
          padding: '14px', fontSize: 15, fontWeight: 500, cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.7 : 1
        }}>
          {loading ? 'Adding Product...' : 'Add Product'}
        </button>
      </form>
    </div>
  )
}
