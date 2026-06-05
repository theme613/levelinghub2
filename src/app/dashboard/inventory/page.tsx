'use client'

import { useEffect, useState } from 'react'
import { getRarityScore, PackType } from '@/lib/odds'
import { InventoryItemView } from '@/app/api/inventory/route'

type ConfirmDialog = {
  isOpen: boolean
  title: string
  message: string
  action: () => Promise<void>
  type: 'sell' | 'ship'
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItemView[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<PackType>('normal')
  const [processingId, setProcessingId] = useState<string | null>(null)
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [massProcessing, setMassProcessing] = useState(false)
  
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialog>({
    isOpen: false, title: '', message: '', action: async () => {}, type: 'sell'
  })

  const fetchInventory = () => {
    setLoading(true)
    fetch('/api/inventory')
      .then(res => res.json())
      .then(data => {
        if (data.inventory) {
          setInventory(data.inventory)
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchInventory()
  }, [])

  useEffect(() => {
    setSelectedItems(new Set())
  }, [activeTab])

  const toggleSelect = (id: string) => {
    setSelectedItems(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const filteredItems = inventory.filter(i => i.version === activeTab)
  const sortedItems = [...filteredItems].sort((a, b) => getRarityScore(b.tier.id) - getRarityScore(a.tier.id))

  const toggleSelectAll = () => {
    if (selectedItems.size === sortedItems.length) {
      setSelectedItems(new Set())
    } else {
      setSelectedItems(new Set(sortedItems.map(i => i.id)))
    }
  }

  const executeSell = async (itemId: string) => {
    setProcessingId(itemId)
    try {
      const res = await fetch('/api/inventory/sell', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId })
      })
      if (res.ok) {
        setInventory(prev => prev.filter(i => i.id !== itemId))
        setSelectedItems(prev => { const n = new Set(prev); n.delete(itemId); return n })
      } else {
        alert('Failed to sell item')
      }
    } catch (e) {
      console.error(e)
    } finally {
      setProcessingId(null)
    }
  }

  const handleSell = (itemId: string, value: number) => {
    setConfirmDialog({
      isOpen: true,
      type: 'sell',
      title: 'Confirm Sale',
      message: `Are you sure you want to sell this item for RM ${value.toFixed(2)}?`,
      action: async () => {
        setConfirmDialog(prev => ({ ...prev, isOpen: false }))
        await executeSell(itemId)
      }
    })
  }

  const executeShip = async (itemId: string) => {
    setProcessingId(itemId)
    try {
      const res = await fetch('/api/inventory/ship', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId })
      })
      if (res.ok) {
        setInventory(prev => prev.filter(i => i.id !== itemId))
        setSelectedItems(prev => { const n = new Set(prev); n.delete(itemId); return n })
        alert('Item is being processed for shipping!')
      } else {
        alert('Failed to ship item')
      }
    } catch (e) {
      console.error(e)
    } finally {
      setProcessingId(null)
    }
  }

  const handleShip = (itemId: string) => {
    setConfirmDialog({
      isOpen: true,
      type: 'ship',
      title: 'Confirm Shipping',
      message: 'Are you sure you want to ship this item? This action cannot be undone.',
      action: async () => {
        setConfirmDialog(prev => ({ ...prev, isOpen: false }))
        await executeShip(itemId)
      }
    })
  }

  const executeMassSell = async () => {
    setMassProcessing(true)
    try {
      const idsArray = Array.from(selectedItems)
      const res = await fetch('/api/inventory/mass-sell', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemIds: idsArray })
      })
      if (res.ok) {
        const data = await res.json()
        setInventory(prev => prev.filter(i => !data.soldIds.includes(i.id)))
        setSelectedItems(new Set())
      } else {
        alert('Failed to mass sell items')
      }
    } catch (e) {
      console.error(e)
    } finally {
      setMassProcessing(false)
    }
  }

  const handleMassSell = () => {
    const totalValue = Array.from(selectedItems).reduce((sum, id) => {
      const item = inventory.find(i => i.id === id)
      return sum + (item?.amount ?? 0)
    }, 0)

    setConfirmDialog({
      isOpen: true,
      type: 'sell',
      title: 'Confirm Mass Sale',
      message: `Are you sure you want to sell ${selectedItems.size} items for a total of RM ${totalValue.toFixed(2)}?`,
      action: async () => {
        setConfirmDialog(prev => ({ ...prev, isOpen: false }))
        await executeMassSell()
      }
    })
  }

  const executeMassShip = async () => {
    setMassProcessing(true)
    try {
      const idsArray = Array.from(selectedItems)
      const res = await fetch('/api/inventory/mass-ship', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemIds: idsArray })
      })
      if (res.ok) {
        const data = await res.json()
        setInventory(prev => prev.filter(i => !data.shippedIds.includes(i.id)))
        setSelectedItems(new Set())
        alert(`Successfully submitted ${data.shippedIds.length} items for shipping!`)
      } else {
        alert('Failed to mass ship items')
      }
    } catch (e) {
      console.error(e)
    } finally {
      setMassProcessing(false)
    }
  }

  const handleMassShip = () => {
    setConfirmDialog({
      isOpen: true,
      type: 'ship',
      title: 'Confirm Mass Shipping',
      message: `Are you sure you want to ship ${selectedItems.size} items? This action cannot be undone.`,
      action: async () => {
        setConfirmDialog(prev => ({ ...prev, isOpen: false }))
        await executeMassShip()
      }
    })
  }

  const badgeColors: Record<string, { bg: string, text: string }> = {
    mythic: { bg: '#F5C4B3', text: '#993C1D' },
    legendary: { bg: '#FAC775', text: '#854F0B' },
    epic: { bg: '#CECBF6', text: '#3C3489' },
    rare: { bg: '#D1E8F6', text: '#265C83' },
    uncommon: { bg: '#E2E8F0', text: '#475569' },
    common: { bg: '#F1F5F9', text: '#64748B' },
  }

  return (
    <div style={{ maxWidth: 1000, position: 'relative', paddingBottom: selectedItems.size > 0 ? 100 : 0 }}>
      
      {/* Custom Confirmation Modal */}
      {confirmDialog.isOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{
            background: '#FFFFFF', padding: 32, borderRadius: 16, width: '90%', maxWidth: 400,
            boxShadow: '0 20px 40px rgba(0,0,0,0.1)', border: '0.5px solid #E0E0E0'
          }}>
            <h3 style={{ fontSize: 20, fontWeight: 500, marginBottom: 12, color: '#1D1D1F', letterSpacing: '-0.3px' }}>
              {confirmDialog.title}
            </h3>
            <p style={{ color: '#6E6E73', marginBottom: 24, lineHeight: 1.5, fontSize: 15 }}>
              {confirmDialog.message}
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
                style={{
                  flex: 1, padding: '12px', borderRadius: 8, border: '0.5px solid #E0E0E0',
                  background: '#F5F5F7', color: '#1D1D1F', fontWeight: 500, cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={confirmDialog.action}
                style={{ 
                  flex: 1, padding: '12px', borderRadius: 8, border: 'none', fontWeight: 500, cursor: 'pointer',
                  background: confirmDialog.type === 'sell' ? '#1D1D1F' : '#1D1D1F', color: '#FFFFFF'
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Mass Action Bar */}
      {selectedItems.size > 0 && (
        <div style={{
          position: 'fixed', bottom: 32, left: 'calc(50% + 110px)', transform: 'translateX(-50%)', zIndex: 50,
          background: '#FFFFFF', border: '0.5px solid #E0E0E0',
          padding: '16px 24px', borderRadius: 100, boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
          display: 'flex', alignItems: 'center', gap: 24
        }}>
          <div style={{ color: '#1D1D1F', fontWeight: 500, letterSpacing: '-0.3px' }}>
            {selectedItems.size} items selected
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button
              onClick={handleMassSell}
              disabled={massProcessing}
              style={{ padding: '8px 20px', borderRadius: 100, fontSize: 14, fontWeight: 500, background: '#F5F5F7', border: '0.5px solid #E0E0E0', color: '#1D1D1F', opacity: massProcessing ? 0.5 : 1, cursor: massProcessing ? 'not-allowed' : 'pointer' }}
            >
              💵 Mass Sell
            </button>
            <button
              onClick={handleMassShip}
              disabled={massProcessing}
              style={{ padding: '8px 20px', borderRadius: 100, fontSize: 14, fontWeight: 500, background: '#1D1D1F', color: '#FFFFFF', border: 'none', opacity: massProcessing ? 0.5 : 1, cursor: massProcessing ? 'not-allowed' : 'pointer' }}
            >
              📦 Mass Ship
            </button>
          </div>
        </div>
      )}

      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 500, marginBottom: 8, color: '#1D1D1F', letterSpacing: '-0.5px' }}>
          My Inventory
        </h1>
        <p style={{ color: '#6E6E73', fontSize: 16 }}>View, sell, or ship the items you've collected.</p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, borderBottom: '0.5px solid #E0E0E0', paddingBottom: 16 }}>
        <div style={{ display: 'flex', gap: 32 }}>
          {(['normal', 'high_class', 'premium', 'ultra'] as PackType[]).map(tab => {
            const isActive = activeTab === tab
            const labels = { normal: 'Normal Pack', high_class: 'High Class Pack', premium: 'Premium Pack', ultra: 'Ultra Pack' }
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  borderBottom: isActive ? '2px solid #1D1D1F' : '2px solid transparent',
                  color: isActive ? '#1D1D1F' : '#6E6E73',
                  padding: '0 0 12px 0', fontSize: 15, fontWeight: 500,
                  cursor: 'pointer', transition: 'color 0.2s',
                  letterSpacing: '-0.2px',
                  marginBottom: -17 // align border with container
                }}
              >
                {labels[tab]}
              </button>
            )
          })}
        </div>

        {sortedItems.length > 0 && (
          <button
            onClick={toggleSelectAll}
            style={{
              background: 'transparent', border: '0.5px solid #E0E0E0', color: '#1D1D1F',
              padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: 'pointer'
            }}
          >
            {selectedItems.size === sortedItems.length ? 'Deselect All' : 'Select All'}
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ color: '#1D1D1F', textAlign: 'center', padding: '40px', fontWeight: 500 }}>Loading inventory...</div>
      ) : sortedItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: '#FFFFFF', border: '0.5px solid #E0E0E0', borderRadius: 16 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>💨</div>
          <h3 style={{ fontSize: 20, fontWeight: 500, color: '#1D1D1F', marginBottom: 8, letterSpacing: '-0.3px' }}>Nothing here yet</h3>
          <p style={{ color: '#6E6E73', marginBottom: 24 }}>You haven't won any prizes in this category.</p>
          <a href="/dashboard/roll" style={{ background: '#1D1D1F', color: '#FFFFFF', padding: '12px 24px', borderRadius: 8, fontSize: 14, fontWeight: 500, textDecoration: 'none', display: 'inline-block' }}>
            Go Roll Now
          </a>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
          {sortedItems.map((item) => {
            const isProcessing = processingId === item.id || (massProcessing && selectedItems.has(item.id))
            const isSelected = selectedItems.has(item.id)
            const badge = badgeColors[item.tier.id] || badgeColors['common']

            return (
              <div
                key={item.id}
                onClick={() => toggleSelect(item.id)}
                style={{
                  borderRadius: 16,
                  position: 'relative',
                  background: '#FFFFFF',
                  border: isSelected ? '1.5px solid #1D1D1F' : '0.5px solid #E0E0E0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  gap: 12,
                  padding: 20,
                  textAlign: 'center',
                  transition: 'border 0.15s ease',
                  opacity: isProcessing ? 0.5 : 1,
                  pointerEvents: isProcessing ? 'none' : 'auto',
                  cursor: 'pointer'
                }}
              >
                {/* Custom Checkbox */}
                <div style={{
                  position: 'absolute', top: 16, left: 16, width: 20, height: 20, borderRadius: 10,
                  border: isSelected ? '5px solid #1D1D1F' : '1px solid #E0E0E0',
                  background: '#FFFFFF',
                  transition: 'all 0.15s'
                }} />

                <div style={{ fontSize: 40, marginTop: 8 }}>
                  {item.category === 'pokemon' ? '🃏' : item.category === 'kpop' ? '🎤' : item.category === 'electronics' ? '💻' : '💰'}
                </div>
                
                <div style={{ marginBottom: 12, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ background: badge.bg, color: badge.text, padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 500, marginBottom: 8 }}>
                    {item.tier.rarity}
                  </div>
                  <div style={{ color: '#1D1D1F', fontWeight: 500, fontSize: 15, lineHeight: 1.3, padding: '0 8px' }}>
                    {item.itemName || item.tier.label}
                  </div>
                  <div style={{ color: '#6E6E73', fontWeight: 500, fontSize: 14, marginTop: 6 }}>
                    RM {item.amount?.toFixed(2)}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }} onClick={e => e.stopPropagation()}>
                  <button
                    onClick={() => handleSell(item.id, item.amount ?? 0)}
                    style={{ background: '#F5F5F7', border: '0.5px solid #E0E0E0', color: '#1D1D1F', padding: '8px 12px', borderRadius: 8, fontSize: 13, fontWeight: 500, width: '100%', cursor: 'pointer' }}
                  >
                    Sell for RM {item.amount?.toFixed(2)}
                  </button>
                  <button
                    onClick={() => handleShip(item.id)}
                    style={{ background: '#1D1D1F', border: 'none', color: '#FFFFFF', padding: '8px 12px', borderRadius: 8, fontSize: 13, fontWeight: 500, width: '100%', cursor: 'pointer' }}
                  >
                    Ship Item
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
