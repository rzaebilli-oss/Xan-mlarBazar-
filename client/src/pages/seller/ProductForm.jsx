import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api'
import { CATEGORIES, REGIONS, SIZES } from '../../constants'
import { useToast } from '../../context/ToastContext'

const emptyForm = {
  title: '',
  price: '',
  description: '',
  category: 'Geyim',
  region: '',
  colors: '',
}

export default function ProductForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const toast = useToast()
  const fileRef = useRef(null)

  const [form, setForm] = useState(emptyForm)
  const [sizes, setSizes] = useState([])
  const [media, setMedia] = useState([])
  const [loading, setLoading] = useState(editing)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!editing) return
    api(`/seller/products/${id}`)
      .then((data) => {
        const p = data.product
        setForm({
          title: p.title,
          price: (p.price / 100).toFixed(2),
          description: p.description || '',
          category: p.category,
          region: p.region,
          colors: (p.colors || []).join(', '),
        })
        setSizes(p.sizes || [])
        setMedia((p.media || []).map((m) => ({ url: m.url, type: m.type })))
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [editing, id])

  const change = (event) => setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))

  const toggleSize = (size) => {
    setSizes((prev) => (prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]))
  }

  const onFiles = async (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (!files.length) return
    if (media.length + files.length > 30) {
      setError('Bir məhsula maksimum 30 fayl yükləmək olar')
      return
    }
    const body = new FormData()
    files.forEach((file) => body.append('files', file))
    setUploading(true)
    setError('')
    try {
      const data = await api('/uploads', { method: 'POST', form: body })
      setMedia((prev) => [...prev, ...data.files])
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  const removeMedia = (index) => setMedia((prev) => prev.filter((_, i) => i !== index))

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSaving(true)
    const payload = {
      ...form,
      sizes: form.category === 'Geyim' ? sizes : [],
      colors: form.category === 'Geyim' ? form.colors.split(',').map((c) => c.trim()).filter(Boolean) : [],
      media,
    }
    try {
      if (editing) {
        await api(`/products/${id}`, { method: 'PUT', body: payload })
        toast('Məhsul yeniləndi ✅')
      } else {
        await api('/products', { method: 'POST', body: payload })
        toast('Məhsul qaralama kimi saxlanıldı. Satışa çıxarmaq üçün «Satışa çıxar» düyməsini basın.')
      }
      navigate('/seller')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="spinner" />

  return (
    <div className="panel">
      <h2 className="section-title" style={{ marginTop: 0 }}>
        {editing ? 'Məhsulu redaktə et' : 'Yeni məhsul'}
      </h2>
      {error && <div className="alert alert-error">{error}</div>}
      {!editing && (
        <div className="alert alert-info">
          Məhsul əvvəlcə <strong>qaralama</strong> kimi saxlanılır. Hazır olduqda «Məhsullarım» bölməsindən «Satışa
          çıxar» düyməsini basın.
        </div>
      )}

      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="title">Məhsulun adı *</label>
          <input id="title" name="title" value={form.title} onChange={change} required minLength={3} />
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="price">Qiymət (₼) *</label>
            <input
              id="price"
              name="price"
              value={form.price}
              onChange={change}
              placeholder="49.90"
              inputMode="decimal"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="region">Bölgə *</label>
            <input
              id="region"
              name="region"
              value={form.region}
              onChange={change}
              list="region-options"
              placeholder="Bakı, Sumqayıt..."
              required
            />
            <datalist id="region-options">
              {REGIONS.map((region) => (
                <option key={region} value={region} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="field">
          <label htmlFor="category">Kateqoriya *</label>
          <select id="category" name="category" value={form.category} onChange={change} required>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {form.category === 'Geyim' && (
          <>
            <div className="field">
              <label>Ölçülər</label>
              <div className="opt-list">
                {SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`opt-btn ${sizes.includes(size) ? 'active' : ''}`}
                    onClick={() => toggleSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
              <p className="form-hint">Alıcı məhsul səhifəsində bu ölçülərdən birini seçəcək.</p>
            </div>
            <div className="field">
              <label htmlFor="colors">Rənglər</label>
              <input
                id="colors"
                name="colors"
                value={form.colors}
                onChange={change}
                placeholder="qara, ağ, çəhrayı"
              />
              <p className="form-hint">Rəngləri vergüllə ayırın.</p>
            </div>
          </>
        )}

        <div className="field">
          <label htmlFor="description">Təsvir</label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={change}
            rows={5}
            placeholder="Məhsul haqqında ətraflı məlumat..."
          />
        </div>

        <div className="field">
          <label>Şəkil və video ({media.length}/30)</label>
          <div className="uploader">
            <input
              ref={fileRef}
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={onFiles}
              id="media-input"
            />
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => fileRef.current?.click()}
              disabled={uploading || media.length >= 30}
            >
              {uploading ? 'Yüklənir...' : '📷 Fayl seç'}
            </button>
            <p className="form-hint">Bir məhsula maksimum 30 fayl (şəkil və ya video).</p>
          </div>

          {media.length > 0 && (
            <div className="media-list">
              {media.map((item, index) => (
                <div className="media-item" key={`${item.url}-${index}`}>
                  {item.type === 'video' ? (
                    <video src={item.url} muted />
                  ) : (
                    <img src={item.url} alt="" />
                  )}
                  <button type="button" className="media-remove" onClick={() => removeMedia(index)} aria-label="Sil">
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="btn-row">
          <button className="btn" disabled={saving || uploading}>
            {saving ? 'Yadda saxlanılır...' : editing ? 'Yadda saxla' : 'Qaralama kimi saxla'}
          </button>
          <Link to="/seller" className="btn btn-ghost">
            Ləğv et
          </Link>
        </div>
      </form>
    </div>
  )
}
