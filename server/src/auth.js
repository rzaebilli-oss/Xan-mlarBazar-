import crypto from 'node:crypto'
import { prisma } from './db.js'

export const SESSION_COOKIE = 'xb_sid'
const SESSION_DAYS = 30

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex')

export async function createSession(res, userId) {
  const token = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)
  await prisma.session.create({ data: { id: hashToken(token), userId, expiresAt } })
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  })
}

export async function destroySession(req, res) {
  const token = req.cookies?.[SESSION_COOKIE]
  if (token) await prisma.session.deleteMany({ where: { id: hashToken(token) } }).catch(() => {})
  res.clearCookie(SESSION_COOKIE, { path: '/' })
}

/** Sessiya cookie-sinə əsasən istifadəçini qaytarır (və ya null). */
export async function readUser(req) {
  const token = req.cookies?.[SESSION_COOKIE]
  if (!token) return null
  const session = await prisma.session.findUnique({
    where: { id: hashToken(token) },
    include: { user: { include: { sellerProfile: true } } },
  })
  if (!session) return null
  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {})
    return null
  }
  return session.user
}

export const attachUser = async (req, res, next) => {
  try {
    req.user = await readUser(req)
    next()
  } catch (err) {
    next(err)
  }
}

export const requireAuth = (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Bu bölmə üçün daxil olmalısınız' })
  next()
}

/** async route handler-ləri üçün xəta tutucu. */
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
