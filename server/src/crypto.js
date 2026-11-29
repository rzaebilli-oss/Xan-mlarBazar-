import crypto from 'node:crypto'

// Kart nömrələri bazada açıq şəkildə saxlanılmır: AES-256-GCM ilə şifrələnir.
const KEY = crypto.createHash('sha256').update(process.env.CARD_ENC_KEY || 'xb-development-key').digest()

export function encrypt(plain) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', KEY, iv)
  const data = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()])
  return [iv.toString('base64'), data.toString('base64'), cipher.getAuthTag().toString('base64')].join('.')
}

export function decrypt(payload) {
  const [iv, data, tag] = String(payload || '').split('.')
  if (!iv || !data || !tag) return ''
  const decipher = crypto.createDecipheriv('aes-256-gcm', KEY, Buffer.from(iv, 'base64'))
  decipher.setAuthTag(Buffer.from(tag, 'base64'))
  return Buffer.concat([decipher.update(Buffer.from(data, 'base64')), decipher.final()]).toString('utf8')
}

export const cardDigits = (value) => String(value || '').replace(/\D/g, '')

export const formatCard = (digits) => String(digits || '').replace(/(\d{4})(?=\d)/g, '$1 ').trim()
