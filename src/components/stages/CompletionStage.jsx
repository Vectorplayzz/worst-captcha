import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import useCaptchaStore from '../../state/captchaStore'
import { getSuccessMessage } from '../../utils/captchaUtils'

// Final completion stage with sarcastic success message
const CompletionStage = () => {
  const { timeSpent, retries, sanityLevel, analytics, secretFound } = useCaptchaStore()
  const [showDetails, setShowDetails] = useState(false)
  const [message] = useState(getSuccessMessage())

  // Show details after animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowDetails(true)
    }, 2000)
    return () => clearTimeout(timer)
  }, [])

  // Format time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}m ${secs}s`
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center p-8"
    >
      {/* Success animation */}
      <motion.div
        className="relative mb-8"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 10 }}
      >
        <motion.div
          className="w-32 h-32 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center"
          animate={{
            boxShadow: [
              '0 0 0 0 rgba(34, 197, 94, 0.4)',
              '0 0 0 20px rgba(34, 197, 94, 0)',
              '0 0 0 0 rgba(34, 197, 94, 0.4)'
            ]
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <motion.svg
            className="w-16 h-16 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </motion.svg>
        </motion.div>
        
        {/* Confetti effect */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full"
            style={{
              background: ['#6366f1', '#a855f7', '#ec4899', '#22c55e'][i % 4],
              left: '50%',
              top: '50%'
            }}
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{
              x: (Math.random() - 0.5) * 200,
              y: (Math.random() - 0.5) * 200,
              opacity: 0
            }}
            transition={{ duration: 1, delay: 0.5 + i * 0.05 }}
          />
        ))}
      </motion.div>
      
      {/* Success message */}
      <motion.h1
        className="text-3xl font-bold text-white mb-4 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        Verification Complete
      </motion.h1>
      
      <motion.p
        className="text-gray-400 text-center max-w-md mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        {message}
      </motion.p>
      
      {/* Stats card */}
      <motion.div
        className="glass rounded-2xl p-6 w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
      >
        <h3 className="text-lg font-semibold text-white mb-4">
          Session Statistics
        </h3>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-400">Time Spent</span>
            <span className="text-white font-medium">{formatTime(timeSpent)}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-400">Total Retries</span>
            <span className="text-white font-medium">{retries}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-400">Final Sanity Level</span>
            <span className={`font-medium ${
              sanityLevel > 70 ? 'text-green-400' :
              sanityLevel > 40 ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {sanityLevel}%
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-400">Clicks Made</span>
            <span className="text-white font-medium">{analytics.clickCount}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-400">Wrong Answers</span>
            <span className="text-white font-medium">{analytics.wrongAnswers}</span>
          </div>
          
          {secretFound && (
            <div className="flex justify-between items-center pt-3 border-t border-gray-700">
              <span className="text-yellow-400">🏆 Secret Found</span>
              <span className="text-yellow-400 font-medium">Master of Patience</span>
            </div>
          )}
        </div>
      </motion.div>
      
      {/* Badge */}
      <motion.div
        className="mt-6 px-6 py-3 rounded-full bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.1 }}
      >
        <span className="text-indigo-400 font-medium">
          🎖️ Verified Human (Probably)
        </span>
      </motion.div>
      
      {/* Footer message */}
      <motion.p
        className="mt-8 text-xs text-gray-600 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.3 }}
      >
        Thank you for your patience. Your verification has been recorded.
        <br />
        Please don't tell anyone how frustrating this was.
      </motion.p>
    </motion.div>
  )
}

export default CompletionStage
