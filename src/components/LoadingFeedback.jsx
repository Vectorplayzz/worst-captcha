import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useCaptchaStore from '../state/captchaStore'
import { getAnalysisMessage } from '../utils/captchaUtils'

// Fake loading/feedback component with deceptive messages
const LoadingFeedback = ({ isLoading, message }) => {
  const { humanConfidence, sanityLevel } = useCaptchaStore()
  const [currentMessage, setCurrentMessage] = useState(message || getAnalysisMessage())
  const [showConfidence, setShowConfidence] = useState(false)

  // Rotate messages
  useEffect(() => {
    if (!isLoading) return
    
    const interval = setInterval(() => {
      setCurrentMessage(getAnalysisMessage())
    }, 2000)
    
    return () => clearInterval(interval)
  }, [isLoading])

  // Show confidence after delay
  useEffect(() => {
    if (isLoading) {
      const timer = setTimeout(() => {
        setShowConfidence(true)
      }, 1500)
      return () => clearTimeout(timer)
    } else {
      setShowConfidence(false)
    }
  }, [isLoading])

  if (!isLoading) return null

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
        >
          <div className="glass rounded-2xl p-8 max-w-md w-full mx-4">
            {/* Loading spinner */}
            <div className="flex justify-center mb-6">
              <motion.div
                className="w-16 h-16 rounded-full border-4 border-indigo-500/30 border-t-indigo-500"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              />
            </div>
            
            {/* Message */}
            <motion.p
              key={currentMessage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center text-white mb-4"
            >
              {currentMessage}
            </motion.p>
            
            {/* Skeleton loading bars */}
            <div className="space-y-3 mb-6">
              <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                  animate={{ width: ['0%', '100%', '0%'] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>
              <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                  animate={{ width: ['100%', '0%', '100%'] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>
            </div>
            
            {/* Confidence indicator */}
            <AnimatePresence>
              {showConfidence && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-center"
                >
                  <p className="text-sm text-gray-400 mb-2">Human Confidence</p>
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full ${
                          humanConfidence > 70 ? 'bg-green-500' :
                          humanConfidence > 40 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        animate={{ width: `${humanConfidence}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <span className={`text-sm font-medium ${
                      humanConfidence > 70 ? 'text-green-400' :
                      humanConfidence > 40 ? 'text-yellow-400' : 'text-red-400'
                    }`}>
                      {Math.round(humanConfidence)}%
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Sanity meter */}
            <div className="mt-6 pt-4 border-t border-gray-700">
              <div className="flex justify-between items-center text-xs text-gray-500">
                <span>Sanity Level</span>
                <span className={
                  sanityLevel > 70 ? 'text-green-400' :
                  sanityLevel > 40 ? 'text-yellow-400' : 'text-red-400'
                }>
                  {sanityLevel}%
                </span>
              </div>
              <div className="mt-2 h-1 bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  className={`h-full ${
                    sanityLevel > 70 ? 'bg-green-500' :
                    sanityLevel > 40 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  animate={{ width: `${sanityLevel}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default LoadingFeedback
