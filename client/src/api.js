export async function api(path, { method = 'GET', body, form } = {}) {
  const options = { method, credentials: 'include', headers: {} }
  if (form) {
    options.body = form
  } else if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(`/api${path}`, options)
  } catch {
    throw new Error('Serverə qoşulmaq mümkün olmadı')
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const err = new Error(data?.error || 'Xəta baş verdi')
    err.status = res.status
    throw err
  }
  return data
}
