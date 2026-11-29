import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const empty = {
  firstName: '',
  lastName: '',
  phone: '',
  altPhone: '',
  address: '',
  email: '',
  password: '',
}

export default function Register() {
  const { user, register, loading } = useAuth()
  const [params] = useSearchParams()
  const next = params.get('next') || '/'
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!loading && user) return <Navigate to={next} replace />

  const change = (event) => setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await register({ ...form, email: form.email.trim().toLowerCase() })
      toast('Xoş gəldiniz! 🌸')
      navigate(next, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="panel form-narrow">
      <h1 className="page-title">Qeydiyyat</h1>
      <p className="note mb">
        Hər istifadəçi həm alıcı, həm də satıcı ola bilər. Sifarişlərin dəqiqləşdirilməsi üçün məlumatlarınızı düzgün
        yazın.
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
            <input
              id="phone"
              name="phone"
              value={form.phone}
              onChange={change}
              placeholder="+994 50 000 00 00"
              required
              autoComplete="tel"
            />
          </div>
          <div className="field">
            <label htmlFor="altPhone">Əlavə telefon (istəyə bağlı)</label>
            <input
              id="altPhone"
              name="altPhone"
              value={form.altPhone}
              onChange={change}
              placeholder="Məlumatların dəqiqləşdirilməsi üçün"
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="address">Ünvan</label>
          <input
            id="address"
            name="address"
            value={form.address}
            onChange={change}
            placeholder="Şəhər, küçə, bina, mənzil"
            required
            autoComplete="street-address"
          />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={change} required autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="password">Şifrə</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={change}
            required
            minLength={6}
            autoComplete="new-password"
          />
          <p className="form-hint">Ən azı 6 simvol.</p>
        </div>
        <button className="btn btn-block" disabled={busy}>
          {busy ? 'Qeydiyyat aparılır...' : 'Qeydiyyatdan keç'}
        </button>
      </form>
      <p className="note mt center">
        Hesabınız var?{' '}
        <Link to={`/login?next=${encodeURIComponent(next)}`} style={{ color: 'var(--pink)', fontWeight: 700 }}>
          Daxil olun
        </Link>
      </p>
    </div>
  )
}
