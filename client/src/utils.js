export const money = (cents) => `${((Number(cents) || 0) / 100).toFixed(2)} ₼`

export function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  const p = (n) => String(n).padStart(2, '0')
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`
}

export function sessionId() {
  const KEY = 'xb_session_id'
  let id = localStorage.getItem(KEY)
  if (!id) {
    id = (crypto.randomUUID && crypto.randomUUID()) || `s-${Date.now()}-${Math.random().toString(16).slice(2)}`
    localStorage.setItem(KEY, id)
  }
  return id
}

export const STATUS_STYLES = {
  new: 'badge-new',
  contacted: 'badge-contacted',
  paid: 'badge-paid',
  cancelled: 'badge-cancelled',
}
