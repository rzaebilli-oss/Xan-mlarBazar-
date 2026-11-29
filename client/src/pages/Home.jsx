import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import ProductCard from '../components/ProductCard'
import { CATEGORIES } from '../constants'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Home() {
  const [params] = useSearchParams()
  const q = params.get('q') || ''
  const [category, setCategory] = useState('')
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    const qs = new URLSearchParams()
    if (q) qs.set('q', q)
    if (category) qs.set('category', category)
    api(`/products?${qs.toString()}`)
      .then((data) => {
        if (!cancelled) setProducts(data.products)
      })
      .catch((err) => {
        if (!cancelled) toast(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [q, category, toast])

  const buyNow = (product) => {
    navigate('/checkout', { state: { buyNow: { productId: product.id, size: null, color: null } } })
  }

  const heading = q ? `«${q}» üzrə nəticələr` : category || 'Bütün məhsullar'

  return (
    <div>
      {!q && (
        <section className="hero">
          <h1>
            Xanımlar üçün <span>onlayn bazar</span>
          </h1>
          <p>
            Hər kateqoriyada məhsul paylaş, sat. Saytda onlayn ödəniş yoxdur və komissiya tutulmur — pul birbaşa
            satıcının kartına köçürülür.
          </p>
          <div className="hero-tags">
            <span className="hero-tag">✅ Komissiya yoxdur</span>
            <span className="hero-tag">💳 Ödəniş birbaşa satıcıya</span>
            <span className="hero-tag">📞 Satıcı sizinlə əlaqə saxlayır</span>
          </div>
          {!user && (
            <div className="btn-row">
              <Link to="/register" className="btn">
                Qeydiyyatdan keç
              </Link>
              <Link to="/become-seller" className="btn btn-outline">
                Satıcı ol
              </Link>
            </div>
          )}
        </section>
      )}

      <div className="chips" role="tablist" aria-label="Kateqoriyalar">
        <button type="button" className={`chip ${!category ? 'active' : ''}`} onClick={() => setCategory('')}>
          Hamısı
        </button>
        {CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            className={`chip ${category === item ? 'active' : ''}`}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="flex-between">
        <h2 className="section-title" style={{ marginTop: 12 }}>
          {heading}
        </h2>
        {!loading && <span className="muted small">{products.length} məhsul</span>}
      </div>

      {loading ? (
        <div className="spinner" />
      ) : products.length ? (
        <div className="grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onBuy={buyNow} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <p style={{ fontSize: 34 }}>🌸</p>
          <p>{q ? 'Axtarışınıza uyğun məhsul tapılmadı.' : 'Bu kateqoriyada hələ məhsul yoxdur.'}</p>
          <p className="small mt">İlk məhsulu siz paylaşın — satıcı olmaq çox asandır.</p>
          <Link to="/become-seller" className="btn mt">
            Satıcı ol
          </Link>
        </div>
      )}
    </div>
  )
}
