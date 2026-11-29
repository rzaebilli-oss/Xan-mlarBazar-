export default function Stars({ value = 0, count = 0, big = false, showValue = false }) {
  const rounded = Math.round(Number(value) || 0)
  return (
    <span className={`stars ${big ? 'big' : ''}`}>
      {'★'.repeat(Math.max(0, Math.min(5, rounded)))}
      {'☆'.repeat(Math.max(0, 5 - rounded))}
      {showValue && (
        <span style={{ color: 'var(--muted)', fontSize: '13px', marginLeft: 6, letterSpacing: 0 }}>
          {(Number(value) || 0).toFixed(1)}
          {count ? ` (${count})` : ''}
        </span>
      )}
    </span>
  )
}
