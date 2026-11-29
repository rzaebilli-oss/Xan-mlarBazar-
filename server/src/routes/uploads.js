import crypto from 'node:crypto'
import path from 'node:path'
import { Router } from 'express'
import multer from 'multer'
import { requireAuth } from '../auth.js'

const router = Router()
const uploadDir = process.env.UPLOAD_DIR || path.resolve('uploads')

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase().replace(/[^.a-z0-9]/g, '').slice(0, 10)
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 40 * 1024 * 1024, files: 30 },
  fileFilter: (req, file, cb) => {
    if (/^(image|video)\//.test(file.mimetype || '')) return cb(null, true)
    const err = new Error('Yalnız şəkil və video faylları yükləmək olar')
    err.status = 400
    cb(err)
  },
})

router.post('/', requireAuth, upload.array('files', 30), (req, res) => {
  const files = (req.files || []).map((file) => ({
    url: `/uploads/${file.filename}`,
    type: file.mimetype.startsWith('video/') ? 'video' : 'image',
  }))
  res.status(201).json({ files })
})

export default router
