'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import Link from 'next/link'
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

// ─── Banner Slideshow ───────────────────────────────────────────────────────
const BANNERS = [
  { src: '/banner1.png', alt: 'Pokemon TCG Cards', label: 'Premium TCG Collection', sub: 'Holographic & Rare Cards' },
  { src: '/banner2.png', alt: 'Booster Box Sets', label: 'Booster Box Sets', sub: 'Full sealed sets in stock' },
  { src: '/banner3.png', alt: 'Mystery Box', label: 'Mystery Prize Draws', sub: 'Roll & win big prizes' },
  { src: '/banner4.png', alt: 'Sale Event', label: 'Mega Sale Event', sub: 'Limited time deals' },
  { src: '/banner5.png', alt: 'Rare Cards', label: 'Ultra Rare Singles', sub: 'Graded & PSA quality' },
]

function BannerSlideshow() {
  const [current, setCurrent] = useState(0)
  const [animating, setAnimating] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const goTo = useCallback((idx: number) => {
    if (animating) return
    setAnimating(true)
    setTimeout(() => {
      setCurrent(idx)
      setAnimating(false)
    }, 320)
  }, [animating])

  const next = useCallback(() => {
    goTo((current + 1) % BANNERS.length)
  }, [current, goTo])

  const prev = useCallback(() => {
    goTo((current - 1 + BANNERS.length) % BANNERS.length)
  }, [current, goTo])

  // Auto-advance every 3.5 s
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCurrent(c => (c + 1) % BANNERS.length)
    }, 3500)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [])

  // Reset timer on manual nav
  const manualGo = (idx: number) => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    goTo(idx)
    intervalRef.current = setInterval(() => {
      setCurrent(c => (c + 1) % BANNERS.length)
    }, 3500)
  }

  const banner = BANNERS[current]

  return (
    <div
      style={{
        position: 'relative', borderRadius: 12, overflow: 'hidden',
        marginBottom: 36, height: 220, background: '#111',
        boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
        cursor: 'grab',
        userSelect: 'none',
      }}
    >
      {/* Slide image */}
      <div
        style={{
          position: 'absolute', inset: 0,
          backgroundImage: `url(${banner.src})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          transition: animating ? 'opacity 0.32s ease, transform 0.32s ease' : 'none',
          opacity: animating ? 0 : 1,
          transform: animating ? 'translateX(-24px)' : 'translateX(0)',
        }}
      />

      {/* Dark gradient overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(90deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.18) 55%, transparent 100%)',
      }} />

      {/* Text */}
      <div style={{
        position: 'absolute', left: 28, top: '50%', transform: 'translateY(-50%)',
        opacity: animating ? 0 : 1,
        transition: 'opacity 0.3s ease',
      }}>
        <div style={{
          fontSize: 11, fontWeight: 600, color: '#EE4D2D', letterSpacing: '1.5px',
          textTransform: 'uppercase', marginBottom: 6,
        }}>
          LevelingHub
        </div>
        <div style={{
          fontSize: 22, fontWeight: 700, color: '#fff', lineHeight: 1.2,
          marginBottom: 6, letterSpacing: '-0.3px', textShadow: '0 2px 8px rgba(0,0,0,0.4)',
        }}>
          {banner.label}
        </div>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.78)', fontWeight: 400 }}>
          {banner.sub}
        </div>
      </div>

      {/* Prev arrow */}
      <button
        onClick={() => manualGo((current - 1 + BANNERS.length) % BANNERS.length)}
        aria-label="Previous banner"
        style={{
          position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
          width: 34, height: 34, borderRadius: '50%', border: 'none',
          background: 'rgba(255,255,255,0.22)', backdropFilter: 'blur(4px)',
          color: '#fff', fontSize: 20, cursor: 'pointer', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          transition: 'background 0.2s',
          zIndex: 5,
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.42)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.22)')}
      >‹</button>

      {/* Next arrow */}
      <button
        onClick={() => manualGo((current + 1) % BANNERS.length)}
        aria-label="Next banner"
        style={{
          position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
          width: 34, height: 34, borderRadius: '50%', border: 'none',
          background: 'rgba(255,255,255,0.22)', backdropFilter: 'blur(4px)',
          color: '#fff', fontSize: 20, cursor: 'pointer', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          transition: 'background 0.2s',
          zIndex: 5,
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.42)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.22)')}
      >›</button>

      {/* Dot indicators */}
      <div style={{
        position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', gap: 6, zIndex: 5,
      }}>
        {BANNERS.map((_, i) => (
          <button
            key={i}
            onClick={() => manualGo(i)}
            aria-label={`Go to slide ${i + 1}`}
            style={{
              width: i === current ? 20 : 6,
              height: 6, borderRadius: 3, border: 'none',
              background: i === current ? '#EE4D2D' : 'rgba(255,255,255,0.5)',
              cursor: 'pointer', padding: 0,
              transition: 'width 0.35s ease, background 0.25s',
            }}
          />
        ))}
      </div>
    </div>
  )
}

// ─── Horizontal scrollable row ─────────────────────────────────────────────
function ProductRow({ items }: { items: ShopItem[] }) {
  const rowRef = useRef<HTMLDivElement>(null)

  const scroll = (dir: 'left' | 'right') => {
    if (!rowRef.current) return
    rowRef.current.scrollBy({ left: dir === 'right' ? 260 : -260, behavior: 'smooth' })
  }

  return (
    <div style={{ position: 'relative' }}>
      {/* Left arrow */}
      <button
        onClick={() => scroll('left')}
        aria-label="Scroll left"
        style={{
          position: 'absolute', left: -18, top: '50%', transform: 'translateY(-50%)',
          zIndex: 10, width: 36, height: 36, borderRadius: '50%', border: '1px solid #E0E0E0',
          background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 18, boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
          color: '#555',
        }}
      >‹</button>

      {/* Scrollable strip */}
      <div
        ref={rowRef}
        style={{
          display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4,
          scrollbarWidth: 'none',
        }}
      >
        {items.map(item => (
          <Link key={item.id} href={`/product/${item.id}`} style={{ textDecoration: 'none', flexShrink: 0, width: 170 }}>
            <div
              style={{
                background: '#fff', border: '1px solid #F0F0F0', borderRadius: 8,
                overflow: 'hidden', cursor: 'pointer', transition: 'box-shadow 0.18s',
              }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.13)')}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
            >
              {/* Product image */}
              <div
                style={{
                  width: '100%', height: 150, background: item.imageUrl ? `url(${item.imageUrl}) center/cover no-repeat` : '#F5F5F7',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                {!item.imageUrl && (
                  <span style={{ fontSize: 40 }}>🛍️</span>
                )}
              </div>

              {/* Info */}
              <div style={{ padding: '10px 10px 12px' }}>
                <div
                  style={{
                    fontSize: 13, color: '#222', fontWeight: 400, lineHeight: 1.35,
                    marginBottom: 6, display: '-webkit-box', WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  }}
                >
                  {item.name}
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 4 }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: '#EE4D2D' }}>
                    RM{item.price.toFixed(2)}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: '#999' }}>
                  ⭐ +{item.pointsAward} pts &nbsp;·&nbsp; Stock: {item.stock}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Right arrow */}
      <button
        onClick={() => scroll('right')}
        aria-label="Scroll right"
        style={{
          position: 'absolute', right: -18, top: '50%', transform: 'translateY(-50%)',
          zIndex: 10, width: 36, height: 36, borderRadius: '50%', border: '1px solid #E0E0E0',
          background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 18, boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
          color: '#555',
        }}
      >›</button>
    </div>
  )
}

// ─── Section block ─────────────────────────────────────────────────────────
function ProductSection({ title, items }: { title: string; items: ShopItem[] }) {
  if (items.length === 0) return null
  return (
    <div style={{ marginBottom: 36 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1D1D1F', letterSpacing: '-0.3px' }}>{title}</h2>
        <Link href="/" style={{ fontSize: 13, color: '#EE4D2D', textDecoration: 'none', fontWeight: 500 }}>
          See All &rsaquo;
        </Link>
      </div>
      <ProductRow items={items} />
    </div>
  )
}

// ─── Category nav bar ──────────────────────────────────────────────────────
const NAV_CATEGORIES = ['Shop All', 'Cards', 'Booster Sets', 'Singles', 'Accessories', 'Live Events']

function CategoryNav({ active, setActive }: { active: string; setActive: (c: string) => void }) {
  return (
    <div
      style={{
        background: '#fff', borderBottom: '1px solid #E8E8E8', position: 'sticky', top: 64,
        zIndex: 40, overflowX: 'auto', scrollbarWidth: 'none',
      }}
    >
      <div style={{ maxWidth: 960, margin: '0 auto', display: 'flex', gap: 0, padding: '0 24px' }}>
        {NAV_CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActive(cat)}
            style={{
              padding: '12px 18px', fontSize: 13, fontWeight: 500, border: 'none',
              background: 'transparent', cursor: 'pointer', whiteSpace: 'nowrap',
              color: active === cat ? '#EE4D2D' : '#555',
              borderBottom: active === cat ? '2px solid #EE4D2D' : '2px solid transparent',
              transition: 'color 0.15s',
            }}
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Footer ────────────────────────────────────────────────────────────────
function ShopFooter() {
  return (
    <footer style={{ background: '#F5F5F5', borderTop: '1px solid #E8E8E8', marginTop: 48 }}>
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '36px 24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 28 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: '#222' }}>Information</div>
          {['Terms & Conditions', 'FAQ', 'Return & Refund Policy', 'Grading Condition Guideline', 'Collection Instruction'].map(t => (
            <div key={t} style={{ fontSize: 12, color: '#666', marginBottom: 7, cursor: 'pointer' }}>{t}</div>
          ))}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: '#222' }}>Customer Service</div>
          {['Contact Us', 'Sitemap'].map(t => (
            <div key={t} style={{ fontSize: 12, color: '#666', marginBottom: 7, cursor: 'pointer' }}>{t}</div>
          ))}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: '#222' }}>Extras</div>
          {['Collection', 'Latest Products', 'Exclusive'].map(t => (
            <div key={t} style={{ fontSize: 12, color: '#666', marginBottom: 7, cursor: 'pointer' }}>{t}</div>
          ))}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: '#222' }}>My Account</div>
          {['Account Details', 'Shopping Cart'].map(t => (
            <div key={t} style={{ fontSize: 12, color: '#666', marginBottom: 7, cursor: 'pointer' }}>{t}</div>
          ))}
        </div>
      </div>
      <div style={{ borderTop: '1px solid #E0E0E0', padding: '16px 24px', textAlign: 'center', fontSize: 12, color: '#999' }}>
        © {new Date().getFullYear()} LevelingHub. All rights reserved.
      </div>
    </footer>
  )
}

// ─── Main page ─────────────────────────────────────────────────────────────
export default function ShopPage() {
  const [items, setItems] = useState<ShopItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('Shop All')

  useEffect(() => {
    fetch(`/api/shop/items?_t=${Date.now()}`, { cache: 'no-store' })
      .then(res => res.json())
      .then(data => { setItems(data.items || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const featured = items.slice(0, 8)
  const newArrivals = items.slice(0, 6)
  const allItems = items

  return (
    <div style={{ minHeight: '100vh', background: '#F5F5F5', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}>
      <Navbar />
      <CategoryNav active={activeCategory} setActive={setActiveCategory} />

      <div style={{ maxWidth: 960, margin: '0 auto', padding: '28px 40px 0' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#999', fontSize: 15 }}>
            Loading products…
          </div>
        ) : items.length === 0 ? (
          <>
            {/* Show banner even with no products */}
            <BannerSlideshow />
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#999', fontSize: 15 }}>
              No products available yet.
            </div>
          </>
        ) : (
          <>
            <ProductSection title="Featured Products" items={featured} />

            {/* ── Banner slideshow between Featured and New Arrivals ── */}
            <BannerSlideshow />

            <ProductSection title="New Arrivals" items={newArrivals} />
            <ProductSection title="All Products" items={allItems} />

            {/* See All button */}
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <button
                style={{
                  border: '1px solid #CDCDCD', background: '#fff', color: '#555',
                  borderRadius: 4, padding: '9px 40px', fontSize: 13, cursor: 'pointer',
                  fontWeight: 500,
                }}
              >
                See All
              </button>
            </div>
          </>
        )}
      </div>

      <ShopFooter />
    </div>
  )
}
