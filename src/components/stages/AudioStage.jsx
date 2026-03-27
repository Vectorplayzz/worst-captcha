import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useCaptchaStore from '../../state/captchaStore'
import useAudio from '../../hooks/useAudio'
import { getRandomDelay } from '../../utils/captchaUtils'

// Stage 5: Audio chaos CAPTCHA with distorted sounds
const AudioStage = ({ onComplete }) => {
  const [phase, setPhase] = useState('ready') // ready, playing, input, result
  const [userAnswer, setUserAnswer] = useState('')
  const [correctAnswer, setCorrectAnswer] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [message, setMessage] = useState('Listen carefully to the audio')
  const [audioLevel, setAudioLevel] = useState(0)
  
  const { updateConfidence, trackClick, decreaseSanity } = useCaptchaStore()
  const { isPlaying, waveformData, playAudio, playChaosAudio, stopAudio } = useAudio()

  // Generate random answer
  useEffect(() => {
    const answers = ['42', '7', 'purple', 'north', 'yes', 'no', 'maybe', 'always', 'never']
    setCorrectAnswer(answers[Math.floor(Math.random() * answers.length)])
  }, [attempts])

  // Animate audio level
  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setAudioLevel(Math.random() * 100)
      }, 100)
      return () => clearInterval(interval)
    } else {
      setAudioLevel(0)
    }
  }, [isPlaying])

  const handlePlayAudio = async () => {
    setPhase('playing')
    setMessage('Listening...')
    
    // Play chaotic audio
    await playChaosAudio(3 + attempts)
    
    setTimeout(() => {
      setPhase('input')
      setMessage('What did you hear?')
    }, 1000)
  }

  const handleSubmit = () => {
    trackClick()
    setAttempts(prev => prev + 1)
    setPhase('result')
    
    // Deceptive validation
    const isCorrect = userAnswer.toLowerCase().trim() === correctAnswer.toLowerCase()
    
    // Sometimes fail even if correct
    if (isCorrect && Math.random() < 0.2) {
      setMessage('Audio analysis inconclusive. Please try again.')
      decreaseSanity(5)
      updateConfidence()
      setTimeout(() => resetStage(), 2000)
    } else if (isCorrect) {
      setMessage('Correct! ...we think.')
      setTimeout(() => onComplete(), getRandomDelay(500, 1000))
    } else {
      setMessage(`Incorrect. The answer was "${correctAnswer}". Or was it?`)
      decreaseSanity(3)
      updateConfidence()
      setTimeout(() => resetStage(), 2000)
    }
  }

  const resetStage = () => {
    setPhase('ready')
    setUserAnswer('')
    setMessage('Listen carefully to the audio')
    // Change answer for next attempt
    const answers = ['42', '7', 'purple', 'north', 'yes', 'no', 'maybe', 'always', 'never']
    setCorrectAnswer(answers[Math.floor(Math.random() * answers.length)])
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex flex-col items-center justify-center p-8"
    >
      <h2 className="text-2xl font-bold text-white mb-4">
        Audio Verification
      </h2>
      
      <p className="text-gray-400 mb-6 text-center max-w-md">
        {message}
      </p>
      
      {/* Audio visualizer */}
      <div className="waveform mb-8">
        {waveformData.map((value, index) => (
          <motion.div
            key={index}
            className="waveform-bar"
            animate={{ height: `${Math.max(4, value * 60)}px` }}
            transition={{ duration: 0.1 }}
          />
        ))}
      </div>
      
      {/* Audio level indicator */}
      <div className="w-64 h-2 bg-gray-800 rounded-full overflow-hidden mb-6">
        <motion.div
          className="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500"
          animate={{ width: `${audioLevel}%` }}
          transition={{ duration: 0.1 }}
        />
      </div>
      
      {/* Play button */}
      <AnimatePresence mode="wait">
        {phase === 'ready' && (
          <motion.button
            key="play"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center mb-6"
            onClick={handlePlayAudio}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <svg className="w-12 h-12 text-white ml-1" fill="currentColor" viewBox="0 0 20 20">
              <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
            </svg>
          </motion.button>
        )}
        
        {phase === 'playing' && (
          <motion.button
            key="stop"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center mb-6"
            onClick={stopAudio}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </motion.button>
        )}
        
        {(phase === 'input' || phase === 'result') && (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center"
          >
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Enter what you heard"
              className="w-64 px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 mb-4"
              autoFocus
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
        Tip: The audio may contain multiple layers.
      </p>
    </motion.div>
  )
}

export default AudioStage
