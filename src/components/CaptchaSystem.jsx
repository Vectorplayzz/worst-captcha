import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useCaptchaStore from '../state/captchaStore'
import ProgressBar from './ProgressBar'
import LoadingFeedback from './LoadingFeedback'

// Stage components
import ClickHoldStage from './stages/ClickHoldStage'
import RapidClickStage from './stages/RapidClickStage'
import MemoryStage from './stages/MemoryStage'
import ImageSelectionStage from './stages/ImageSelectionStage'
import AudioStage from './stages/AudioStage'
import CanvasStage from './stages/CanvasStage'
import AttentionStage from './stages/AttentionStage'
import CountdownStage from './stages/CountdownStage'
import FileChallengeStage from './stages/FileChallengeStage'
import NearCompletionStage from './stages/NearCompletionStage'
import CompletionStage from './stages/CompletionStage'

// Main CAPTCHA system orchestrator
const CaptchaSystem = () => {
  const {
    currentStage,
    totalStages,
    progress,
    isDarkMode,
    isLoading,
    timeSpent,
    secretFound,
    setProgress,
    advanceStage,
    setLoading,
    updateTimeSpent,
    decreaseSanity,
    setSecretFound,
    toggleDarkMode
  } = useCaptchaStore()

  const [showStageTransition, setShowStageTransition] = useState(false)

  // Timer for tracking time spent
  useEffect(() => {
    const interval = setInterval(() => {
      updateTimeSpent(timeSpent + 1)
      decreaseSanity(0.1) // Slow sanity drain
    }, 1000)
    return () => clearInterval(interval)
  }, [timeSpent, updateTimeSpent, decreaseSanity])

  // Handle stage completion
  const handleStageComplete = useCallback(() => {
    setLoading(true)
    
    // Simulate processing
    setTimeout(() => {
      setLoading(false)
      
      if (currentStage >= totalStages) {
        // Final stage - show completion
        setProgress(100)
      } else {
        // Advance to next stage
        advanceStage()
        setProgress((currentStage / totalStages) * 100)
        setShowStageTransition(true)
        setTimeout(() => setShowStageTransition(false), 500)
      }
    }, 1000 + Math.random() * 1000) // Random delay for frustration
  }, [currentStage, totalStages, advanceStage, setProgress, setLoading])

  // Secret click handler (for true completion)
  const handleSecretClick = (e) => {
    // Check for triple-click in corner
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    
    // Secret area in top-right corner
    if (x > 90 && y < 10) {
      setSecretFound()
    }
  }

  // Render current stage
  const renderStage = () => {
    // If completed all stages
    if (currentStage > totalStages || (currentStage === totalStages && progress >= 100)) {
      return <CompletionStage />
    }

    // Stage mapping with randomization
    const stages = [
      { component: ClickHoldStage, name: 'Click & Hold' },
      { component: RapidClickStage, name: 'Rapid Click' },
      { component: MemoryStage, name: 'Memory Test' },
      { component: ImageSelectionStage, name: 'Image Selection' },
      { component: AudioStage, name: 'Audio Chaos' },
      { component: CanvasStage, name: 'Drawing' },
      { component: AttentionStage, name: 'Attention' },
      { component: CountdownStage, name: 'Timing' },
      { component: FileChallengeStage, name: 'File Challenge' },
      { component: NearCompletionStage, name: 'Final Check' }
    ]

    // Get stage component (with fallback)
    const stageIndex = (currentStage - 1) % stages.length
    const StageComponent = stages[stageIndex].component

    return <StageComponent onComplete={handleStageComplete} />
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDarkMode ? 'bg-gray-950' : 'bg-gray-100'
      }`}
      onClick={handleSecretClick}
    >
      {/* Background gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-indigo-950/50 via-purple-950/50 to-pink-950/50 pointer-events-none" />
      
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl"
          animate={{
            x: [0, 50, 0],
            y: [0, 30, 0]
          }}
          transition={{ duration: 10, repeat: Infinity }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"
          animate={{
            x: [0, -30, 0],
            y: [0, -50, 0]
          }}
          transition={{ duration: 12, repeat: Infinity }}
        />
      </div>

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="p-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <motion.div
              className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            >
              <span className="text-white font-bold text-sm">C</span>
            </motion.div>
            <span className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              CAPTCHA Pro
            </span>
          </div>
          
          {/* Dark mode toggle */}
          <motion.button
            className={`p-2 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-gray-200'}`}
            onClick={toggleDarkMode}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isDarkMode ? '🌙' : '☀️'}
          </motion.button>
        </header>

        {/* Progress bar (hidden on completion) */}
        {currentStage <= totalStages && (
          <div className="px-4">
            <ProgressBar />
          </div>
        )}

        {/* Stage container */}
        <main className="flex-1 flex items-center justify-center p-4">
          <motion.div
            className={`w-full max-w-2xl rounded-3xl p-6 ${
              isDarkMode ? 'glass-dark' : 'glass'
            }`}
            layout
          >
            <AnimatePresence mode="wait">
              {showStageTransition ? (
                <motion.div
                  key="transition"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center justify-center py-20"
                >
                  <motion.div
                    className="text-2xl font-bold text-indigo-400"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    Loading next challenge...
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div
                  key={`stage-${currentStage}`}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                >
                  {renderStage()}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </main>

        {/* Footer */}
        <footer className="p-4 text-center">
          <p className={`text-xs ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`}>
            Secured by CAPTCHA Pro™ • Enterprise Grade Verification
          </p>
          {secretFound && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs text-yellow-400 mt-2"
            >
              🏆 Secret discovered! You have the patience of a saint.
            </motion.p>
          )}
        </footer>
      </div>

      {/* Loading overlay */}
      <LoadingFeedback isLoading={isLoading} />
    </div>
  )
}

export default CaptchaSystem
