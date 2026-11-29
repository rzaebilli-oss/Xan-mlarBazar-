import { Router } from 'express'
import { prisma, CATEGORIES, SIZES } from '../db.js'
import { ah, requireAuth } from '../auth.js'
import { cardProduct, ratingsFor } from '../serialize.js'

const router = Router()

export const productInclude = {
  seller: { select: { id: true, firstName: true, lastName: true } },
  media: { orderBy: { position: 'asc' } },
  _count: { select: { views: true, likes: true } },
}

const str = (value, max = 200) => String(value ?? '').trim().slice(0, max)

export function readProduct(body) {
  const title = str(body?.title, 120)
  const priceNumber = Number(String(body?.price ?? '').replace(',', '.'))
  const description = str(body?.description, 4000)
  const category = str(body?.category, 60)
  const region = str(body?.region, 60)

  if (title.length < 3) return { error: 'Məhsulun adı ən azı 3 simvol olmalıdır' }
  if (!Number.isFinite(priceNumber) || priceNumber <= 0) return { error: 'Düzgün qiymət daxil edin' }
  if (!CATEGORIES.includes(category)) return { error: 'Kateqoriya seçin' }
  if (!region) return { error: 'Məhsulun yerləşdiyi bölgəni yazın' }

  const rawSizes = Array.isArray(body?.sizes) ? body.sizes : []
  const sizes = category === 'Geyim' ? [...new Set(rawSizes.filter((s) => SIZES.includes(s)))] : []

  const rawColors = Array.isArray(body?.colors) ? body.colors : String(body?.colors || '').split(',')
  const colors =
    category === 'Geyim'
      ? [...new Set(rawColors.map((c) => str(c, 30)).filter(Boolean))].slice(0, 20)
      : []

  const media = (Array.isArray(body?.media) ? body.media : [])
    .filter((m) => m && typeof m.url === 'string' && m.url.startsWith('/uploads/'))
    .slice(0, 30)
    .map((m, index) => ({
      url: m.url,
      type: m.type === 'video' ? 'video' : 'image',
      position: index,
    }))

  return {
    value: {
      title,
      price: Math.round(priceNumber * 100),
      description,
      category,
      region,
      sizes,
      colors,
    },
    media,
  }
}

router.get(
  '/',
  ah(async (req, res) => {
    const q = str(req.query.q, 120)
    const category = str(req.query.category, 60)
    const sellerId = str(req.query.seller, 60)

    const where = { status: 'active' }
    if (category && CATEGORIES.includes(category)) where.category = category
    if (sellerId) where.sellerId = sellerId
    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { region: { contains: q, mode: 'insensitive' } },
      ]
    }

    const products = await prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: { createdAt: 'desc' },
      take: 200,
    })
    const ratings = await ratingsFor(products.map((p) => p.sellerId))
    res.json({ products: products.map((p) => cardProduct(p, ratings[p.sellerId])) })
  }),
)

router.get(
  '/:id',
  ah(async (req, res) => {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: productInclude,
    })
    if (!product) return res.status(404).json({ error: 'Məhsul tapılmadı' })
    const isOwner = req.user?.id === product.sellerId
    if (product.status !== 'active' && !isOwner) {
      return res.status(404).json({ error: 'Məhsul tapılmadı' })
    }

    const [ratings, liked, others, reviewStats] = await Promise.all([
      ratingsFor([product.sellerId]),
      req.user
        ? prisma.like.findUnique({
            where: { productId_userId: { productId: product.id, userId: req.user.id } },
          })
        : null,
      prisma.product.findMany({
        where: { sellerId: product.sellerId, status: 'active', id: { not: product.id } },
        include: productInclude,
        orderBy: { createdAt: 'desc' },
        take: 8,
      }),
      prisma.review.aggregate({
        where: { sellerId: product.sellerId },
        _avg: { rating: true },
        _count: { _all: true },
      }),
    ])

    const sellerRatings = await ratingsFor(others.map((p) => p.sellerId))

    res.json({
      product: {
        ...cardProduct(product, ratings[product.sellerId]),
        description: product.description,
        media: product.media,
        seller: {
          id: product.sellerId,
          name: [product.seller.firstName, product.seller.lastName].filter(Boolean).join(' '),
          rating: ratings[product.sellerId] || { avg: 0, count: 0 },
          reviewCount: reviewStats._count._all,
        },
      },
      liked: Boolean(liked),
      isOwner,
      others: others.map((p) => cardProduct(p, sellerRatings[p.sellerId])),
    })
  }),
)

