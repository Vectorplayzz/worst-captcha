import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useCaptchaStore from '../../state/captchaStore'
import { getRandomDelay, getAttentionQuestion } from '../../utils/captchaUtils'

// Stage 7: Attention test with hidden details in animations
const AttentionStage = ({ onComplete }) => {
  const [phase, setPhase] = useState('ready') // ready, watching, question, answer, result
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState([])
  const [correctIndex, setCorrectIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [attempts, setAttempts] = useState(0)
  const [message, setMessage] = useState('Watch the animation carefully')
  const [animationProgress, setAnimationProgress] = useState(0)
  const [hiddenElement, setHiddenElement] = useState(null)
  
  const { updateConfidence, trackClick, decreaseSanity } = useCaptchaStore()
  const animationRef = useRef(null)

  // Generate question and hidden element
  useEffect(() => {
    const questions = [
      { question: "What color was the flashing element?", options: ["Red", "Blue", "Green", "Yellow"], correct: 0 },
      { question: "How many times did the object move?", options: ["3", "5", "7", "9"], correct: 1 },
      { question: "What was the hidden number?", options: ["42", "73", "88", "91"], correct: 2 },
      { question: "Which direction did the shape rotate?", options: ["Clockwise", "Counter-clockwise", "Both", "Neither"], correct: 0 },
      { question: "What appeared in the corner at 2.5 seconds?", options: ["Star", "Circle", "Square", "Triangle"], correct: 3 }
    ]
    
    const q = questions[Math.floor(Math.random() * questions.length)]
    setQuestion(q.question)
    setOptions(q.options)
    setCorrectIndex(q.correct)
    
    // Set hidden element position
    setHiddenElement({
      x: Math.random() * 80 + 10,
      y: Math.random() * 80 + 10,
      type: ['number', 'symbol', 'color'][Math.floor(Math.random() * 3)]
    })
  }, [attempts])

  // Start animation
  const startAnimation = () => {
    setPhase('watching')
    setAnimationProgress(0)
    
    let progress = 0
    animationRef.current = setInterval(() => {
      progress += 1
      setAnimationProgress(progress)
      
      if (progress >= 100) {
        clearInterval(animationRef.current)
        setTimeout(() => {
          setPhase('question')
        }, 500)
      }
    }, 50)
  }

  const handleAnswerSelect = (index) => {
    setSelectedAnswer(index)
  }

  const handleSubmit = () => {
    trackClick()
    setAttempts(prev => prev + 1)
    setPhase('result')
    
    // Deceptive validation
    const isCorrect = selectedAnswer === correctIndex
    
    // Sometimes fail even if correct
    if (isCorrect && Math.random() < 0.2) {
      setMessage('Attention analysis inconclusive. Please try again.')
      decreaseSanity(5)
      updateConfidence()
      setTimeout(() => resetStage(), 2000)
    } else if (isCorrect) {
      setMessage('Correct! You were paying attention.')
      setTimeout(() => onComplete(), getRandomDelay(500, 1000))
    } else {
      setMessage(`Incorrect. The answer was "${options[correctIndex]}".`)
      decreaseSanity(3)
      updateConfidence()
      setTimeout(() => resetStage(), 2000)
    }
  }

  const resetStage = () => {
    setPhase('ready')
    setSelectedAnswer(null)
    setMessage('Watch the animation carefully')
    setAnimationProgress(0)
    
    // Generate new question
    const questions = [
      { question: "What color was the flashing element?", options: ["Red", "Blue", "Green", "Yellow"], correct: 0 },
      { question: "How many times did the object move?", options: ["3", "5", "7", "9"], correct: 1 },
      { question: "What was the hidden number?", options: ["42", "73", "88", "91"], correct: 2 },
      { question: "Which direction did the shape rotate?", options: ["Clockwise", "Counter-clockwise", "Both", "Neither"], correct: 0 },
      { question: "What appeared in the corner at 2.5 seconds?", options: ["Star", "Circle", "Square", "Triangle"], correct: 3 }
    ]
    
    const q = questions[Math.floor(Math.random() * questions.length)]
    setQuestion(q.question)
    setOptions(q.options)
    setCorrectIndex(q.correct)
  }

  // Cleanup
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        clearInterval(animationRef.current)
      }
    }
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex flex-col items-center justify-center p-8"
    >
      <h2 className="text-2xl font-bold text-white mb-4">
        Attention Test
      </h2>
      
      <p className="text-gray-400 mb-6 text-center max-w-md">
        {message}
      </p>
      
      {/* Animation area */}
      <div className="relative w-64 h-64 bg-gray-800 rounded-xl overflow-hidden mb-6">
        {phase === 'ready' && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-600">
            Press Start to begin
          </div>
        )}
        
        {phase === 'watching' && (
          <>
            {/* Main animation */}
            <motion.div
              className="absolute w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg"
              animate={{
                x: [0, 100, 100, 0, 0],
                y: [0, 0, 100, 100, 0],
                rotate: [0, 90, 180, 270, 360],
                scale: [1, 1.2, 1, 1.2, 1]
              }}
              transition={{ duration: 5, ease: 'linear' }}
            />
            
            {/* Flashing element */}
            <motion.div
              className="absolute w-8 h-8 bg-red-500 rounded-full"
              style={{ top: '20%', left: '20%' }}
              animate={{
                opacity: [0, 1, 0, 1, 0],
                scale: [0.5, 1, 0.5, 1, 0.5]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            
            {/* Hidden element */}
            {hiddenElement && animationProgress > 50 && (
              <motion.div
                className="absolute text-2xl font-bold text-yellow-400"
                style={{
                  left: `${hiddenElement.x}%`,
                  top: `${hiddenElement.y}%`
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 0.5, delay: 2.5 }}
              >
                {hiddenElement.type === 'number' ? '42' : hiddenElement.type === 'symbol' ? '★' : '●'}
              </motion.div>
            )}
            
            {/* Progress bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
              <motion.div
                className="h-full bg-indigo-500"
                animate={{ width: `${animationProgress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
          </>
        )}
        
        {(phase === 'question' || phase === 'answer' || phase === 'result') && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-600">
            Animation complete
          </div>
        )}
      </div>
      
      {/* Question and options */}
      <AnimatePresence mode="wait">
        {phase === 'ready' && (
          <motion.button
            key="start"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 font-semibold"
            onClick={startAnimation}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Start Animation
          </motion.button>
        )}
        
        {phase === 'question' && (
          <motion.div
            key="question"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center"
          >
            <p className="text-white mb-4 text-center">{question}</p>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              {options.map((option, index) => (
                <motion.button
                  key={index}
                  className={`px-6 py-3 rounded-lg transition-all ${
                    selectedAnswer === index
                      ? 'bg-indigo-500 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                  onClick={() => handleAnswerSelect(index)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {option}
                </motion.button>
              ))}
            </div>
            
            <motion.button
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 font-semibold"
              onClick={handleSubmit}
              disabled={selectedAnswer === null}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Submit Answer
            </motion.button>
          </motion.div>
        )}
        
        {phase === 'result' && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center"
          >
            <p className="text-white mb-2">{message}</p>
            <p className="text-sm text-gray-500">Preparing next test...</p>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Attempt counter */}
      {attempts > 0 && (
        <p className="mt-4 text-xs text-gray-500">
          Attempts: {attempts}
        </p>
      )}
      
      {/* Hint */}
      <p className="mt-4 text-xs text-gray-600 italic">
        Tip: Watch carefully. Details matter.
      </p>
    </motion.div>
  )
}

export default AttentionStage
