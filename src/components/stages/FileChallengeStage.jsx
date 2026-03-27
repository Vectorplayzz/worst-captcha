import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useCaptchaStore from '../../state/captchaStore'
import { generateFileChallenge, getRandomDelay } from '../../utils/captchaUtils'

// Stage 9: File-based challenge with hidden information
const FileChallengeStage = ({ onComplete }) => {
  const [challenge, setChallenge] = useState(null)
  const [userAnswer, setUserAnswer] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [message, setMessage] = useState('Download the file and find the answer')
  const [showResult, setShowResult] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  
  const { updateConfidence, trackClick, decreaseSanity } = useCaptchaStore()

  // Generate challenge on mount
  useEffect(() => {
    const newChallenge = generateFileChallenge()
    setChallenge(newChallenge)
  }, [attempts])

  const handleDownload = () => {
    trackClick()
    setIsDownloading(true)
    
    // Simulate download delay
    setTimeout(() => {
      // Create and download file
      const blob = new Blob([challenge.content], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = challenge.filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      setIsDownloading(false)
      setMessage('File downloaded. Read carefully and enter the answer.')
    }, 1000)
  }

  const handleSubmit = () => {
    trackClick()
    setAttempts(prev => prev + 1)
    setShowResult(true)
    
    // Deceptive validation
    const isCorrect = userAnswer.toLowerCase().trim() === challenge.answer.toLowerCase()
    
    // Sometimes fail even if correct
    if (isCorrect && Math.random() < 0.2) {
      setMessage('Answer recorded... but we have doubts.')
      decreaseSanity(5)
      updateConfidence()
      setTimeout(() => resetStage(), 2000)
    } else if (isCorrect) {
      setMessage('Correct! You found the hidden answer.')
      setTimeout(() => onComplete(), getRandomDelay(500, 1000))
    } else {
      setMessage('Incorrect. Read the file more carefully.')
      decreaseSanity(3)
      updateConfidence()
      setTimeout(() => resetStage(), 2000)
    }
  }

  const resetStage = () => {
    setChallenge(generateFileChallenge())
    setUserAnswer('')
    setShowResult(false)
    setMessage('Download the file and find the answer')
  }

  if (!challenge) return null

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex flex-col items-center justify-center p-8"
    >
      <h2 className="text-2xl font-bold text-white mb-4">
        File Verification
      </h2>
      
      <p className="text-gray-400 mb-6 text-center max-w-md">
        {message}
      </p>
      
      {/* File preview */}
      <div className="w-64 bg-gray-800 rounded-xl p-4 mb-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-indigo-500/20 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <p className="text-white font-medium text-sm">{challenge.filename}</p>
            <p className="text-gray-500 text-xs">Text file</p>
          </div>
        </div>
        
        {/* Truncated preview */}
        <div className="text-xs text-gray-500 bg-gray-900 rounded-lg p-3 font-mono">
          {challenge.content.substring(0, 50)}...
        </div>
      </div>
      
      {/* Download button */}
      <AnimatePresence mode="wait">
        {!showResult && (
          <motion.button
            key="download"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`px-6 py-3 rounded-xl font-semibold mb-6 flex items-center gap-2 ${
              isDownloading 
                ? 'bg-gray-700 cursor-not-allowed' 
                : 'bg-gradient-to-r from-indigo-500 to-purple-500'
            }`}
            onClick={handleDownload}
            disabled={isDownloading}
            whileHover={!isDownloading ? { scale: 1.05 } : {}}
            whileTap={!isDownloading ? { scale: 0.95 } : {}}
          >
            {isDownloading ? (
              <>
                <motion.div
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
                Downloading...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download File
              </>
            )}
          </motion.button>
        )}
      </AnimatePresence>
      
      {/* Answer input */}
      <div className="flex flex-col items-center">
        <input
          type="text"
          value={userAnswer}
          onChange={(e) => setUserAnswer(e.target.value)}
          placeholder="Enter your answer"
          className="w-64 px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 mb-4"
          onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
        />
        
        <motion.button
          className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 font-semibold"
          onClick={handleSubmit}
          disabled={!userAnswer.trim()}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Submit Answer
        </motion.button>
      </div>
      
      {/* Attempt counter */}
      {attempts > 0 && (
        <p className="mt-6 text-xs text-gray-500">
          Attempts: {attempts}
        </p>
      )}
      
      {/* Hint */}
      <p className="mt-4 text-xs text-gray-600 italic">
        Tip: Read every word carefully. Details matter.
      </p>
    </motion.div>
  )
}

export default FileChallengeStage
