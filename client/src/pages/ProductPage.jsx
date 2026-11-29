import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import ProductCard from '../components/ProductCard'
import Stars from '../components/Stars'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { money, sessionId } from '../utils'

export default function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { add } = useCart()
  const toast = useToast()

  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [activeMedia, setActiveMedia] = useState(0)
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')

  useEffect(() => {
    let cancelled = false
    setData(null)
    setError('')
    setActiveMedia(0)
    setSize('')
    setColor('')
    api(`/products/${id}`)
      .then((payload) => {
        if (cancelled) return
        setData(payload)
        setSize(payload.product.sizes?.[0] || '')
        setColor(payload.product.colors?.[0] || '')
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  const productId = data?.product?.id

  // Baxış sayı sessiya üzrə bir dəfə artır
  useEffect(() => {
    if (!productId) return
    api(`/products/${productId}/view`, { method: 'POST', body: { sessionId: sessionId() } })
      .then((counts) => {
        setData((prev) =>
          prev ? { ...prev, product: { ...prev.product, views: counts.views, likes: counts.likes } } : prev,
        )
      })
      .catch(() => {})
  }, [productId])

  if (error) {
    return (
      <div className="empty">
        <p style={{ fontSize: 34 }}>🌸</p>
        <h2 className="page-title">{error}</h2>
        <Link to="/" className="btn">
          Ana səhifəyə qayıt
        </Link>
      </div>
    )
  }

  if (!data) return <div className="spinner" />

  const { product, liked, isOwner, others } = data
  const media = product.media || []
  const current = media[activeMedia] || null
  const rating = product.seller?.rating || { avg: 0, count: 0 }

  const checkOptions = () => {
    if (product.sizes?.length && !size) {
      toast('Ölçü seçin')
      return false
    }
    if (product.colors?.length && !color) {
      toast('Rəng seçin')
      return false
    }
    return true
  }

  const handleLike = async () => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/product/${product.id}`)}`)
      return
    }
    try {
      const result = await api(`/products/${product.id}/like`, { method: 'POST' })
      setData((prev) => ({
        ...prev,
        liked: result.liked,
        product: { ...prev.product, likes: result.likes },
      }))
      toast(result.liked ? 'Bəyəndiniz ❤' : 'Bəyənmə geri götürüldü')
    } catch (err) {
      toast(err.message)
    }
  }

  const handleBuy = () => {
    if (isOwner) {
      toast('Öz məhsulunuzu ala bilməzsiniz')
      return
    }
    if (!checkOptions()) return
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/product/${product.id}`)}`)
      return
    }
    navigate('/checkout', { state: { buyNow: { productId: product.id, size: size || null, color: color || null } } })
  }

  const handleAdd = () => {
    if (isOwner) {
      toast('Öz məhsulunuzu səbətə əlavə edə bilməzsiniz')
      return
    }
    if (!checkOptions()) return
    add({
      productId: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      region: product.region,
      sellerId: product.seller.id,
      sellerName: product.seller.name,
      size: size || null,
      color: color || null,
    })
    toast('Səbətə əlavə olundu 🛒')
  }

  return (
    <div>
      {product.status !== 'active' && (
        <div className="alert alert-warn">Bu məhsul qaralamadır — yalnız sizə görünür.</div>
      )}

      <div className="product-layout">
        <div>
          <div className="gallery-main">
            {current ? (
              current.type === 'video' ? (
                <video src={current.url} controls playsInline />
              ) : (
                <img src={current.url} alt={product.title} />
              )
            ) : (
              <span style={{ fontSize: 60, opacity: 0.5 }}>🌸</span>
            )}
          </div>
          {media.length > 1 && (
            <div className="thumbs">
              {media.map((item, index) => (
                <button
                  key={item.id || item.url}
                  type="button"
                  className={`thumb ${index === activeMedia ? 'active' : ''}`}
                  onClick={() => setActiveMedia(index)}
                  aria-label={`Media ${index + 1}`}
                >
                  {item.type === 'video' ? (
                    <video src={item.url} muted preload="metadata" />
                  ) : (
                    <img src={item.url} alt="" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="product-title">{product.title}</h1>
          <div className="product-price">{money(product.price)}</div>
          <div className="meta-row">
            <span className="tag">{product.category}</span>
            <span className="tag">📍 {product.region}</span>
          </div>

          <div className="stats-blocks">
            <div className="stat-block">
              <b>{product.views}</b>
              <small>👁 baxış</small>
            </div>
            <div className="stat-block">
              <b>{product.likes}</b>
              <small>❤ bəyənmə</small>
            </div>
          </div>

          <p className="desc">{product.description || 'Təsvir əlavə edilməyib.'}</p>

          {product.sizes?.length > 0 && (
            <div className="opt-group">
              <label>Ölçü</label>
              <div className="opt-list">
                {product.sizes.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`opt-btn ${size === item ? 'active' : ''}`}
                    onClick={() => setSize(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.colors?.length > 0 && (
            <div className="opt-group">
              <label>Rəng</label>
              <div className="opt-list">
                {product.colors.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`opt-btn ${color === item ? 'active' : ''}`}
                    onClick={() => setColor(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="btn-row mt">
            <button type="button" className="btn" onClick={handleBuy} disabled={isOwner}>
              ⚡ Al
            </button>
            <button type="button" className="btn btn-outline" onClick={handleAdd} disabled={isOwner}>
              🛒 Səbətə əlavə et
            </button>
            <button type="button" className="btn btn-outline" onClick={handleLike}>
              {liked ? '❤ Bəyəndiniz' : '🤍 Bəyən'}
            </button>
          </div>
          {isOwner && <p className="form-hint mt">Bu məhsul sizə aiddir — özünüz ala bilməzsiniz.</p>}

          <Link to={`/seller/${product.seller.id}`} className="seller-box">
            <span className="avatar">{product.seller.name?.charAt(0) || '🌸'}</span>
            <span style={{ flex: 1, minWidth: 140 }}>
              <strong style={{ display: 'block' }}>{product.seller.name}</strong>
              <Stars value={rating.avg} />
              <span className="muted small" style={{ marginLeft: 6 }}>
                {(rating.avg || 0).toFixed(1)} · {product.seller.reviewCount || 0} rəy
              </span>
            </span>
            <span className="tag">Satıcının səhifəsi →</span>
          </Link>
        </div>
      </div>

      {others.length > 0 && (
        <>
          <h2 className="section-title">Satıcının digər məhsulları</h2>
          <div className="grid">
            {others.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onBuy={(p) => navigate('/checkout', { state: { buyNow: { productId: p.id } } })}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
