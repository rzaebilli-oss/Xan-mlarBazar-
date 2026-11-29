import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { money } from '../utils'

export default function Cart() {
  const { items, remove, total } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const checkout = () => {
    if (!user) {
      navigate('/login?next=%2Fcheckout')
      return
    }
    navigate('/checkout')
  }

  return (
    <div>
      <h1 className="page-title">Səbət</h1>
      {items.length === 0 ? (
        <div className="empty">
          <p style={{ fontSize: 34 }}>🛒</p>
          <p>Səbətiniz boşdur.</p>
          <Link to="/" className="btn mt">
            Məhsullara bax
          </Link>
        </div>
      ) : (
        <div className="panel">
          {items.map((item) => (
            <div className="row-item" key={item.key}>
              <Link to={`/product/${item.productId}`} className="thumb-img">
                {item.image ? <img src={item.image} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🌸'}
              </Link>
              <div className="grow">
                <Link to={`/product/${item.productId}`} style={{ fontWeight: 700 }}>
                  {item.title}
                </Link>
                <div className="muted small">📍 {item.region}</div>
                {(item.size || item.color) && (
                  <div className="small">
                    {item.size && <span className="tag" style={{ marginRight: 6 }}>Ölçü: {item.size}</span>}
                    {item.color && <span className="tag">Rəng: {item.color}</span>}
                  </div>
                )}
                <div className="muted small">Satıcı: {item.sellerName}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'var(--pink)', fontWeight: 800, fontSize: 18 }}>{money(item.price)}</div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(item.key)}>
                  Sil
                </button>
              </div>
            </div>
          ))}

          <div className="total-line">
            <span>Cəmi:</span>
            <span className="price">{money(total)}</span>
          </div>

          <p className="note mt">
            Saytda onlayn ödəniş yoxdur. Sifarişdən sonra satıcı sizinlə əlaqə saxlayacaq və ödənişi birbaşa onun
            kartına köçürəcəksiniz.
          </p>

          <button type="button" className="btn btn-block mt" onClick={checkout}>
            Sifariş et
          </button>
        </div>
      )}
    </div>
  )
}
