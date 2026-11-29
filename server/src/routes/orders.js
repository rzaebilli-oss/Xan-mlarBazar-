import { Router } from 'express'
import { prisma, STATUS_LABELS } from '../db.js'
import { ah, requireAuth } from '../auth.js'
import { newOrderEmail, sendMail } from '../mail.js'

const router = Router()

const money = (value) => (value / 100).toFixed(2) + ' ₼'

router.post(
  '/',
  requireAuth,
  ah(async (req, res) => {
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : []
    if (!rawItems.length) return res.status(400).json({ error: 'Səbət boşdur' })

    const ids = [...new Set(rawItems.map((i) => String(i?.productId || '')))].filter(Boolean)
    const products = await prisma.product.findMany({
      where: { id: { in: ids }, status: 'active' },
      include: { media: { orderBy: { position: 'asc' }, take: 1 } },
    })
    const byId = new Map(products.map((p) => [p.id, p]))

    const groups = new Map()
    for (const raw of rawItems) {
      const product = byId.get(String(raw?.productId || ''))
      if (!product) return res.status(400).json({ error: 'Məhsullardan biri artıq mövcud deyil' })
      if (product.sellerId === req.user.id) {
        return res.status(400).json({ error: 'Öz məhsulunuzu ala bilməzsiniz' })
      }

      const size = raw?.size ? String(raw.size).slice(0, 20) : null
      const color = raw?.color ? String(raw.color).slice(0, 40) : null
      if (product.sizes.length && !size) return res.status(400).json({ error: `«${product.title}» üçün ölçü seçin` })
      if (product.colors.length && !color) return res.status(400).json({ error: `«${product.title}» üçün rəng seçin` })

      const list = groups.get(product.sellerId) || []
      list.push({
        productId: product.id,
        title: product.title,
        price: product.price,
        size,
        color,
        region: product.region,
        image: product.media[0]?.url || null,
      })
      groups.set(product.sellerId, list)
    }

    const created = []
    for (const [sellerId, items] of groups) {
      const total = items.reduce((sum, item) => sum + item.price, 0)
      const order = await prisma.order.create({
        data: {
          buyerId: req.user.id,
          sellerId,
          total,
          status: 'new',
          items: { create: items },
        },
        include: { items: true },
      })
      created.push(order)

      const shortId = order.id.slice(-6).toUpperCase()
      await prisma.notification.createMany({
        data: [
          {
            userId: req.user.id,
            type: 'order_created',
            text: `Sifarişiniz verildi (#${shortId}). Sifarişin tam dəqiqləşdirilməsi üçün satıcı tezliklə sizinlə əlaqə saxlayacaq.`,
          },
          {
            userId: sellerId,
            type: 'new_order',
            text: `Yeni sifarişiniz var (#${shortId}): ${items.map((i) => i.title).join(', ')} — ${money(total)}`,
          },
        ],
      })

      const seller = await prisma.user.findUnique({ where: { id: sellerId } })
      if (seller?.email) {
        const mail = newOrderEmail({
          sellerName: [seller.firstName, seller.lastName].filter(Boolean).join(' '),
          buyer: req.user,
          items,
          total,
          orderId: order.id,
        })
        await sendMail({ to: seller.email, ...mail })
      }
    }

    res.status(201).json({
      orders: created.map((o) => ({ id: o.id, total: o.total, shortId: o.id.slice(-6).toUpperCase() })),
    })
  }),
)

router.get(
  '/',
  requireAuth,
  ah(async (req, res) => {
    const orders = await prisma.order.findMany({
      where: { buyerId: req.user.id },
      include: {
        items: true,
        seller: { select: { id: true, firstName: true, lastName: true, phone: true } },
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
        seller: {
          id: o.sellerId,
          name: [o.seller.firstName, o.seller.lastName].filter(Boolean).join(' '),
          phone: o.seller.phone,
        },
        items: o.items,
      })),
    })
  }),
)

export default router
