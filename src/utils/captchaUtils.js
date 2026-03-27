// Utility functions for the frustrating CAPTCHA system
// These functions implement various deception and frustration mechanics

// Generate random delay for deceptive UI behavior
export const getRandomDelay = (min = 100, max = 500) => {
  return Math.floor(Math.random() * (max - min) + min)
}

// Generate fake analysis messages
export const getAnalysisMessage = () => {
  const messages = [
    "Analyzing behavior patterns...",
    "Computing human probability...",
    "Verifying neural responses...",
    "Checking micro-movements...",
    "Evaluating click dynamics...",
    "Processing biometric data...",
    "Cross-referencing with known bots...",
    "Calculating patience threshold...",
    "Measuring frustration levels...",
    "Assessing determination score..."
  ]
  return messages[Math.floor(Math.random() * messages.length)]
}

// Generate sarcastic success message
export const getSuccessMessage = () => {
  const messages = [
    "Verification inconclusive, but acceptable.",
    "You've proven... something. Probably.",
    "Congratulations! You're mostly human.",
    "Verification complete. We think.",
    "Success! Or at least we're tired of testing.",
    "You passed! Don't let it go to your head.",
    "Verified. Your patience is... impressive.",
    "Authentication successful. Was it worth it?"
  ]
  return messages[Math.floor(Math.random() * messages.length)]
}

// Generate fake confidence score
export const generateConfidenceScore = () => {
  // Weighted towards lower scores for maximum frustration
  const base = Math.random() * 60 + 20
  return Math.round(base)
}

// Generate vague image selection prompt
export const getVaguePrompt = () => {
  const prompts = [
    "Select all images that feel correct",
    "Choose the images that seem right",
    "Pick the ones that look appropriate",
    "Select images that match your intuition",
    "Choose based on your best judgment",
    "Select what seems reasonable",
    "Pick the images that resonate with you"
  ]
  return prompts[Math.floor(Math.random() * prompts.length)]
}

// Generate distorted audio parameters
export const getAudioParams = () => ({
  frequency: Math.random() * 400 + 100,
  duration: Math.random() * 2 + 1,
  distortion: Math.random() * 0.5 + 0.3,
  reverb: Math.random() * 0.8 + 0.2,
  noise: Math.random() * 0.4
})

// Check if should trigger frustration event
export const shouldTriggerFrustration = (probability = 0.15) => {
  return Math.random() < probability
}

// Generate random shape for canvas task
export const getRandomShape = () => {
  const shapes = ['circle', 'square', 'triangle', 'star', 'spiral', 'wave']
  return shapes[Math.floor(Math.random() * shapes.length)]
}

// Calculate drawing accuracy (with intentional imprecision)
export const calculateDrawingAccuracy = (userDrawing, targetShape) => {
  // Always return a value that feels unfair
  const baseAccuracy = Math.random() * 40 + 30
  // Sometimes perfect drawings still fail
  if (baseAccuracy > 85 && Math.random() < 0.3) {
    return Math.random() * 20 + 60
  }
  return baseAccuracy
}

// Generate countdown timer with unpredictable behavior
export const getCountdownDuration = () => {
  // Sometimes gives less time than expected
  const base = 30
  const variance = Math.random() * 10 - 5
  return Math.max(10, base + variance)
}

// Generate attention test question
export const getAttentionQuestion = (videoContent) => {
  const questions = [
    "What color was the flashing element?",
    "How many times did the object move?",
    "What was the hidden number?",
    "Which direction did the shape rotate?",
    "What appeared in the corner at 2.5 seconds?"
  ]
  return questions[Math.floor(Math.random() * questions.length)]
}

// Generate file challenge content
export const generateFileChallenge = () => {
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
}

// Generate sequence for memory task
export const generateSequence = (length = 5) => {
  const sequence = []
  for (let i = 0; i < length; i++) {
    sequence.push(Math.floor(Math.random() * 9) + 1)
  }
  return sequence
}

// Shuffle array with animation-friendly output
export const shuffleArray = (array) => {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

// Generate fake progress increment
export const getFakeProgress = (currentProgress) => {
  // Sometimes progress goes backwards
  if (Math.random() < 0.1) {
    return Math.max(0, currentProgress - Math.random() * 10)
  }
  // Sometimes progress stalls
  if (Math.random() < 0.2) {
    return currentProgress
  }
  // Normal progress (but slower than expected)
  return Math.min(100, currentProgress + Math.random() * 5)
}

// Generate glitch effect parameters
export const getGlitchParams = () => ({
  intensity: Math.random() * 10 + 5,
  duration: Math.random() * 200 + 100,
  frequency: Math.random() * 0.5 + 0.1
})

// Check if should show near-completion trap
export const shouldShowTrap = (stage, totalStages) => {
  return stage === totalStages - 1 && Math.random() < 0.4
}

// Generate behavior analysis data
export const analyzeBehavior = (clicks, time, wrongAnswers) => {
  const clickRate = clicks / (time || 1)
  const errorRate = wrongAnswers / (clicks || 1)
  
  // Intentionally unfair analysis
  if (clickRate > 2) return "Suspicious: Too fast"
  if (clickRate < 0.5) return "Suspicious: Too slow"
  if (errorRate > 0.3) return "Low confidence: High error rate"
  if (errorRate < 0.1) return "Suspicious: Too accurate"
  
  return "Analyzing..."
}

// Generate random image grid
export const generateImageGrid = (size = 9) => {
  const images = []
  const categories = ['cats', 'dogs', 'cars', 'buildings', 'nature', 'abstract']
  
  for (let i = 0; i < size; i++) {
    images.push({
      id: i,
      category: categories[Math.floor(Math.random() * categories.length)],
      isCorrect: Math.random() < 0.3, // Only 30% are "correct"
      url: `https://picsum.photos/seed/${Math.random()}/150/150`
    })
  }
  
  return images
}

// Secret element position (for true completion)
export const getSecretPosition = () => ({
  x: Math.floor(Math.random() * 80) + 10,
  y: Math.floor(Math.random() * 80) + 10,
  size: 5
})

// Validate secret click
export const isSecretClick = (x, y, secretPos) => {
  const distance = Math.sqrt(
    Math.pow(x - secretPos.x, 2) + Math.pow(y - secretPos.y, 2)
  )
  return distance < secretPos.size
}
