import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Account() {
  const { user, refresh } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    altPhone: user?.altPhone || '',
    address: user?.address || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    repeatPassword: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const change = (event) => setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.newPassword && form.newPassword !== form.repeatPassword) {
      setError('Yeni şifrə təkrarı uyğun gəlmir')
      return
    }
    setBusy(true)
    try {
      await api('/auth/profile', {
        method: 'PUT',
        body: {
          firstName: form.firstName,
          lastName: form.lastName,
          phone: form.phone,
          altPhone: form.altPhone,
          address: form.address,
          email: form.email,
          currentPassword: form.currentPassword,
          newPassword: form.newPassword || undefined,
        },
      })
      await refresh()
      setForm((prev) => ({ ...prev, currentPassword: '', newPassword: '', repeatPassword: '' }))
      toast('Məlumatlarınız yeniləndi ✅')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="panel form-narrow">
      <h1 className="page-title">Hesabım</h1>
      <p className="note mb">
        Bütün qeydiyyat məlumatlarınızı burada redaktə edə bilərsiniz. Dəyişikliyi yadda saxlamaq üçün cari şifrənizi
        daxil edin.
      </p>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={submit}>
        <div className="field-row">
          <div className="field">
            <label htmlFor="firstName">Ad</label>
            <input id="firstName" name="firstName" value={form.firstName} onChange={change} required />
          </div>
          <div className="field">
            <label htmlFor="lastName">Soyad</label>
            <input id="lastName" name="lastName" value={form.lastName} onChange={change} required />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="phone">Telefon</label>
            <input id="phone" name="phone" value={form.phone} onChange={change} required />
          </div>
          <div className="field">
            <label htmlFor="altPhone">Əlavə telefon</label>
            <input id="altPhone" name="altPhone" value={form.altPhone} onChange={change} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="address">Ünvan</label>
          <input id="address" name="address" value={form.address} onChange={change} required />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={change} required />
        </div>

        <hr style={{ border: 0, borderTop: '1px solid var(--line)', margin: '18px 0' }} />

        <div className="field">
          <label htmlFor="currentPassword">Cari şifrə *</label>
          <input
            id="currentPassword"
            name="currentPassword"
            type="password"
            value={form.currentPassword}
            onChange={change}
            required
            autoComplete="current-password"
          />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="newPassword">Yeni şifrə (istəyə bağlı)</label>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              value={form.newPassword}
              onChange={change}
              autoComplete="new-password"
            />
          </div>
          <div className="field">
            <label htmlFor="repeatPassword">Yeni şifrə təkrarı</label>
            <input
              id="repeatPassword"
              name="repeatPassword"
              type="password"
              value={form.repeatPassword}
              onChange={change}
              autoComplete="new-password"
            />
          </div>
        </div>

        <button className="btn btn-block" disabled={busy}>
          {busy ? 'Yadda saxlanılır...' : 'Yadda saxla'}
        </button>
      </form>

      <p className="note mt center">
        Satıcı mısınız?{' '}
        <Link to="/seller" style={{ color: 'var(--pink)', fontWeight: 700 }}>
          Satıcı panelinə keçin
        </Link>
      </p>
    </div>
  )
}
