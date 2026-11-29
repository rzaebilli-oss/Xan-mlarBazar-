import { PrismaClient } from '@prisma/client'

export const prisma = new PrismaClient()

export const CATEGORIES = [
  'Geyim',
  'Ayaqqabı',
  'Çanta və aksesuar',
  'Kosmetika',
  'Elektronika',
  'Ev və məişət',
  'Mebel',
  'Uşaq məhsulları',
  'Qida',
  'Avtomobil',
  'İdman',
  'Kitab və hobbi',
  'Əl işi',
  'Digər',
]

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL']

export const ORDER_STATUSES = ['new', 'contacted', 'paid', 'cancelled']

export const STATUS_LABELS = {
  new: 'Yeni',
  contacted: 'Əlaqə saxlanıldı',
  paid: 'Ödəniş alındı',
  cancelled: 'Ləğv edildi',
}
