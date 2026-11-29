import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const onlyDigits = (value) => String(value || '').replace(/\D/g, '').slice(0, 16)
const prettyCard = (digits) => digits.replace(/(\d{4})(?=\d)/g, '$1 ')

export default function BecomeSeller() {
  const { user, refresh } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: user?.email || '', password: '', cardNumber: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const change = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: name === 'cardNumber' ? onlyDigits(value) : value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.cardNumber.length !== 16) {
      setError('Kart nömrəsi 16 rəqəmdən ibarət olmalıdır')
      return
    }
    setBusy(true)
    try {
      await api('/seller/register', { method: 'POST', body: form })
      await refresh()
      toast('Artıq satıcısınız! 🎉')
      navigate('/seller')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (user?.isSeller) {
    return (
      <div className="panel form-narrow">
        <h1 className="page-title">Satıcı hesabınız aktivdir 🌸</h1>
        <p className="note mb">
          Kart nömrəniz: <strong>•••• {user.cardLast4}</strong>
        </p>
        <div className="btn-row">
          <Link to="/seller" className="btn">
            Satıcı panelinə keç
          </Link>
          <Link to="/seller/card" className="btn btn-outline">
            Kartımı dəyiş
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="panel form-narrow">
      <h1 className="page-title">Satıcı ol</h1>
      <p className="note mb">
        Saytda onlayn ödəniş yoxdur — alıcı pulu birbaşa sizin kartınıza köçürür. Ona görə kart nömrənizi daxil etməyiniz
        tələb olunur. Kart nömrəsi şifrələnərək saxlanılır və yalnız sizə görünür.
      </p>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="email">Email (təsdiq üçün)</label>
          <input id="email" name="email" type="email" value={form.email} onChange={change} required />
        </div>
        <div className="field">
          <label htmlFor="password">Şifrə (təsdiq üçün)</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={change}
            required
            autoComplete="current-password"
          />
        </div>
        <div className="field">
          <label htmlFor="cardNumber">Kart nömrəsi (16 rəqəm)</label>
          <input
            id="cardNumber"
            name="cardNumber"
            value={prettyCard(form.cardNumber)}
            onChange={change}
            placeholder="0000 0000 0000 0000"
            inputMode="numeric"
            required
          />
          <p className="form-hint">Pulun köçürüləcəyi kart. Sonradan «Kartım» bölməsində dəyişə bilərsiniz.</p>
        </div>
        <button className="btn btn-block" disabled={busy}>
          {busy ? 'Yoxlanılır...' : 'Satıcı ol'}
        </button>
      </form>
    </div>
  )
}
