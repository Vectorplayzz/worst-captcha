import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useCaptchaStore from '../../state/captchaStore'
import { getRandomDelay, shouldTriggerFrustration } from '../../utils/captchaUtils'

// Stage 1: Click and hold with deceptive timing requirements
const ClickHoldStage = ({ onComplete }) => {
  const [isHolding, setIsHolding] = useState(false)
  const [holdTime, setHoldTime] = useState(0)
  const [requiredTime, setRequiredTime] = useState(3000) // 3 seconds base
  const [message, setMessage] = useState('Press and hold to verify')
  const [attempts, setAttempts] = useState(0)
  const [showGlitch, setShowGlitch] = useState(false)
  
  const { updateConfidence, trackClick, decreaseSanity } = useCaptchaStore()
  const holdIntervalRef = useRef(null)
  const startTimeRef = useRef(null)

  // Randomly change required time (frustration mechanic)
  useEffect(() => {
    if (attempts > 0) {
      // After first attempt, make it harder
      const newRequired = 3000 + Math.random() * 4000
      setRequiredTime(newRequired)
    }
  }, [attempts])

  const startHold = () => {
    setIsHolding(true)
    startTimeRef.current = Date.now()
    setMessage('Holding... keep going...')
    
    holdIntervalRef.current = setInterval(() => {
      setHoldTime(Date.now() - startTimeRef.current)
    }, 10)
  }

  const endHold = () => {
    setIsHolding(false)
    clearInterval(holdIntervalRef.current)
    
    const finalHoldTime = Date.now() - startTimeRef.current
    setHoldTime(finalHoldTime)
    
    trackClick()
    
    // Deceptive validation
    if (finalHoldTime < requiredTime * 0.5) {
      setMessage('Too short! Try again.')
      setAttempts(prev => prev + 1)
      decreaseSanity(2)
      updateConfidence()
    } else if (finalHoldTime < requiredTime) {
      // Almost there but not quite (frustrating!)
      setMessage('So close! Just a bit longer...')
      setAttempts(prev => prev + 1)
      setShowGlitch(true)
      setTimeout(() => setShowGlitch(false), 300)
      decreaseSanity(3)
    } else if (finalHoldTime > requiredTime * 1.5) {
      // Too long (also fails!)
      setMessage('A bit too eager, weren\'t you? Try again.')
      setAttempts(prev => prev + 1)
      decreaseSanity(2)
    } else {
      // Success!
      setMessage('Verification successful!')
      setTimeout(() => onComplete(), getRandomDelay(500, 1000))
    }
    
    setHoldTime(0)
  }

  // Prevent context menu on long press
  const handleContextMenu = (e) => e.preventDefault()

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex flex-col items-center justify-center p-8"
    >
      <h2 className="text-2xl font-bold text-white mb-4">
        Human Verification
      </h2>
      
      <p className="text-gray-400 mb-8 text-center max-w-md">
        {message}
      </p>
      
      {/* Hold button */}
      <motion.button
        className={`relative w-48 h-48 rounded-full font-semibold text-lg transition-all duration-200 select-none ${
          isHolding 
            ? 'bg-gradient-to-br from-indigo-600 to-purple-600 scale-95' 
            : 'bg-gradient-to-br from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600'
        } ${showGlitch ? 'animate-glitch' : ''}`}
        onMouseDown={startHold}
        onMouseUp={endHold}
        onMouseLeave={() => isHolding && endHold()}
        onTouchStart={startHold}
        onTouchEnd={endHold}
        onContextMenu={handleContextMenu}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {/* Progress ring */}
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle
            cx="96"
            cy="96"
            r="88"
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="8"
          />
          <motion.circle
            cx="96"
            cy="96"
            r="88"
            fill="none"
            stroke="white"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={553}
            strokeDashoffset={553 - (553 * Math.min(holdTime / requiredTime, 1))}
          />
        </svg>
        
        <span className="relative z-10">
          {isHolding ? 'Holding...' : 'Hold Me'}
        </span>
      </motion.button>
      
      {/* Attempt counter */}
      <AnimatePresence>
        {attempts > 0 && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 text-sm text-gray-500"
          >
            Attempts: {attempts}
          </motion.p>
        )}
      </AnimatePresence>
      
      {/* Hint (unhelpful) */}
      <p className="mt-8 text-xs text-gray-600 italic">
        Tip: Timing is everything.
      </p>
    </motion.div>
  )
}

export default ClickHoldStage
