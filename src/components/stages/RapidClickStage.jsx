import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useCaptchaStore from '../../state/captchaStore'
import { getRandomDelay } from '../../utils/captchaUtils'

// Stage 2: Rapid clicking with dynamic counter that sometimes resets
const RapidClickStage = ({ onComplete }) => {
  const [clicks, setClicks] = useState(0)
  const [target, setTarget] = useState(50)
  const [message, setMessage] = useState('Click rapidly to verify')
  const [isAnimating, setIsAnimating] = useState(false)
  const [showReset, setShowReset] = useState(false)
  const [multiplier, setMultiplier] = useState(1)
  
  const { updateConfidence, trackClick, decreaseSanity } = useCaptchaStore()
  const lastClickTime = useRef(Date.now())
  const clickTimeoutRef = useRef(null)

  // Randomly change target (frustration mechanic)
  useEffect(() => {
    if (clicks > 10 && clicks < target * 0.8) {
      // Occasionally increase target
      if (Math.random() < 0.1) {
        const newTarget = target + Math.floor(Math.random() * 10) + 5
        setTarget(newTarget)
        setMessage(`Target adjusted to ${newTarget}. Keep going!`)
      }
    }
  }, [clicks, target])

  // Random multiplier changes
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() < 0.15) {
        const newMultiplier = Math.random() < 0.5 ? 2 : 0.5
        setMultiplier(newMultiplier)
        setMessage(
          newMultiplier === 2 
            ? 'Double points activated! Quick!' 
            : 'Points halved. Try harder.'
        )
        setTimeout(() => setMultiplier(1), 2000)
      }
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const handleClick = () => {
    const now = Date.now()
    const timeSinceLastClick = now - lastClickTime.current
    lastClickTime.current = now
    
    trackClick()
    
    // Deceptive: clicks too fast are "suspicious"
    if (timeSinceLastClick < 50) {
      setMessage('Too fast! That looks suspicious.')
      return
    }
    
    // Deceptive: clicks too slow don't count
    if (timeSinceLastClick > 1000) {
      setMessage('Too slow! Keep a steady pace.')
      return
    }
    
    // Random chance to reset clicks (frustration!)
    if (Math.random() < 0.03 && clicks > 10) {
      setShowReset(true)
      setClicks(0)
      setMessage('Counter reset! System glitch.')
      decreaseSanity(5)
      updateConfidence()
      setTimeout(() => setShowReset(false), 500)
      return
    }
    
    // Add clicks with multiplier
    const newClicks = clicks + multiplier
    setClicks(newClicks)
    setIsAnimating(true)
    setTimeout(() => setIsAnimating(false), 100)
    
    // Check completion
    if (newClicks >= target) {
      // Sometimes require more
      if (Math.random() < 0.2) {
        const extraTarget = target + 20
        setTarget(extraTarget)
        setMessage(`Almost! Actually, we need ${extraTarget} clicks.`)
        decreaseSanity(3)
      } else {
        setMessage('Verification successful!')
        setTimeout(() => onComplete(), getRandomDelay(500, 1000))
      }
    }
  }

  // Calculate progress percentage
  const progress = Math.min((clicks / target) * 100, 100)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex flex-col items-center justify-center p-8"
    >
      <h2 className="text-2xl font-bold text-white mb-4">
        Click Verification
      </h2>
      
      <p className="text-gray-400 mb-6 text-center max-w-md">
        {message}
      </p>
      
      {/* Click counter */}
      <div className="text-6xl font-bold text-white mb-2">
        <motion.span
          key={clicks}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          className={multiplier === 2 ? 'text-green-400' : multiplier === 0.5 ? 'text-red-400' : ''}
        >
          {clicks}
        </motion.span>
        <span className="text-2xl text-gray-500"> / {target}</span>
      </div>
      
      {/* Progress bar */}
      <div className="w-64 h-3 bg-gray-800 rounded-full overflow-hidden mb-8">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.1 }}
        />
      </div>
      
      {/* Click button */}
      <motion.button
        className={`relative w-40 h-40 rounded-2xl font-bold text-xl transition-all duration-100 ${
          isAnimating 
            ? 'bg-gradient-to-br from-indigo-600 to-purple-600 scale-95' 
            : 'bg-gradient-to-br from-indigo-500 to-purple-500'
        } ${showReset ? 'animate-shake' : ''}`}
        onClick={handleClick}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        CLICK
      </motion.button>
      
      {/* Multiplier indicator */}
      <AnimatePresence>
        {multiplier !== 1 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`mt-4 text-lg font-bold ${
              multiplier === 2 ? 'text-green-400' : 'text-red-400'
            }`}
          >
            {multiplier === 2 ? '×2 POINTS!' : '×0.5 POINTS'}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Reset notification */}
      <AnimatePresence>
        {showReset && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg"
          >
            <span className="text-2xl font-bold text-red-500 animate-pulse">
              COUNTER RESET!
            </span>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Stats */}
      <div className="mt-6 text-sm text-gray-500">
        Click rate: {clicks > 0 ? Math.round(clicks / ((Date.now() - lastClickTime.current) / 1000)) : 0} clicks/sec
      </div>
    </motion.div>
  )
}

export default RapidClickStage
