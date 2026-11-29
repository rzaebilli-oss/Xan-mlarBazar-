import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api'
import { useToast } from '../../context/ToastContext'
import { money } from '../../utils'

export default function SellerProducts() {
  const toast = useToast()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    api('/seller/products')
      .then((data) => setProducts(data.products))
      .catch((err) => toast(err.message))
      .finally(() => setLoading(false))
  }, [toast])

  useEffect(() => {
    load()
  }, [load])

  const toggleStatus = async (product) => {
    const status = product.status === 'active' ? 'draft' : 'active'
    try {
      await api(`/products/${product.id}/status`, { method: 'PATCH', body: { status } })
      toast(status === 'active' ? 'Məhsul satışa çıxarıldı ✅' : 'Məhsul satışdan götürüldü')
      load()
    } catch (err) {
      toast(err.message)
    }
  }

  const remove = async (product) => {
    if (!window.confirm(`«${product.title}» məhsulu silinsin?`)) return
    try {
      await api(`/products/${product.id}`, { method: 'DELETE' })
      toast('Məhsul silindi')
      load()
    } catch (err) {
      toast(err.message)
    }
  }

  if (loading) return <div className="spinner" />

  if (!products.length) {
    return (
      <div className="empty">
        <p style={{ fontSize: 34 }}>🌸</p>
        <p>Hələ məhsulunuz yoxdur.</p>
        <Link to="/seller/new" className="btn mt">
          + Yeni məhsul
        </Link>
      </div>
    )
  }

  return (
    <div className="panel">
      {products.map((product) => (
        <div className="row-item" key={product.id}>
          <Link to={`/product/${product.id}`} className="thumb-img">
            {product.image ? (
              <img src={product.image} alt={product.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              '🌸'
            )}
          </Link>
          <div className="grow">
            <div style={{ fontWeight: 700 }}>{product.title}</div>
            <div style={{ color: 'var(--pink)', fontWeight: 800 }}>{money(product.price)}</div>
            <div className="small muted">
              {product.category} · 📍 {product.region}
            </div>
            <div className="card-stats" style={{ marginTop: 4 }}>
              <span>👁 {product.views}</span>
              <span>❤ {product.likes}</span>
              <span className={`badge-status ${product.status === 'active' ? 'badge-active' : 'badge-draft'}`}>
                {product.status === 'active' ? 'Satışda' : 'Qaralama'}
              </span>
            </div>
          </div>
          <div className="row-actions">
            <Link to={`/seller/edit/${product.id}`} className="btn btn-outline btn-sm">
              Redaktə
            </Link>
            <button type="button" className="btn btn-sm" onClick={() => toggleStatus(product)}>
              {product.status === 'active' ? 'Satışdan götür' : 'Satışa çıxar'}
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(product)}>
              Sil
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
