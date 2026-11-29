import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Login() {
  const { user, login, loading } = useAuth()
  const [params] = useSearchParams()
  const next = params.get('next') || '/'
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!loading && user) return <Navigate to={next} replace />

  const change = (event) => setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(form.email.trim(), form.password)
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
      <h1 className="page-title">Giriş</h1>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={submit}>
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
            autoComplete="current-password"
          />
        </div>
        <button className="btn btn-block" disabled={busy}>
          {busy ? 'Daxil olunur...' : 'Daxil ol'}
        </button>
      </form>
      <p className="note mt center">
        Hesabınız yoxdur?{' '}
        <Link to={`/register?next=${encodeURIComponent(next)}`} style={{ color: 'var(--pink)', fontWeight: 700 }}>
          Qeydiyyatdan keçin
        </Link>
      </p>
    </div>
  )
}