router.post(
  '/:id/view',
  ah(async (req, res) => {
    const sessionId = str(req.body?.sessionId, 80)
    if (!sessionId) return res.status(400).json({ error: 'Sessiya identifikatoru yoxdur' })
    const product = await prisma.product.findUnique({ where: { id: req.params.id } })
    if (!product) return res.status(404).json({ error: 'Məhsul tapılmadı' })

    await prisma.productView.createMany({
      data: [{ productId: product.id, sessionId }],
      skipDuplicates: true,
    })
    const [views, likes] = await Promise.all([
      prisma.productView.count({ where: { productId: product.id } }),
      prisma.like.count({ where: { productId: product.id } }),
    ])
    res.json({ views, likes })
  }),
)

router.post(
  '/:id/like',
  requireAuth,
  ah(async (req, res) => {
    const product = await prisma.product.findUnique({ where: { id: req.params.id } })
    if (!product) return res.status(404).json({ error: 'Məhsul tapılmadı' })

    const key = { productId_userId: { productId: product.id, userId: req.user.id } }
    const existing = await prisma.like.findUnique({ where: key })
    if (existing) await prisma.like.delete({ where: key })
    else await prisma.like.create({ data: { productId: product.id, userId: req.user.id } })

    const likes = await prisma.like.count({ where: { productId: product.id } })
    res.json({ liked: !existing, likes })
  }),
)

router.post(
  '/',
  requireAuth,
  ah(async (req, res) => {
    const parsed = readProduct(req.body || {})
    if (parsed.error) return res.status(400).json({ error: parsed.error })

    const product = await prisma.product.create({
      data: {
        ...parsed.value,
        sellerId: req.user.id,
        status: 'draft',
        media: { create: parsed.media },
      },
      include: productInclude,
    })
    res.status(201).json({ product: cardProduct(product) })
  }),
)

router.put(
  '/:id',
  requireAuth,
  ah(async (req, res) => {
    const product = await prisma.product.findUnique({ where: { id: req.params.id } })
    if (!product) return res.status(404).json({ error: 'Məhsul tapılmadı' })
    if (product.sellerId !== req.user.id) return res.status(403).json({ error: 'Bu məhsul sizə aid deyil' })

    const parsed = readProduct(req.body || {})
    if (parsed.error) return res.status(400).json({ error: parsed.error })

    const updated = await prisma.$transaction(async (tx) => {
      await tx.media.deleteMany({ where: { productId: product.id } })
      return tx.product.update({
        where: { id: product.id },
        data: { ...parsed.value, media: { create: parsed.media } },
        include: productInclude,
      })
    })
    res.json({ product: cardProduct(updated) })
  }),
)

router.patch(
  '/:id/status',
  requireAuth,
  ah(async (req, res) => {
    const status = String(req.body?.status || '')
    if (!['active', 'draft'].includes(status)) return res.status(400).json({ error: 'Yanlış status' })

    const product = await prisma.product.findUnique({ where: { id: req.params.id } })
    if (!product) return res.status(404).json({ error: 'Məhsul tapılmadı' })
    if (product.sellerId !== req.user.id) return res.status(403).json({ error: 'Bu məhsul sizə aid deyil' })

    const updated = await prisma.product.update({
      where: { id: product.id },
      data: { status },
      include: productInclude,
    })
    res.json({ product: cardProduct(updated) })
  }),
)

router.delete(
  '/:id',
  requireAuth,
  ah(async (req, res) => {
    const product = await prisma.product.findUnique({ where: { id: req.params.id } })
    if (!product) return res.status(404).json({ error: 'Məhsul tapılmadı' })
    if (product.sellerId !== req.user.id) return res.status(403).json({ error: 'Bu məhsul sizə aid deyil' })
    await prisma.product.delete({ where: { id: product.id } })
    res.json({ ok: true })
  }),
)

export default router
