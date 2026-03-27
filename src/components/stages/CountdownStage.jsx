import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useCaptchaStore from '../../state/captchaStore'
import { getRandomDelay } from '../../utils/captchaUtils'

// Stage 8: Time-based paradox with unpredictable countdown
const CountdownStage = ({ onComplete }) => {
  const [phase, setPhase] = useState('ready') // ready, counting, result
  const [timeLeft, setTimeLeft] = useState(10)
  const [targetTime, setTargetTime] = useState(null)
  const [attempts, setAttempts] = useState(0)
  const [message, setMessage] = useState('Click at exactly the right moment')
  const [showResult, setShowResult] = useState(false)
  const [lastAttempt, setLastAttempt] = useState(null)
  
  const { updateConfidence, trackClick, decreaseSanity } = useCaptchaStore()
  const timerRef = useRef(null)
  const startTimeRef = useRef(null)

  // Set random target time
  useEffect(() => {
    // Target is somewhere between 3 and 7 seconds
    const target = 3 + Math.random() * 4
    setTargetTime(target)
  }, [attempts])

  // Start countdown
  const startCountdown = () => {
    setPhase('counting')
    setTimeLeft(10)
    startTimeRef.current = Date.now()
    
    timerRef.current = setInterval(() => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000
      const remaining = 10 - elapsed
      
      // Deceptive: timer sometimes speeds up or slows down
      let displayTime = remaining
      if (Math.random() < 0.1) {
        displayTime += (Math.random() - 0.5) * 0.5
      }
      
      setTimeLeft(Math.max(0, displayTime))
      
      if (remaining <= 0) {
        clearInterval(timerRef.current)
        handleTimeout()
      }
    }, 50)
  }

  // Handle click during countdown
  const handleClick = () => {
    if (phase !== 'counting') return
    
    trackClick()
    clearInterval(timerRef.current)
    
    const elapsed = (Date.now() - startTimeRef.current) / 1000
    setLastAttempt(elapsed)
    setAttempts(prev => prev + 1)
    setPhase('result')
    setShowResult(true)
    
    // Deceptive validation
    const tolerance = 0.3 + Math.random() * 0.2 // Random tolerance
    const isCorrect = Math.abs(elapsed - targetTime) < tolerance
    
    // Sometimes fail even if correct
    if (isCorrect && Math.random() < 0.2) {
      setMessage('Timing analysis inconclusive. Please try again.')
      decreaseSanity(5)
      updateConfidence()
      setTimeout(() => resetStage(), 2000)
    } else if (isCorrect) {
      setMessage('Perfect timing! ...or was it?')
      setTimeout(() => onComplete(), getRandomDelay(500, 1000))
    } else {
      const diff = Math.abs(elapsed - targetTime)
      if (diff < 1) {
        setMessage(`So close! You were ${diff.toFixed(2)}s off.`)
      } else {
        setMessage(`Not quite. You clicked at ${elapsed.toFixed(2)}s.`)
      }
      decreaseSanity(3)
      updateConfidence()
      setTimeout(() => resetStage(), 2000)
    }
  }

  // Handle timeout
  const handleTimeout = () => {
    setAttempts(prev => prev + 1)
    setPhase('result')
    setShowResult(true)
    setMessage('Time ran out! Try again.')
    decreaseSanity(3)
    updateConfidence()
    setTimeout(() => resetStage(), 2000)
  }

  const resetStage = () => {
    setPhase('ready')
    setTimeLeft(10)
    setShowResult(false)
    setMessage('Click at exactly the right moment')
    
    // Set new target time
    const target = 3 + Math.random() * 4
    setTargetTime(target)
  }

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  // Calculate progress
  const progress = ((10 - timeLeft) / 10) * 100

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex flex-col items-center justify-center p-8"
    >
      <h2 className="text-2xl font-bold text-white mb-4">
        Timing Challenge
      </h2>
      
      <p className="text-gray-400 mb-6 text-center max-w-md">
        {message}
      </p>
      
      {/* Timer display */}
      <div className="relative mb-8">
        <motion.div
          className="text-8xl font-bold text-white"
          animate={phase === 'counting' ? { scale: [1, 1.02, 1] } : {}}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          {timeLeft.toFixed(2)}
        </motion.div>
        
        {/* Progress ring */}
        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
          <circle
            cx="80"
            cy="80"
            r="76"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="4"
          />
          <motion.circle
            cx="80"
            cy="80"
            r="76"
            fill="none"
            stroke="url(#gradient)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={478}
            strokeDashoffset={478 - (478 * progress / 100)}
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      
      {/* Target hint (unhelpful) */}
      {phase === 'ready' && (
        <p className="text-sm text-gray-500 mb-6">
          Target: Somewhere between 3 and 7 seconds
        </p>
      )}
      
      {/* Action button */}
      <AnimatePresence mode="wait">
        {phase === 'ready' && (
          <motion.button
            key="start"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 font-semibold"
            onClick={startCountdown}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Start Timer
          </motion.button>
        )}
        
        {phase === 'counting' && (
          <motion.button
            key="click"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-32 h-32 rounded-full bg-gradient-to-br from-red-500 to-pink-500 font-bold text-xl"
            onClick={handleClick}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            CLICK!
          </motion.button>
        )}
        
        {phase === 'result' && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center"
          >
            {lastAttempt && (
              <p className="text-2xl font-bold text-white mb-2">
                {lastAttempt.toFixed(2)}s
              </p>
            )}
            <p className="text-gray-400">{message}</p>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Attempt counter */}
      {attempts > 0 && (
        <p className="mt-6 text-xs text-gray-500">
          Attempts: {attempts}
        </p>
      )}
      
      {/* Hint */}
      <p className="mt-4 text-xs text-gray-600 italic">
        Tip: Timing is subjective. So is verification.
      </p>
    </motion.div>
  )
}

export default CountdownStage
