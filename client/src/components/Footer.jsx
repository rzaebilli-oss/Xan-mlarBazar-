import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-links">
          <Link to="/about">Sayt haqqında</Link>
          <Link to="/">Məhsullar</Link>
          <Link to="/become-seller">Satıcı ol</Link>
        </div>
        <p>🌸 XanımlarBazarı — onlayn ödəniş yoxdur, komissiya tutulmur.</p>
        <p>Alıcı pulu birbaşa satıcının kartına köçürür.</p>
      </div>
    </footer>
  )
}
