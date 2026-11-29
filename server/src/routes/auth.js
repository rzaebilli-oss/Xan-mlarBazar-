import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { prisma } from '../db.js'
import { ah, createSession, destroySession, requireAuth } from '../auth.js'
import { publicUser } from '../serialize.js'

const router = Router()
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const str = (value, max = 200) => String(value ?? '').trim().slice(0, max)

function readProfile(body) {
  return {
    firstName: str(body.firstName, 60),
    lastName: str(body.lastName, 60),
    phone: str(body.phone, 30),
    altPhone: str(body.altPhone, 30) || null,
    address: str(body.address, 300),
    email: str(body.email, 160).toLowerCase(),
  }
}

function validateProfile(p) {
  if (!p.firstName || !p.lastName) return 'Ad və soyadı daxil edin'
  if (!p.phone) return 'Telefon nömrəsini daxil edin'
  if (!p.address) return 'Ünvanı daxil edin'
  if (!emailRe.test(p.email)) return 'Düzgün email ünvanı daxil edin'
  return null
}

router.post(
  '/register',
  ah(async (req, res) => {
    const profile = readProfile(req.body || {})
    const password = String(req.body?.password || '')
    const problem = validateProfile(profile)
    if (problem) return res.status(400).json({ error: problem })
    if (password.length < 6) return res.status(400).json({ error: 'Şifrə ən azı 6 simvol olmalıdır' })

    const exists = await prisma.user.findUnique({ where: { email: profile.email } })
    if (exists) return res.status(409).json({ error: 'Bu email ilə hesab artıq mövcuddur' })

    const user = await prisma.user.create({
      data: { ...profile, passwordHash: await bcrypt.hash(password, 10) },
      include: { sellerProfile: true },
    })
    await createSession(res, user.id)
    res.status(201).json({ user: publicUser(user) })
  }),
)

router.post(
  '/login',
  ah(async (req, res) => {
    const email = str(req.body?.email, 160).toLowerCase()
    const password = String(req.body?.password || '')
    const user = await prisma.user.findUnique({ where: { email }, include: { sellerProfile: true } })
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Email və ya şifrə səhvdir' })
    }
    await createSession(res, user.id)
    res.json({ user: publicUser(user) })
  }),
)

router.post(
  '/logout',
  ah(async (req, res) => {
    await destroySession(req, res)
    res.json({ ok: true })
  }),
)

router.get(
  '/me',
  ah(async (req, res) => {
    if (!req.user) return res.json({ user: null })
    res.json({ user: publicUser(req.user) })
  }),
)

router.put(
  '/profile',
  requireAuth,
  ah(async (req, res) => {
    const currentPassword = String(req.body?.currentPassword || '')
    if (!currentPassword) {
      return res.status(400).json({ error: 'Dəyişiklik üçün cari şifrənizi daxil edin' })
    }
    const valid = await bcrypt.compare(currentPassword, req.user.passwordHash)
    if (!valid) return res.status(400).json({ error: 'Cari şifrə səhvdir' })

    const profile = readProfile(req.body || {})
    const problem = validateProfile(profile)
    if (problem) return res.status(400).json({ error: problem })

    const taken = await prisma.user.findFirst({
      where: { email: profile.email, id: { not: req.user.id } },
    })
    if (taken) return res.status(409).json({ error: 'Bu email artıq başqa hesabda istifadə olunur' })

    const data = { ...profile }
    const newPassword = String(req.body?.newPassword || '')
    if (newPassword) {
      if (newPassword.length < 6) return res.status(400).json({ error: 'Yeni şifrə ən azı 6 simvol olmalıdır' })
      data.passwordHash = await bcrypt.hash(newPassword, 10)
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data,
      include: { sellerProfile: true },
    })
    res.json({ user: publicUser(user) })
  }),
)

export default router
