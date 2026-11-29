import nodemailer from 'nodemailer'

const host = process.env.SMTP_HOST
const port = Number(process.env.SMTP_PORT || 587)
const from = process.env.SMTP_FROM || 'XanımlarBazarı <no-reply@xanimlarbazari.az>'

let transport = null
if (host) {
  transport = nodemailer.createTransport({
    host,
    port,
    secure: String(process.env.SMTP_SECURE) === 'true' || port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  })
}

/**
 * SMTP konfiqurasiyası yoxdursa email göndərilmir, məzmun log-a yazılır ki,
 * sifariş axını yenə də işləsin.
 */
export async function sendMail({ to, subject, text, html }) {
  if (!transport) {
    console.log(`[mail:dev] → ${to} | ${subject}\n${text}`)
    return { skipped: true }
  }
  try {
    await transport.sendMail({ from, to, subject, text, html })
    return { sent: true }
  } catch (err) {
    console.error(`[mail] göndərilə bilmədi (${to}):`, err.message)
    return { sent: false, error: err.message }
  }
}

export const newOrderEmail = ({ sellerName, buyer, items, total, orderId }) => ({
  subject: 'XanımlarBazarı — Yeni sifarişiniz var',
  text: [
    `Salam ${sellerName},`,
    '',
    'XanımlarBazarı saytında yeni sifarişiniz var.',
    '',
    `Sifariş: #${String(orderId).slice(-6).toUpperCase()}`,
    ...items.map((i) => `• ${i.title}${i.size ? ` | Ölçü: ${i.size}` : ''}${i.color ? ` | Rəng: ${i.color}` : ''} — ${(i.price / 100).toFixed(2)} ₼`),
    `Cəmi: ${(total / 100).toFixed(2)} ₼`,
    '',
    'Alıcı məlumatları:',
    `${buyer.firstName} ${buyer.lastName}`,
    `Telefon: ${buyer.phone}${buyer.altPhone ? ` / ${buyer.altPhone}` : ''}`,
    `Ünvan: ${buyer.address}`,
    '',
    'Zəhmət olmasa alıcı ilə əlaqə saxlayın, sifarişi dəqiqləşdirin və ödənişin kartınıza köçürülməsini xahiş edin.',
    'Sifarişin detalları: Satıcı paneli → Sifarişlər.',
  ].join('\n'),
})
