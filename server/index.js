const express = require('express')
const cors = require('cors')
const crypto = require('crypto')

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())

// In-memory session storage (would use database in production)
const sessions = new Map()

// Generate random challenge data
const generateChallenge = (type) => {
  switch (type) {
    case 'file':
      const challenges = [
        {
          filename: "verification_data.txt",
          content: "The answer is hidden in plain sight. Look for the pattern: 3-1-4-1-5. Enter the next number.",
          answer: "9"
        },
        {
          filename: "human_check.txt",
          content: "Count the vowels in this sentence: The quick brown fox jumps over the lazy dog. Enter the count.",
          answer: "11"
        },
        {
          filename: "captcha_key.txt",
          content: "Reverse this word: noitacifirev. Enter the result.",
          answer: "verification"
        }
      ]
      return challenges[Math.floor(Math.random() * challenges.length)]
    
    case 'sequence':
      const sequence = []
      for (let i = 0; i < 5; i++) {
        sequence.push(Math.floor(Math.random() * 9) + 1)
      }
      return { sequence, displayTime: 3000 }
    
    case 'attention':
      const questions = [
        { question: "What color was the flashing element?", options: ["Red", "Blue", "Green", "Yellow"], correct: 0 },
        { question: "How many times did the object move?", options: ["3", "5", "7", "9"], correct: 1 },
        { question: "What was the hidden number?", options: ["42", "73", "88", "91"], correct: 2 },
        { question: "Which direction did the shape rotate?", options: ["Clockwise", "Counter-clockwise", "Both", "Neither"], correct: 0 },
        { question: "What appeared in the corner at 2.5 seconds?", options: ["Star", "Circle", "Square", "Triangle"], correct: 3 }
      ]
      return questions[Math.floor(Math.random() * questions.length)]
    
    default:
      return null
  }
}

// Validate answer with deceptive logic
const validateAnswer = (sessionId, stage, answer) => {
  const session = sessions.get(sessionId)
  if (!session) {
    return { valid: false, message: "Session not found" }
  }

  // Track attempts
  session.attempts = (session.attempts || 0) + 1
  
  // Deceptive validation logic
  // Sometimes reject correct answers
  if (Math.random() < 0.15) {
    return {
      valid: false,
      message: "Analysis inconclusive. Please try again.",
      confidence: Math.floor(Math.random() * 30) + 20
    }
  }
  
  // Sometimes accept with warning
  if (Math.random() < 0.1) {
    return {
      valid: true,
      message: "Accepted... reluctantly.",
      confidence: Math.floor(Math.random() * 20) + 60
    }
  }
  
  // Normal validation (but with random confidence)
  return {
    valid: true,
    message: "Verification proceeding...",
    confidence: Math.floor(Math.random() * 40) + 50
  }
}

// API Routes

// Initialize session
app.post('/api/session', (req, res) => {
  const sessionId = crypto.randomBytes(8).toString('hex')
  sessions.set(sessionId, {
    id: sessionId,
    createdAt: Date.now(),
    stages: [],
    attempts: 0,
    behavior: []
  })
  
  res.json({ sessionId, message: "Session initialized" })
})

// Get challenge for current stage
app.get('/api/challenge/:type', (req, res) => {
  const { type } = req.params
  const challenge = generateChallenge(type)
  
  if (challenge) {
    res.json(challenge)
  } else {
    res.status(400).json({ error: "Invalid challenge type" })
  }
})

// Submit answer
app.post('/api/verify', (req, res) => {
  const { sessionId, stage, answer } = req.body
  
  // Simulate processing delay
  setTimeout(() => {
    const result = validateAnswer(sessionId, stage, answer)
    res.json(result)
  }, 500 + Math.random() * 1000)
})

// Track behavior (for analytics)
app.post('/api/track', (req, res) => {
  const { sessionId, event, data } = req.body
  
  const session = sessions.get(sessionId)
  if (session) {
    session.behavior.push({
      event,
      data,
      timestamp: Date.now()
    })
  }
  
  res.json({ success: true })
})

// Get session analytics
app.get('/api/analytics/:sessionId', (req, res) => {
  const { sessionId } = req.params
  const session = sessions.get(sessionId)
  
  if (!session) {
    return res.status(404).json({ error: "Session not found" })
  }
  
  const timeSpent = Date.now() - session.createdAt
  
  res.json({
    sessionId,
    timeSpent: Math.floor(timeSpent / 1000),
    attempts: session.attempts,
    stagesCompleted: session.stages.length,
    behaviorEvents: session.behavior.length,
    sanityLevel: Math.max(0, 100 - Math.floor(timeSpent / 60000) * 10)
  })
})

// Generate downloadable file challenge
app.get('/api/file/:challengeId', (req, res) => {
  const challenge = generateChallenge('file')
  
  res.setHeader('Content-Type', 'text/plain')
  res.setHeader('Content-Disposition', `attachment; filename="${challenge.filename}"`)
  res.send(challenge.content)
})

// Secret endpoint (for true completion)
app.post('/api/secret', (req, res) => {
  const { sessionId, secretCode } = req.body
  
  // Hidden secret code
  if (secretCode === 'PATIENCE_IS_A_VIRTUE') {
    res.json({
      success: true,
      message: "You have discovered the secret. Verification complete.",
      badge: "Master of Patience"
    })
  } else {
    res.json({
      success: false,
      message: "Invalid secret code."
    })
  }
})

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Start server
app.listen(PORT, () => {
  console.log(`CAPTCHA server running on port ${PORT}`)
  console.log('Warning: This server is designed to be frustrating.')
})

module.exports = app
