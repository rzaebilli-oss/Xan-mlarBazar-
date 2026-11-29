import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import ProductCard from '../components/ProductCard'
import Stars from '../components/Stars'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { formatDate } from '../utils'

export default function SellerPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)

  const load = () => {
    api(`/sellers/${id}`)
      .then((payload) => {
        setData(payload)
        if (payload.myReview) {
          setRating(payload.myReview.rating)
          setText(payload.myReview.text)
        }
      })
      .catch((err) => setError(err.message))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (error) {
    return (
      <div className="empty">
        <h2 className="page-title">{error}</h2>
        <Link to="/" className="btn">
          Ana səhifəyə qayıt
        </Link>
      </div>
    )
  }

  if (!data) return <div className="spinner" />

  const submitReview = async (event) => {
    event.preventDefault()
    if (!text.trim()) {
      toast('Rəyinizi yazın')
      return
    }
    setSaving(true)
    try {
      await api(`/sellers/${id}/reviews`, { method: 'POST', body: { rating, text } })
      toast('Rəyiniz üçün təşəkkürlər 🌸')
      load()
    } catch (err) {
      toast(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="panel" style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <span className="avatar" style={{ width: 64, height: 64, fontSize: 24 }}>
          {data.seller.name?.charAt(0) || '🌸'}
        </span>
        <div style={{ flex: 1, minWidth: 180 }}>
          <h1 className="page-title" style={{ margin: 0 }}>
            {data.seller.name}
          </h1>
          <Stars value={data.seller.rating.avg} big />
          <div className="muted small mt">
            {(data.seller.rating.avg || 0).toFixed(1)} / 5 · {data.seller.rating.count} rəy · Qoşulub:{' '}
            {formatDate(data.seller.joinedAt).slice(0, 10)}
          </div>
        </div>
      </div>

      <h2 className="section-title">Satıcının məhsulları</h2>
      {data.products.length ? (
        <div className="grid">
          {data.products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onBuy={(p) => navigate('/checkout', { state: { buyNow: { productId: p.id } } })}
            />
          ))}
        </div>
      ) : (
        <div className="empty">Satıcının hələ satışda məhsulu yoxdur.</div>
      )}

      <h2 className="section-title">Rəylər ({data.seller.rating.count})</h2>
      <div className="panel">
        {data.canReview && (
          <form onSubmit={submitReview} className="mb" style={{ borderBottom: '1px solid var(--line)', paddingBottom: 16 }}>
            <div className="field">
              <label>{data.myReview ? 'Rəyinizi yeniləyin' : 'Qiymətiniz'}</label>
              <div className="star-picker">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={value <= rating ? 'on' : ''}
                    onClick={() => setRating(value)}
                    aria-label={`${value} ulduz`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <label>Rəyiniz</label>
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Təcrübənizi paylaşın..."
                rows={3}
              />
            </div>
            <button className="btn" disabled={saving}>
              {saving ? 'Göndərilir...' : 'Rəy göndər'}
            </button>
          </form>
        )}
        {!data.canReview && user && user.id !== data.seller.id && (
          <p className="note mb">Rəy yazmaq üçün bu satıcıdan sifariş etməlisiniz.</p>
        )}
        {!user && (
          <p className="note mb">
            Rəy yazmaq üçün{' '}
            <Link to={`/login?next=${encodeURIComponent(`/seller/${id}`)}`} style={{ color: 'var(--pink)', fontWeight: 700 }}>
              daxil olun
            </Link>
            .
          </p>
        )}

        {data.reviews.length ? (
          data.reviews.map((review) => (
            <div className="review" key={review.id}>
              <div className="review-head">
                <strong>{review.buyerName}</strong>
                <span>
                  <Stars value={review.rating} /> <span className="muted small">{formatDate(review.createdAt)}</span>
                </span>
              </div>
              <p>{review.text}</p>
            </div>
          ))
        ) : (
          <p className="muted">Hələ rəy yoxdur.</p>
        )}
      </div>
    </div>
  )
}
