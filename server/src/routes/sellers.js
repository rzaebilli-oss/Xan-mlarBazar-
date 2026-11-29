import { Router } from 'express'
import { prisma } from '../db.js'
import { ah, requireAuth } from '../auth.js'
import { cardProduct, ratingFor, ratingsFor, sellerName } from '../serialize.js'
import { productInclude } from './products.js'

const router = Router()

router.get(
  '/:id',
  ah(async (req, res) => {
    const seller = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: { sellerProfile: true },
    })
    if (!seller || !seller.sellerProfile) return res.status(404).json({ error: 'Satıcı tapılmadı' })

    const [products, reviews, rating, hasOrder, myReview] = await Promise.all([
      prisma.product.findMany({
        where: { sellerId: seller.id, status: 'active' },
        include: productInclude,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.review.findMany({
        where: { sellerId: seller.id },
        include: { buyer: { select: { firstName: true, lastName: true } } },
        orderBy: { updatedAt: 'desc' },
        take: 100,
      }),
      ratingFor(seller.id),
      req.user
        ? prisma.order.findFirst({
            where: { buyerId: req.user.id, sellerId: seller.id, status: { not: 'cancelled' } },
          })
        : null,
      req.user
        ? prisma.review.findUnique({
            where: { sellerId_buyerId: { sellerId: seller.id, buyerId: req.user.id } },
          })
        : null,
    ])

    const ratings = await ratingsFor(products.map((p) => p.sellerId))

    res.json({
      seller: {
        id: seller.id,
        name: sellerName(seller),
        firstName: seller.firstName,
        joinedAt: seller.createdAt,
        rating,
      },
      products: products.map((p) => cardProduct(p, ratings[p.sellerId])),
      reviews: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        text: r.text,
        createdAt: r.updatedAt,
        buyerName: sellerName(r.buyer),
      })),
      canReview: Boolean(req.user && req.user.id !== seller.id && hasOrder),
      myReview: myReview ? { rating: myReview.rating, text: myReview.text } : null,
    })
  }),
)

router.post(
  '/:id/reviews',
  requireAuth,
  ah(async (req, res) => {
    const sellerId = req.params.id
    if (sellerId === req.user.id) return res.status(400).json({ error: 'Özünüzə rəy yaza bilməzsiniz' })

    const seller = await prisma.user.findUnique({ where: { id: sellerId }, include: { sellerProfile: true } })
    if (!seller || !seller.sellerProfile) return res.status(404).json({ error: 'Satıcı tapılmadı' })

    const order = await prisma.order.findFirst({
      where: { buyerId: req.user.id, sellerId, status: { not: 'cancelled' } },
    })
    if (!order) return res.status(403).json({ error: 'Rəy yazmaq üçün bu satıcıdan sifariş etməlisiniz' })

    const rating = Number(req.body?.rating)
    const text = String(req.body?.text || '').trim().slice(0, 1500)
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ error: '1 ilə 5 arasında ulduz seçin' })
    }
    if (!text) return res.status(400).json({ error: 'Rəyinizi yazın' })

    await prisma.review.upsert({
      where: { sellerId_buyerId: { sellerId, buyerId: req.user.id } },
      create: { sellerId, buyerId: req.user.id, rating, text },
      update: { rating, text },
    })

    const stats = await ratingFor(sellerId)
    res.status(201).json({ ok: true, rating: stats })
  }),
)

export default router
