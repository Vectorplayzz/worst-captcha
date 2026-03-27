import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useCaptchaStore from '../../state/captchaStore'
import { generateSequence, getRandomDelay } from '../../utils/captchaUtils'

// Stage 3: Memory challenge with delayed recall and distractions
const MemoryStage = ({ onComplete }) => {
  const [phase, setPhase] = useState('display') // display, distraction, recall, result
  const [sequence, setSequence] = useState([])
  const [userInput, setUserInput] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [message, setMessage] = useState('Memorize this sequence')
  const [difficulty, setDifficulty] = useState(5)
  const [showDistraction, setShowDistraction] = useState(false)
  
  const { updateConfidence, trackClick, decreaseSanity } = useCaptchaStore()

  // Generate sequence on mount
  useEffect(() => {
    const newSequence = generateSequence(difficulty)
    setSequence(newSequence)
  }, [difficulty])

  // Display phase: show sequence one by one
  useEffect(() => {
    if (phase === 'display' && sequence.length > 0) {
      const timer = setInterval(() => {
        setCurrentIndex(prev => {
          if (prev >= sequence.length - 1) {
            clearInterval(timer)
            // Move to distraction phase
            setTimeout(() => {
              setPhase('distraction')
              setShowDistraction(true)
            }, 500)
            return prev
          }
          return prev + 1
        })
      }, 800)
      return () => clearInterval(timer)
    }
  }, [phase, sequence])

  // Distraction phase
  useEffect(() => {
    if (phase === 'distraction') {
      const timer = setTimeout(() => {
        setShowDistraction(false)
        setPhase('recall')
        setMessage('Now enter the sequence')
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [phase])

  const handleNumberClick = (num) => {
    trackClick()
    
    if (phase !== 'recall') return
    
    const newUserInput = [...userInput, num]
    setUserInput(newUserInput)
    
    // Check if sequence is complete
    if (newUserInput.length === sequence.length) {
      setPhase('result')
      
      // Deceptive validation
      const isCorrect = newUserInput.every((val, idx) => val === sequence[idx])
      
      // Sometimes fail even if correct
      if (isCorrect && Math.random() < 0.15) {
        setMessage('Sequence recorded... but we\'re not convinced.')
        decreaseSanity(5)
        updateConfidence()
        setTimeout(() => {
          // Reset for another attempt
          setPhase('display')
          setUserInput([])
          setCurrentIndex(0)
          setMessage('Let\'s try that again.')
          // Sometimes change difficulty
          if (Math.random() < 0.3) {
            setDifficulty(prev => prev + 1)
          }
        }, 2000)
      } else if (isCorrect) {
        setMessage('Correct! ...or was it?')
        setTimeout(() => onComplete(), getRandomDelay(500, 1000))
      } else {
        setMessage('Incorrect. The sequence was: ' + sequence.join(', '))
        decreaseSanity(3)
        updateConfidence()
        setTimeout(() => {
          // Reset for another attempt
          setPhase('display')
          setUserInput([])
          setCurrentIndex(0)
          setMessage('Memorize this sequence')
          // Increase difficulty
          setDifficulty(prev => Math.min(prev + 1, 8))
        }, 2000)
      }
    }
  }

  const clearInput = () => {
    setUserInput([])
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex flex-col items-center justify-center p-8"
    >
      <h2 className="text-2xl font-bold text-white mb-4">
        Memory Test
      </h2>
      
      <p className="text-gray-400 mb-6 text-center max-w-md">
        {message}
      </p>
      
      {/* Sequence display */}
      <AnimatePresence mode="wait">
        {phase === 'display' && (
          <motion.div
            key="display"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mb-8"
          >
            <div className="flex gap-4">
              {sequence.map((num, idx) => (
                <motion.div
                  key={idx}
                  className={`w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-bold transition-all duration-200 ${
                    idx === currentIndex 
                      ? 'bg-gradient-to-br from-indigo-500 to-purple-500 scale-110' 
                      : idx < currentIndex 
                        ? 'bg-gray-700 text-gray-400' 
                        : 'bg-gray-800 text-gray-600'
                  }`}
                  animate={idx === currentIndex ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ duration: 0.3 }}
                >
                  {idx <= currentIndex ? num : '?'}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
        
        {phase === 'distraction' && showDistraction && (
          <motion.div
            key="distraction"
            initial={{ opacity: 0, rotate: -10 }}
            animate={{ opacity: 1, rotate: 10 }}
            exit={{ opacity: 0, rotate: -10 }}
            className="mb-8 text-4xl"
          >
            🎯
          </motion.div>
        )}
        
        {(phase === 'recall' || phase === 'result') && (
          <motion.div
            key="recall"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mb-8"
          >
            {/* User input display */}
            <div className="flex gap-4 mb-6 min-h-[64px]">
              {sequence.map((_, idx) => (
                <div
                  key={idx}
                  className="w-16 h-16 rounded-xl bg-gray-800 border-2 border-dashed border-gray-600 flex items-center justify-center text-2xl font-bold"
                >
                  {userInput[idx] || ''}
                </div>
              ))}
            </div>
            
            {/* Number pad */}
            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <motion.button
                  key={num}
                  className="w-16 h-16 rounded-xl bg-gray-700 hover:bg-gray-600 text-xl font-bold transition-colors"
                  onClick={() => handleNumberClick(num)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {num}
                </motion.button>
              ))}
            </div>
            
            {/* Clear button */}
            <motion.button
              className="mt-4 px-6 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm transition-colors"
              onClick={clearInput}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Clear
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Progress indicator */}
      <div className="flex gap-2 mt-4">
        {sequence.map((_, idx) => (
          <div
            key={idx}
            className={`w-2 h-2 rounded-full transition-colors ${
              idx < userInput.length ? 'bg-indigo-500' : 'bg-gray-700'
            }`}
          />
        ))}
      </div>
      
      {/* Hint */}
      <p className="mt-6 text-xs text-gray-600 italic">
        Tip: Focus. Distractions are intentional.
      </p>
    </motion.div>
  )
}

export default MemoryStage
