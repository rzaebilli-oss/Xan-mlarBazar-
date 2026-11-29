import { Router } from 'express'
import { prisma } from '../db.js'
import { ah, requireAuth } from '../auth.js'

const router = Router()
router.use(requireAuth)

router.get(
  '/',
  ah(async (req, res) => {
    const [items, unread] = await Promise.all([
      prisma.notification.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      prisma.notification.count({ where: { userId: req.user.id, read: false } }),
    ])
    res.json({ notifications: items, unread })
  }),
)

router.get(
  '/unread-count',
  ah(async (req, res) => {
    const unread = await prisma.notification.count({ where: { userId: req.user.id, read: false } })
    res.json({ unread })
  }),
)

router.post(
  '/read-all',
  ah(async (req, res) => {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, read: false },
      data: { read: true },
    })
    res.json({ ok: true })
  }),
)

export default router
