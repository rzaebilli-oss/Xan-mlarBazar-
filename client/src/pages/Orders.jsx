import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api } from '../api'
import { useToast } from '../context/ToastContext'
import { formatDate, money, STATUS_STYLES } from '../utils'

export default function Orders() {
  const location = useLocation()
  const justOrdered = Boolean(location.state?.justOrdered)
  const toast = useToast()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api('/orders')
      .then((data) => setOrders(data.orders))
      .catch((err) => toast(err.message))
      .finally(() => setLoading(false))
  }, [toast])

  return (
    <div>
      <h1 className="page-title">📦 Sifarişlərim</h1>

      {justOrdered && (
        <div className="alert alert-ok">
          Sifarişiniz verildi. Sifarişin tam dəqiqləşdirilməsi üçün satıcı tezliklə sizinlə əlaqə saxlayacaq.
        </div>
      )}

      {loading ? (
        <div className="spinner" />
      ) : orders.length === 0 ? (
        <div className="empty">
          <p style={{ fontSize: 34 }}>📦</p>
          <p>Hələ sifarişiniz yoxdur.</p>
          <Link to="/" className="btn mt">
            Məhsullara bax
          </Link>
        </div>
      ) : (
        orders.map((order) => (
          <div className="order-card" key={order.id}>
            <div className="order-head">
              <div>
                <strong>#{order.shortId}</strong>{' '}
                <span className="muted small">· {formatDate(order.createdAt)}</span>
              </div>
              <span className={`badge-status ${STATUS_STYLES[order.status] || 'badge-new'}`}>{order.statusLabel}</span>
            </div>

            {order.items.map((item) => (
              <div className="order-item" key={item.id}>
                {item.image ? <img src={item.image} alt={item.title} /> : <span className="thumb-img">🌸</span>}
                <div style={{ flex: 1, minWidth: 150 }}>
                  <div style={{ fontWeight: 700 }}>{item.title}</div>
                  <div className="muted small">📍 {item.region}</div>
                  <div className="small">
                    {item.size && <span className="tag" style={{ marginRight: 6 }}>Ölçü: {item.size}</span>}
                    {item.color && <span className="tag">Rəng: {item.color}</span>}
                  </div>
                </div>
                <strong style={{ color: 'var(--pink)' }}>{money(item.price)}</strong>
              </div>
            ))}

            <div className="total-line">
              <span>
                Satıcı:{' '}
                <Link to={`/seller/${order.seller.id}`} style={{ color: 'var(--pink)' }}>
                  {order.seller.name}
                </Link>
              </span>
              <span className="price">{money(order.total)}</span>
            </div>

            {order.status === 'new' && (
              <p className="note mt">Satıcı tezliklə sizinlə əlaqə saxlayacaq.</p>
            )}
            {order.status === 'contacted' && (
              <p className="note mt">Satıcı sizinlə əlaqə saxladı. Ödənişi satıcının kartına köçürün.</p>
            )}
            {order.status === 'paid' && <p className="note mt">Ödəniş alındı. Təşəkkür edirik! 🌸</p>}
            {order.status === 'cancelled' && <p className="note mt">Bu sifariş ləğv edildi.</p>}
          </div>
        ))
      )}
    </div>
  )
}
