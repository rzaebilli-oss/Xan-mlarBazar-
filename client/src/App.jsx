import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import Footer from './components/Footer'
import Header from './components/Header'
import Protected from './components/Protected'
import About from './pages/About'
import Account from './pages/Account'
import BecomeSeller from './pages/BecomeSeller'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Home from './pages/Home'
import Login from './pages/Login'
import Notifications from './pages/Notifications'
import Orders from './pages/Orders'
import ProductPage from './pages/ProductPage'
import Register from './pages/Register'
import SellerPage from './pages/SellerPage'
import SellerPanel from './pages/SellerPanel'
import ProductForm from './pages/seller/ProductForm'
import SellerCard from './pages/seller/SellerCard'
import SellerOrders from './pages/seller/SellerOrders'
import SellerProducts from './pages/seller/SellerProducts'
import SellerReviews from './pages/seller/SellerReviews'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function NotFound() {
  return (
    <div className="empty">
      <p style={{ fontSize: 40 }}>🌸</p>
      <h2 className="page-title">Səhifə tapılmadı</h2>
      <p className="mb">Axtardığınız səhifə mövcud deyil.</p>
      <Link to="/" className="btn">
        Ana səhifəyə qayıt
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Header />
      <main className="container page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/seller/:id" element={<SellerPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/about" element={<About />} />
          <Route path="/cart" element={<Cart />} />
          <Route
            path="/checkout"
            element={
              <Protected>
                <Checkout />
              </Protected>
            }
          />
          <Route
            path="/orders"
            element={
              <Protected>
                <Orders />
              </Protected>
            }
          />
          <Route
            path="/notifications"
            element={
              <Protected>
                <Notifications />
              </Protected>
            }
          />
          <Route
            path="/account"
            element={
              <Protected>
                <Account />
              </Protected>
            }
          />
          <Route
            path="/become-seller"
            element={
              <Protected>
                <BecomeSeller />
              </Protected>
            }
          />
          <Route
            path="/seller"
            element={
              <Protected>
                <SellerPanel />
              </Protected>
            }
          >
            <Route index element={<SellerProducts />} />
            <Route path="new" element={<ProductForm />} />
            <Route path="edit/:id" element={<ProductForm />} />
            <Route path="orders" element={<SellerOrders />} />
            <Route path="reviews" element={<SellerReviews />} />
            <Route path="card" element={<SellerCard />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
