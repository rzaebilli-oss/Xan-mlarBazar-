import { prisma } from './db.js'

export function publicUser(user, sellerProfile) {
  if (!user) return null
  const seller = sellerProfile ?? user.sellerProfile ?? null
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    altPhone: user.altPhone || '',
    address: user.address,
    email: user.email,
    createdAt: user.createdAt,
    isSeller: Boolean(seller),
    hasCard: Boolean(seller?.cardLast4),
    cardLast4: seller?.cardLast4 || null,
  }
}

export function sellerName(seller) {
  return [seller?.firstName, seller?.lastName].filter(Boolean).join(' ')
}

/** Məhsul kartı: grid üçün yığcam format. */
export function cardProduct(product, rating) {
  return {
    id: product.id,
    title: product.title,
    price: product.price,
    category: product.category,
    region: product.region,
    sizes: product.sizes || [],
    colors: product.colors || [],
    status: product.status,
    image: product.media?.[0]?.url || null,
    views: product._count?.views ?? 0,
    likes: product._count?.likes ?? 0,
    createdAt: product.createdAt,
    seller: {
      id: product.sellerId,
      name: sellerName(product.seller),
      rating: rating || { avg: 0, count: 0 },
    },
  }
}

export async function ratingsFor(sellerIds) {
  const ids = [...new Set((sellerIds || []).filter(Boolean))]
  if (!ids.length) return {}
  const rows = await prisma.review.groupBy({
    by: ['sellerId'],
    where: { sellerId: { in: ids } },
    _avg: { rating: true },
    _count: { _all: true },
  })
  const map = {}
  for (const row of rows) {
    map[row.sellerId] = {
      avg: Number((row._avg.rating || 0).toFixed(2)),
      count: row._count._all,
    }
  }
  return map
}

export async function ratingFor(sellerId) {
  const map = await ratingsFor([sellerId])
  return map[sellerId] || { avg: 0, count: 0 }
}
