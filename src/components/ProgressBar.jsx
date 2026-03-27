import { motion } from 'framer-motion'
import useCaptchaStore from '../state/captchaStore'

// Deceptive progress bar that occasionally regresses or glitches
const ProgressBar = () => {
  const { progress, currentStage, totalStages, humanConfidence } = useCaptchaStore()
  
  // Calculate display progress (with potential deception)
  const displayProgress = Math.min(progress, 100)
  
  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      {/* Stage indicator */}
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm text-gray-400">
          Stage {currentStage} of {totalStages}
        </span>
        <span className="text-sm text-indigo-400">
          {Math.round(displayProgress)}% Complete
        </span>
      </div>
      
      {/* Progress bar container */}
      <div className="relative h-3 bg-gray-800 rounded-full overflow-hidden progress-glitch">
        {/* Main progress bar */}
        <motion.div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
          initial={{ width: 0 }}
          animate={{ width: `${displayProgress}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
        
        {/* Glitch overlay (occasional) */}
        <motion.div
          className="absolute inset-0 bg-white opacity-0"
          animate={{
            opacity: [0, 0, 0.3, 0, 0],
            x: [0, -5, 5, -5, 0]
          }}
          transition={{
            duration: 0.2,
            repeat: Infinity,
            repeatDelay: Math.random() * 5 + 3
          }}
        />
        
        {/* Shimmer effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
      </div>
      
      {/* Human confidence indicator (fake) */}
      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-gray-500">Human Confidence</span>
        <div className="flex items-center gap-2">
          <div className="w-24 h-2 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              className={`h-full ${
                humanConfidence > 70 ? 'bg-green-500' :
                humanConfidence > 40 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              animate={{ width: `${humanConfidence}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <span className={`text-xs ${
            humanConfidence > 70 ? 'text-green-400' :
            humanConfidence > 40 ? 'text-yellow-400' : 'text-red-400'
          }`}>
            {Math.round(humanConfidence)}%
          </span>
        </div>
      </div>
    </div>
  )
}

export default ProgressBar
