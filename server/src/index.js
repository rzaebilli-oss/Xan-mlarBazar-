import express from 'express'
import cookieParser from 'cookie-parser'
import fs from 'node:fs'
import path from 'node:path'
import { attachUser } from './auth.js'
import authRoutes from './routes/auth.js'
import productRoutes from './routes/products.js'
import sellerPublicRoutes from './routes/sellers.js'
import orderRoutes from './routes/orders.js'
import sellerPanelRoutes from './routes/seller-panel.js'
import notificationRoutes from './routes/notifications.js'
import uploadRoutes from './routes/uploads.js'

const app = express()
app.set('trust proxy', 1)
app.disable('x-powered-by')

app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

const uploadDir = process.env.UPLOAD_DIR || path.resolve('uploads')
fs.mkdirSync(uploadDir, { recursive: true })
app.use('/uploads', express.static(uploadDir, { maxAge: '7d' }))

app.get('/api/health', (req, res) => res.json({ ok: true }))

app.use(attachUser)
app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/sellers', sellerPublicRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/seller', sellerPanelRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/uploads', uploadRoutes)

app.use('/api', (req, res) => res.status(404).json({ error: 'Belə bir endpoint yoxdur' }))

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err)
  const status = err.status || (err.code === 'LIMIT_FILE_SIZE' ? 413 : 500)
  const message =
    err.code === 'LIMIT_FILE_SIZE'
      ? 'Fayl çox böyükdür (maksimum 40 MB)'
      : err.code === 'LIMIT_FILE_COUNT'
        ? 'Bir məhsula maksimum 30 fayl yükləmək olar'
        : err.message || 'Server xətası'
  res.status(status).json({ error: message })
})

const port = Number(process.env.PORT || 3001)
app.listen(port, '0.0.0.0', () => console.log(`XanımlarBazarı API → http://0.0.0.0:${port}`))
