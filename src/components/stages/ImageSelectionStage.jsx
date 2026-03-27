import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useCaptchaStore from '../../state/captchaStore'
import { generateImageGrid, getVaguePrompt, shuffleArray, getRandomDelay } from '../../utils/captchaUtils'

// Stage 4: Image selection with vague prompts and reshuffling
const ImageSelectionStage = ({ onComplete }) => {
  const [images, setImages] = useState([])
  const [selected, setSelected] = useState([])
  const [prompt, setPrompt] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [message, setMessage] = useState('')
  const [isShuffling, setIsShuffling] = useState(false)
  const [showResult, setShowResult] = useState(false)
  
  const { updateConfidence, trackClick, trackWrongAnswer, decreaseSanity } = useCaptchaStore()

  // Initialize images and prompt
  useEffect(() => {
    const newImages = generateImageGrid(9)
    setImages(newImages)
    setPrompt(getVaguePrompt())
  }, [])

  // Periodically reshuffle images (frustration mechanic)
  useEffect(() => {
    if (attempts === 0) return
    
    const interval = setInterval(() => {
      if (Math.random() < 0.2 && !showResult) {
        reshuffleImages()
      }
    }, 5000)
    
    return () => clearInterval(interval)
  }, [attempts, showResult])

  const reshuffleImages = () => {
    setIsShuffling(true)
    setTimeout(() => {
      setImages(prev => shuffleArray(prev))
      setSelected([])
      setIsShuffling(false)
      setMessage('Images refreshed for your convenience.')
    }, 500)
  }

  const handleImageClick = (imageId) => {
    trackClick()
    
    if (showResult) return
    
    setSelected(prev => {
      if (prev.includes(imageId)) {
        return prev.filter(id => id !== imageId)
      } else {
        return [...prev, imageId]
      }
    })
  }

  const handleSubmit = () => {
    if (selected.length === 0) {
      setMessage('Please select at least one image.')
      return
    }
    
    setAttempts(prev => prev + 1)
    setShowResult(true)
    
    // Count "correct" selections
    const correctSelections = images.filter(img => img.isCorrect && selected.includes(img.id))
    const incorrectSelections = images.filter(img => !img.isCorrect && selected.includes(img.id))
    const missedSelections = images.filter(img => img.isCorrect && !selected.includes(img.id))
    
    // Deceptive validation
    const score = correctSelections.length * 10 - incorrectSelections.length * 5 - missedSelections.length * 3
    
    // Random threshold (changes each attempt)
    const threshold = 20 + Math.random() * 20 + attempts * 10
    
    if (score >= threshold) {
      setMessage('Selection accepted... we suppose.')
      setTimeout(() => onComplete(), getRandomDelay(500, 1000))
    } else {
      trackWrongAnswer()
      decreaseSanity(3)
      updateConfidence()
      
      // Vague feedback
      const feedback = [
        'Not quite what we were looking for.',
        'Your selection needs improvement.',
        'We expected different results.',
        'Try reconsidering your choices.',
        'Your intuition may be off.'
      ]
      setMessage(feedback[Math.floor(Math.random() * feedback.length)])
      
      setTimeout(() => {
        setShowResult(false)
        setSelected([])
        // Sometimes change prompt
        if (Math.random() < 0.3) {
          setPrompt(getVaguePrompt())
        }
        // Sometimes reshuffle
        if (Math.random() < 0.4) {
          reshuffleImages()
        }
      }, 1500)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex flex-col items-center justify-center p-8"
    >
      <h2 className="text-2xl font-bold text-white mb-4">
        Image Verification
      </h2>
      
      <p className="text-gray-400 mb-6 text-center max-w-md">
        {prompt}
      </p>
      
      {/* Image grid */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <AnimatePresence mode="popLayout">
          {images.map((image, index) => (
            <motion.div
              key={image.id}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ 
                opacity: 1, 
                scale: selected.includes(image.id) ? 1.05 : 1,
                rotate: isShuffling ? [0, -5, 5, 0] : 0
              }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.3 }}
              className={`relative w-24 h-24 rounded-xl overflow-hidden cursor-pointer transition-all duration-200 ${
                selected.includes(image.id) 
                  ? 'ring-4 ring-indigo-500 shadow-lg shadow-indigo-500/30' 
                  : 'hover:ring-2 hover:ring-gray-600'
              } ${showResult && selected.includes(image.id) && !image.isCorrect ? 'ring-red-500' : ''} ${
                showResult && image.isCorrect ? 'ring-green-500' : ''
              }`}
              onClick={() => handleImageClick(image.id)}
            >
              <img
                src={image.url}
                alt={`Verification image ${index + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              
              {/* Selection indicator */}
              {selected.includes(image.id) && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-2 right-2 w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center"
                >
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </motion.div>
              )}
              
              {/* Result indicator */}
              {showResult && image.isCorrect && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 bg-green-500/20 flex items-center justify-center"
                >
                  <span className="text-2xl">✓</span>
                </motion.div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      
      {/* Message */}
      <AnimatePresence>
        {message && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-sm text-gray-400 mb-4 text-center"
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>
      
      {/* Submit button */}
      <motion.button
        className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 font-semibold transition-all hover:from-indigo-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={handleSubmit}
        disabled={selected.length === 0 || showResult}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        Verify Selection
      </motion.button>
      
      {/* Attempt counter */}
      {attempts > 0 && (
        <p className="mt-4 text-xs text-gray-500">
          Attempts: {attempts}
        </p>
      )}
      
      {/* Hint */}
      <p className="mt-4 text-xs text-gray-600 italic">
        Tip: Trust your instincts. Or don't.
      </p>
    </motion.div>
  )
}

export default ImageSelectionStage
