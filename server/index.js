
import express from 'express'
import dotenv from 'dotenv'
import authRoutes from './routes/authRoutes.js'
import experimentRoutes from './routes/experimentRoutes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

// Health Check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Robot Experiment Manager API is running',
  })
})

// Authentication API
app.use('/api/auth', authRoutes)

// Experiment API
app.use('/api/experiments', experimentRoutes)

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`)
})
