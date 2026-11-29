import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function SellerPanel() {
  const { user } = useAuth()

  return (
    <div>
      <div className="flex-between mb">
        <h1 className="page-title" style={{ margin: 0 }}>
          Satıcı paneli
        </h1>
        {user?.isSeller && <span className="tag">💳 Kart: •••• {user.cardLast4}</span>}
      </div>

      {!user?.hasCard && (
        <div className="alert alert-warn">
          ⚠️ Kart nömrəniz qeydə alınmayıb. Alıcılar ödənişi kartınıza köçürdüyü üçün{' '}
          <Link to="/seller/card" style={{ fontWeight: 800, textDecoration: 'underline' }}>
            Kartım
          </Link>{' '}
          bölməsində 16 rəqəmli kart nömrənizi əlavə edin.
        </div>
      )}

      <div className="tabs">
        <NavLink to="/seller" end className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
          Məhsullarım
        </NavLink>
        <NavLink to="/seller/new" className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
          + Yeni məhsul
        </NavLink>
        <NavLink to="/seller/orders" className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
          Sifarişlər
        </NavLink>
        <NavLink to="/seller/reviews" className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
          Rəylər
        </NavLink>
        <NavLink to="/seller/card" className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
          Kartım
        </NavLink>
      </div>

      <Outlet />
    </div>
  )
}
