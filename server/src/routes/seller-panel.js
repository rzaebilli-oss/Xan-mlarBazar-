import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { prisma, ORDER_STATUSES, STATUS_LABELS } from '../db.js'
import { ah, requireAuth } from '../auth.js'
import { cardDigits, decrypt, encrypt, formatCard } from '../crypto.js'
import { cardProduct, ratingFor, ratingsFor } from '../serialize.js'
import { productInclude } from './products.js'

const router = Router()
router.use(requireAuth)

const money = (value) => (value / 100).toFixed(2) + ' ₼'

router.get(
  '/profile',
  ah(async (req, res) => {
    const seller = await prisma.seller.findUnique({ where: { userId: req.user.id } })
    res.json({
      isSeller: Boolean(seller),
      hasCard: Boolean(seller),
      cardLast4: seller?.cardLast4 || null,
    })
  }),
)

// Satıcı ol: email + şifrə təsdiqi və 16 rəqəmli kart nömrəsi
router.post(
  '/register',
  ah(async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    const digits = cardDigits(req.body?.cardNumber)

    if (email !== req.user.email) return res.status(400).json({ error: 'Email hesabınızla uyğun gəlmir' })
    if (!(await bcrypt.compare(password, req.user.passwordHash))) {
      return res.status(400).json({ error: 'Şifrə səhvdir' })
    }
    if (!/^\d{16}$/.test(digits)) {
      return res.status(400).json({ error: 'Kart nömrəsi 16 rəqəmdən ibarət olmalıdır' })
    }

    const existing = await prisma.seller.findUnique({ where: { userId: req.user.id } })
    const data = {
      cardEnc: encrypt(digits),
      cardLast4: digits.slice(-4),
    }
    await prisma.seller.upsert({
      where: { userId: req.user.id },
      create: { userId: req.user.id, ...data },
      update: data,
    })

    await prisma.notification.create({
      data: {
        userId: req.user.id,
        type: 'seller_welcome',
        text: existing ? 'Kart məlumatlarınız yeniləndi.' : 'Təbriklər! Artıq satıcısınız. Məhsul əlavə edib satışa çıxara bilərsiniz.',
      },
    })

    res.status(201).json({ isSeller: true, hasCard: true, cardLast4: data.cardLast4 })
  }),
)

router.get(
  '/card',
  ah(async (req, res) => {
    const seller = await prisma.seller.findUnique({ where: { userId: req.user.id } })
    if (!seller) return res.status(404).json({ error: 'Əvvəlcə satıcı olmalısınız' })
    res.json({
      cardNumber: formatCard(decrypt(seller.cardEnc)),
      cardLast4: seller.cardLast4,
    })
  }),
)

router.put(
  '/card',
  ah(async (req, res) => {
    const digits = cardDigits(req.body?.cardNumber)
    if (!/^\d{16}$/.test(digits)) {
      return res.status(400).json({ error: 'Kart nömrəsi 16 rəqəmdən ibarət olmalıdır' })
    }
    const seller = await prisma.seller.findUnique({ where: { userId: req.user.id } })
    if (!seller) return res.status(404).json({ error: 'Əvvəlcə satıcı olmalısınız' })

    await prisma.seller.update({
      where: { userId: req.user.id },
      data: { cardEnc: encrypt(digits), cardLast4: digits.slice(-4) },
    })
    res.json({ cardNumber: formatCard(digits), cardLast4: digits.slice(-4) })
  }),
)

router.get(
  '/products',
  ah(async (req, res) => {
    const products = await prisma.product.findMany({
      where: { sellerId: req.user.id },
      include: productInclude,
      orderBy: { createdAt: 'desc' },
    })
    const ratings = await ratingsFor([req.user.id])
    res.json({ products: products.map((p) => cardProduct(p, ratings[p.sellerId])) })
  }),
)

router.get(
  '/products/:id',
  ah(async (req, res) => {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: productInclude,
    })
    if (!product) return res.status(404).json({ error: 'Məhsul tapılmadı' })
    if (product.sellerId !== req.user.id) return res.status(403).json({ error: 'Bu məhsul sizə aid deyil' })
    res.json({
      product: {
        ...cardProduct(product),
        description: product.description,
        media: product.media,
      },
    })
  }),
)

router.get(
  '/orders',
  ah(async (req, res) => {
    const orders = await prisma.order.findMany({
      where: { sellerId: req.user.id },
      include: {
        items: true,
        buyer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            altPhone: true,
            address: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
    res.json({
      orders: orders.map((o) => ({
        id: o.id,
        shortId: o.id.slice(-6).toUpperCase(),
        status: o.status,
        statusLabel: STATUS_LABELS[o.status] || o.status,
        total: o.total,
        createdAt: o.createdAt,
        buyer: {
          name: [o.buyer.firstName, o.buyer.lastName].filter(Boolean).join(' '),
          phone: o.buyer.phone,
          altPhone: o.buyer.altPhone || '',
          address: o.buyer.address,
          email: o.buyer.email,
        },
        items: o.items,
      })),
      statuses: ORDER_STATUSES.map((key) => ({ key, label: STATUS_LABELS[key] })),
    })
  }),
)

router.patch(
  '/orders/:id/status',
  ah(async (req, res) => {
    const status = String(req.body?.status || '')
    if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ error: 'Yanlış status' })

    const order = await prisma.order.findUnique({ where: { id: req.params.id } })
    if (!order) return res.status(404).json({ error: 'Sifariş tapılmadı' })
    if (order.sellerId !== req.user.id) return res.status(403).json({ error: 'Bu sifariş sizə aid deyil' })

    const updated = await prisma.order.update({ where: { id: order.id }, data: { status } })
    const shortId = order.id.slice(-6).toUpperCase()
    await prisma.notification.create({
      data: {
        userId: order.buyerId,
        type: 'order_status',
        text: `#${shortId} nömrəli sifarişinizin statusu dəyişdi: ${STATUS_LABELS[status]}.`,
      },
    })
    res.json({ id: updated.id, status: updated.status, statusLabel: STATUS_LABELS[status] })
  }),
)

router.get(
  '/reviews',
  ah(async (req, res) => {
    const [reviews, rating] = await Promise.all([
      prisma.review.findMany({
        where: { sellerId: req.user.id },
        include: { buyer: { select: { firstName: true, lastName: true } } },
        orderBy: { updatedAt: 'desc' },
      }),
      ratingFor(req.user.id),
    ])
    res.json({
      rating,
      reviews: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        text: r.text,
        createdAt: r.updatedAt,
        buyerName: [r.buyer.firstName, r.buyer.lastName].filter(Boolean).join(' '),
      })),
    })
  }),
)

export { money }
export default router
