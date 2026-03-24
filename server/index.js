import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import analyzeRoutes from './routes/analyze.js'

dotenv.config()

const app = express()
const PORT = 5000

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api', analyzeRoutes)

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'MoodBoard AI server is running!' })
})

// Connect to MongoDB then start server
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected')
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`)
    })
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message)
  })