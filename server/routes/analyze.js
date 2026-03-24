import dotenv from 'dotenv'
dotenv.config()
import express from 'express'
import Groq from 'groq-sdk'
import Session from '../models/Session.js'
import { buildPrompt } from '../utils/prompt.js'

const router = express.Router()
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

// POST /api/analyze
router.post('/analyze', async (req, res) => {
  try {
    const { transcript, meetingType, speakerLabels } = req.body

    // Basic validation
    if (!transcript || transcript.trim() === '') {
      return res.status(400).json({ error: 'Transcript is required' })
    }
    if (!meetingType) {
      return res.status(400).json({ error: 'Meeting type is required' })
    }

    // Build the prompt
    const prompt = buildPrompt(transcript, meetingType, speakerLabels || {})

    // Call Groq API
    const message = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    })

    // Get the text response
    const rawText = message.choices[0].message.content

    // Parse JSON safely
    let result
    try {
      // Clean response in case model adds markdown
      const cleaned = rawText.replace(/```json|```/g, '').trim()
      result = JSON.parse(cleaned)
    } catch (parseError) {
      console.error('Failed to parse AI response:', rawText)
      return res.status(500).json({ error: 'AI returned invalid response. Please try again.' })
    }

    // Save to MongoDB
    const session = new Session({
      transcript,
      meetingType,
      speakerLabels,
      result
    })
    await session.save()

    // Return result with session ID
    res.json({ sessionId: session._id, result })

  } catch (error) {
    console.error('Analyze error FULL:', error)
    res.status(500).json({ error: error.message })
  }
})

// GET /api/history
router.get('/history', async (req, res) => {
  try {
    const sessions = await Session.find()
      .sort({ createdAt: -1 })
      .select('_id transcript meetingType createdAt')
    res.json(sessions)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch history' })
  }
})

// GET /api/history/:id
router.get('/history/:id', async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
    if (!session) {
      return res.status(404).json({ error: 'Session not found' })
    }
    res.json(session)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch session' })
  }
})

// DELETE /api/history/:id
router.delete('/history/:id', async (req, res) => {
  try {
    await Session.findByIdAndDelete(req.params.id)
    res.json({ message: 'Session deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete session' })
  }
})

export default router