import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { money } from '../utils'
import Stars from './Stars'

export default function ProductCard({ product, onBuy }) {
  const { user } = useAuth()
  const { add } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const hasOptions = product.sizes?.length > 0 || product.colors?.length > 0
  const url = `/product/${product.id}`

  const requireLogin = () => {
    navigate(`/login?next=${encodeURIComponent(url)}`)
  }

  const buy = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (hasOptions) {
      toast('Ölçü və rəng seçimi üçün məhsul səhifəsinə keçin')
      navigate(url)
      return
    }
    if (!user) {
      requireLogin()
      return
    }
    if (onBuy) onBuy(product)
  }

  const addToCart = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (hasOptions) {
      toast('Ölçü və rəng seçimi üçün məhsul səhifəsinə keçin')
      navigate(url)
      return
    }
    add({
      productId: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      region: product.region,
      sellerId: product.seller?.id,
      sellerName: product.seller?.name,
      size: null,
      color: null,
    })
    toast('Səbətə əlavə olundu 🛒')
  }

  return (
    <article className="card">
      <Link to={url} className="card-media" aria-label={product.title}>
        {product.image ? (
          <img src={product.image} alt={product.title} loading="lazy" />
        ) : (
          <span className="placeholder">🌸</span>
        )}
        <span className="card-cat">{product.category}</span>
      </Link>

      <div className="card-body">
        <Link to={url} className="card-title">
          {product.title}
        </Link>
        <div className="card-price">{money(product.price)}</div>
        <div className="card-region">📍 {product.region}</div>
        <div className="card-stats">
          <span title="Baxış sayı">👁 {product.views}</span>
          <span title="Bəyənmə sayı">❤ {product.likes}</span>
        </div>
        <div className="card-seller">
          <Stars value={product.seller?.rating?.avg || 0} />
          <span>{product.seller?.name}</span>
        </div>
        <div className="card-actions">
          <button type="button" className="btn" onClick={buy}>
            ⚡ Al
          </button>
          <button type="button" className="btn btn-outline" onClick={addToCart}>
            🛒 Səbətə əlavə et
          </button>
        </div>
      </div>
    </article>
  )
}
