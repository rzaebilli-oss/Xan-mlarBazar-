import { useEffect, useState } from 'react'
import { api } from '../../api'
import Stars from '../../components/Stars'
import { useToast } from '../../context/ToastContext'
import { formatDate } from '../../utils'

export default function SellerReviews() {
  const toast = useToast()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api('/seller/reviews')
      .then(setData)
      .catch((err) => toast(err.message))
      .finally(() => setLoading(false))
  }, [toast])

  if (loading) return <div className="spinner" />
  if (!data) return null

  return (
    <div>
      <div className="panel" style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="stat-block" style={{ minWidth: 130 }}>
          <b>{(data.rating.avg || 0).toFixed(1)}</b>
          <small>orta bal</small>
        </div>
        <div>
          <Stars value={data.rating.avg} big />
          <div className="muted small mt">{data.rating.count} rəy</div>
        </div>
      </div>

      <div className="panel">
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
          <p className="muted">Hələ rəy yoxdur. Rəy yalnız sizdən sifariş etmiş alıcılar tərəfindən yazıla bilər.</p>
        )}
      </div>
    </div>
  )
}
