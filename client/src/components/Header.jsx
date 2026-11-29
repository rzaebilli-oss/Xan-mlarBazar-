import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useNotifications } from '../context/NotificationContext'

export default function Header() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const { unread } = useNotifications()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const qParam = params.get('q') || ''
  const [q, setQ] = useState(qParam)

  useEffect(() => {
    setQ(qParam)
  }, [qParam])

  const submit = (event) => {
    event.preventDefault()
    const term = q.trim()
    navigate(term ? `/?q=${encodeURIComponent(term)}` : '/')
  }

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header className="site-header">
      <div className="container header-top">
        <Link to="/" className="logo">
          🌸 XanımlarBazarı
        </Link>

        <form className="searchbar" onSubmit={submit} role="search">
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Məhsul və ya bölgə axtar..."
            aria-label="Məhsul axtar"
          />
          <button type="submit" aria-label="Axtar">
            🔍
          </button>
        </form>

        <div className="header-icons">
          <Link to="/cart" className="icon-btn" title="Səbət" aria-label="Səbət">
            🛒
            {count > 0 && <span className="badge">{count}</span>}
          </Link>
          <Link to="/notifications" className="icon-btn" title="Bildirişlər" aria-label="Bildirişlər">
            🔔
            {unread > 0 && <span className="badge">{unread > 99 ? '99+' : unread}</span>}
          </Link>
          {user ? (
            <Link to="/account" className="icon-btn" title="Hesabım" aria-label="Hesabım">
              👤
            </Link>
          ) : (
            <Link to="/login" className="icon-btn" title="Giriş" aria-label="Giriş">
              ➜
            </Link>
          )}
        </div>
      </div>

      <nav className="container header-nav">
        <NavLink to="/" end>
          Ana səhifə
        </NavLink>
        <NavLink to="/orders">📦 Sifarişlərim</NavLink>
        <NavLink to="/cart">🛒 Səbət</NavLink>
        {user ? (
          <>
            <NavLink to="/seller">Satıcı paneli</NavLink>
            {!user.isSeller && (
              <NavLink to="/become-seller" className="nav-soft">
                Satıcı ol
              </NavLink>
            )}
            <NavLink to="/account">Hesabım</NavLink>
            <button type="button" onClick={handleLogout}>
              Çıxış
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Giriş</NavLink>
            <NavLink to="/register" className="nav-soft">
              Qeydiyyat
            </NavLink>
          </>
        )}
        <NavLink to="/about">Sayt haqqında</NavLink>
      </nav>
    </header>
  )
}
