
import express from 'express'
import { requireAuth } from '../middleware/requireAuth.js'

const router = express.Router()

router.get('/me', requireAuth, (req, res) => {
  res.status(200).json({
    authenticated: true,
    user: req.user,
  })
})

export default router
