import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api'
import { useToast } from '../../context/ToastContext'
import { formatDate, money, STATUS_STYLES } from '../../utils'

export default function SellerOrders() {
  const toast = useToast()
  const [data, setData] = useState({ orders: [], statuses: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api('/seller/orders')
      .then(setData)
      .catch((err) => toast(err.message))
      .finally(() => setLoading(false))
  }, [toast])

  const changeStatus = async (order, status) => {
    try {
      const result = await api(`/seller/orders/${order.id}/status`, { method: 'PATCH', body: { status } })
      setData((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === order.id ? { ...o, status: result.status, statusLabel: result.statusLabel } : o,
        ),
      }))
      toast('Status yeniləndi ✅ Alıcıya bildiriş göndərildi.')
    } catch (err) {
      toast(err.message)
    }
  }

  if (loading) return <div className="spinner" />

  if (!data.orders.length) {
    return <div className="empty">Hələ sifarişiniz yoxdur.</div>
  }

  return (
    <div>
      {data.orders.map((order) => (
        <div className="order-card" key={order.id}>
          <div className="order-head">
            <div>
              <strong>#{order.shortId}</strong>{' '}
              <span className="muted small">· {formatDate(order.createdAt)}</span>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className={`badge-status ${STATUS_STYLES[order.status] || 'badge-new'}`}>{order.statusLabel}</span>
              <select
                value={order.status}
                onChange={(event) => changeStatus(order, event.target.value)}
                aria-label="Sifariş statusu"
                style={{
                  padding: '7px 10px',
                  borderRadius: 10,
                  border: '2px solid var(--line)',
                  fontSize: 13,
                  fontWeight: 700,
                  color: 'var(--ink)',
                  background: '#fff',
                }}
              >
                {data.statuses.map((status) => (
                  <option key={status.key} value={status.key}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="buyer-box">
            <div>
              <strong>Alıcı:</strong> {order.buyer.name}
            </div>
            <div>
              <strong>Telefon:</strong>{' '}
              <a href={`tel:${order.buyer.phone}`}>📞 {order.buyer.phone}</a>
              {order.buyer.altPhone && (
                <>
                  {' '}
                  / <a href={`tel:${order.buyer.altPhone}`}>📞 {order.buyer.altPhone}</a>
                </>
              )}
            </div>
            <div>
              <strong>Ünvan:</strong> {order.buyer.address}
            </div>
            <div>
              <strong>Email:</strong> {order.buyer.email}
            </div>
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
            <span className="note">
              Alıcı ilə əlaqə saxlayın və pulun kartınıza köçürülməsini xahiş edin.{' '}
              <Link to="/seller/card" style={{ color: 'var(--pink)' }}>
                Kartım
              </Link>
            </span>
            <span className="price">{money(order.total)}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
