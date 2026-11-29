import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

const onlyDigits = (value) => String(value || '').replace(/\D/g, '').slice(0, 16)
const prettyCard = (digits) => digits.replace(/(\d{4})(?=\d)/g, '$1 ')

export default function SellerCard() {
  const { refresh } = useAuth()
  const toast = useToast()
  const [current, setCurrent] = useState(null)
  const [missing, setMissing] = useState(false)
  const [card, setCard] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/seller/card')
      .then((data) => setCurrent(data.cardNumber))
      .catch(() => setMissing(true))
      .finally(() => setLoading(false))
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (card.length !== 16) {
      setError('Kart nömrəsi 16 rəqəmdən ibarət olmalıdır')
      return
    }
    setSaving(true)
    try {
      const data = await api('/seller/card', { method: 'PUT', body: { cardNumber: card } })
      setCurrent(data.cardNumber)
      setCard('')
      setMissing(false)
      await refresh()
      toast('Kart nömrəniz yeniləndi ✅')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="spinner" />

  if (missing) {
    return (
      <div className="empty">
        <p>Kart məlumatı tapılmadı. Əvvəlcə satıcı hesabınızı yaradın.</p>
        <Link to="/become-seller" className="btn mt">
          Satıcı ol
        </Link>
      </div>
    )
  }

  return (
    <div className="panel form-narrow" style={{ margin: 0 }}>
      <h2 className="section-title" style={{ marginTop: 0 }}>
        Kartım
      </h2>
      <p className="note mb">
        Alıcı pulu birbaşa bu karta köçürür. Kart nömrəsi şifrələnərək saxlanılır və yalnız sizə görünür.
      </p>

      <div className="alert alert-info">
        Cari kart: <strong>{current || '—'}</strong>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="card">Yeni kart nömrəsi (16 rəqəm)</label>
          <input
            id="card"
            value={prettyCard(card)}
            onChange={(event) => setCard(onlyDigits(event.target.value))}
            placeholder="0000 0000 0000 0000"
            inputMode="numeric"
            required
          />
        </div>
        <button className="btn" disabled={saving}>
          {saving ? 'Yadda saxlanılır...' : 'Kartı dəyiş'}
        </button>
      </form>
    </div>
  )
}
