import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useNotifications } from '../context/NotificationContext'
import { useToast } from '../context/ToastContext'
import { formatDate } from '../utils'

export default function Notifications() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const { refresh } = useNotifications()
  const toast = useToast()

  useEffect(() => {
    let cancelled = false
    api('/notifications')
      .then(async (data) => {
        if (cancelled) return
        setItems(data.notifications)
        if (data.unread > 0) {
          await api('/notifications/read-all', { method: 'POST' }).catch(() => {})
          setItems((prev) => prev.map((n) => ({ ...n, read: true })))
          refresh()
        }
      })
      .catch((err) => toast(err.message))
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [refresh, toast])

  return (
    <div>
      <h1 className="page-title">🔔 Bildirişlər</h1>
      {loading ? (
        <div className="spinner" />
      ) : items.length === 0 ? (
        <div className="empty">Hələ bildirişiniz yoxdur.</div>
      ) : (
        <div className="panel">
          {items.map((item) => (
            <div className="row-item" key={item.id} style={{ alignItems: 'flex-start' }}>
              <span style={{ fontSize: 22 }}>
                {item.type === 'new_order' ? '🛍️' : item.type === 'order_status' ? '🔄' : item.type === 'seller_welcome' ? '🎉' : '📦'}
              </span>
              <div className="grow">
                <div style={{ fontWeight: item.read ? 500 : 700 }}>{item.text}</div>
                <div className="muted small">{formatDate(item.createdAt)}</div>
              </div>
              {!item.read && <span className="badge" style={{ position: 'static' }}>yeni</span>}
            </div>
          ))}
        </div>
      )}
      <p className="note mt">
        Yeni sifarişlər barədə satıcıya email də göndərilir. <Link to="/orders" style={{ color: 'var(--pink)' }}>Sifarişlərim →</Link>
      </p>
    </div>
  )
}
