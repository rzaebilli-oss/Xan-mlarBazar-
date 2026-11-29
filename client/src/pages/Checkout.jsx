import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { money } from '../utils'

export default function Checkout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { items: cartItems, clear } = useCart()
  const toast = useToast()
  const buyNow = location.state?.buyNow || null

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (buyNow?.productId) {
        const data = await api(`/products/${buyNow.productId}`)
        if (cancelled) return
        setItems([
          {
            productId: data.product.id,
            title: data.product.title,
            price: data.product.price,
            image: data.product.image,
            region: data.product.region,
            size: buyNow.size || null,
            color: buyNow.color || null,
            sellerName: data.product.seller.name,
          },
        ])
      } else {
        setItems(cartItems.map((item) => ({ ...item })))
      }
      setLoading(false)
    }
    load().catch((err) => {
      if (!cancelled) {
        setError(err.message)
        setLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const total = items.reduce((sum, item) => sum + item.price, 0)

  const submit = async () => {
    setError('')
    setBusy(true)
    try {
      await api('/orders', {
        method: 'POST',
        body: {
          items: items.map((item) => ({ productId: item.productId, size: item.size, color: item.color })),
        },
      })
      if (!buyNow) clear()
      toast('Sifarişiniz verildi 🌸')
      navigate('/orders', { state: { justOrdered: true } })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div className="spinner" />

  if (error && !items.length) {
    return (
      <div className="empty">
        <h2 className="page-title">{error}</h2>
        <Link to="/" className="btn">
          Ana səhifəyə qayıt
        </Link>
      </div>
    )
  }

  if (!items.length) {
    return (
      <div className="empty">
        <p>Sifariş üçün məhsul yoxdur.</p>
        <Link to="/" className="btn mt">
          Məhsullara bax
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h1 className="page-title">Sifarişi təsdiqlə</h1>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="alert alert-info">
        Sifariş üçün heç bir ödəniş etmirsiniz. Sifarişdən sonra satıcı sizinlə əlaqə saxlayacaq, sifarişi
        dəqiqləşdirəcək və ödənişi birbaşa öz kartına köçürməyinizi xahiş edəcək.
      </div>

      <div className="panel">
        {items.map((item) => (
          <div className="row-item" key={`${item.productId}-${item.size || ''}-${item.color || ''}`}>
            <span className="thumb-img">
              {item.image ? <img src={item.image} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🌸'}
            </span>
            <div className="grow">
              <strong>{item.title}</strong>
              <div className="muted small">📍 {item.region} · Satıcı: {item.sellerName}</div>
              {(item.size || item.color) && (
                <div className="small">
                  {item.size && <span className="tag" style={{ marginRight: 6 }}>Ölçü: {item.size}</span>}
                  {item.color && <span className="tag">Rəng: {item.color}</span>}
                </div>
              )}
            </div>
            <strong style={{ color: 'var(--pink)', fontSize: 18 }}>{money(item.price)}</strong>
          </div>
        ))}

        <div className="total-line">
          <span>Cəmi:</span>
          <span className="price">{money(total)}</span>
        </div>
      </div>

      <div className="panel">
        <h2 className="section-title" style={{ marginTop: 0 }}>
          Çatdırılma məlumatları
        </h2>
        <div className="buyer-box">
          <div>
            <strong>
              {user.firstName} {user.lastName}
            </strong>
          </div>
          <div>📞 {user.phone}{user.altPhone ? ` / ${user.altPhone}` : ''}</div>
          <div>🏠 {user.address}</div>
          <div>✉️ {user.email}</div>
        </div>
        <p className="note">
          Məlumatları dəyişmək lazımdırsa{' '}
          <Link to="/account" style={{ color: 'var(--pink)', fontWeight: 700 }}>
            Hesabım
          </Link>{' '}
          səhifəsinə keçin.
        </p>
        <button type="button" className="btn btn-block mt" onClick={submit} disabled={busy}>
          {busy ? 'Göndərilir...' : 'Sifarişi təsdiqlə'}
        </button>
      </div>
    </div>
  )
}
