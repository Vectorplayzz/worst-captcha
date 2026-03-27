import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useCaptchaStore from '../../state/captchaStore'
import useCanvas from '../../hooks/useCanvas'
import { getRandomDelay } from '../../utils/captchaUtils'

// Stage 6: Canvas precision drawing task
const CanvasStage = ({ onComplete }) => {
  const [attempts, setAttempts] = useState(0)
  const [message, setMessage] = useState('Draw the shape shown below')
  const [showResult, setShowResult] = useState(false)
  const [lastAccuracy, setLastAccuracy] = useState(null)
  
  const { updateConfidence, trackClick, decreaseSanity } = useCaptchaStore()
  const {
    canvasRef,
    targetShape,
    accuracy,
    generateTarget,
    startDrawing,
    draw,
    stopDrawing,
    clearCanvas,
    validateDrawing,
    isAcceptable
  } = useCanvas(280, 280)

  // Generate initial target
  useEffect(() => {
    generateTarget()
  }, [])

  const handleSubmit = () => {
    trackClick()
    const acc = validateDrawing()
    setLastAccuracy(acc)
    setShowResult(true)
    setAttempts(prev => prev + 1)
    
    // Deceptive validation
    if (isAcceptable()) {
      setMessage('Drawing accepted... with reservations.')
      setTimeout(() => onComplete(), getRandomDelay(500, 1000))
    } else {
      decreaseSanity(3)
      updateConfidence()
      
      // Vague feedback
      const feedback = [
        'Not quite what we expected.',
        'Your drawing needs improvement.',
        'Precision is key. Try again.',
        'We\'re looking for something different.',
        'Close, but not close enough.'
      ]
      setMessage(feedback[Math.floor(Math.random() * feedback.length)])
      
      setTimeout(() => {
        setShowResult(false)
        clearCanvas()
        // Sometimes change target
        if (Math.random() < 0.4) {
          generateTarget()
          setMessage('New shape assigned. Try again.')
        }
      }, 1500)
    }
  }

  const handleClear = () => {
    clearCanvas()
    setShowResult(false)
  }

  const handleNewShape = () => {
    clearCanvas()
    generateTarget()
    setShowResult(false)
    setMessage('New shape assigned. Good luck.')
  }

  // Get shape name for display
  const getShapeName = (shape) => {
    const names = {
      circle: 'Circle',
      square: 'Square',
      triangle: 'Triangle',
      star: 'Star',
      spiral: 'Spiral',
      wave: 'Wave'
    }
    return names[shape] || 'Shape'
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex flex-col items-center justify-center p-8"
    >
      <h2 className="text-2xl font-bold text-white mb-4">
        Drawing Verification
      </h2>
      
      <p className="text-gray-400 mb-4 text-center max-w-md">
        {message}
      </p>
      
      {/* Target shape indicator */}
      <div className="mb-4 text-sm text-gray-500">
        Target: <span className="text-indigo-400 font-semibold">{getShapeName(targetShape)}</span>
      </div>
      
      {/* Canvas */}
      <div className="relative mb-6">
        <canvas
          ref={canvasRef}
          width={280}
          height={280}
          className="rounded-xl bg-gray-800 cursor-crosshair"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
        
        {/* Result overlay */}
        <AnimatePresence>
          {showResult && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`absolute inset-0 rounded-xl flex items-center justify-center ${
                lastAccuracy >= 60 ? 'bg-green-500/20' : 'bg-red-500/20'
              }`}
            >
              <div className="text-center">
                <div className={`text-4xl font-bold mb-2 ${
                  lastAccuracy >= 60 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {Math.round(lastAccuracy)}%
                </div>
                <div className="text-sm text-gray-300">
                  {lastAccuracy >= 60 ? 'Acceptable' : 'Try Again'}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* Accuracy display */}
      {accuracy !== null && !showResult && (
        <div className="mb-4 text-sm text-gray-500">
          Current accuracy: <span className="text-indigo-400">{Math.round(accuracy)}%</span>
        </div>
      )}
      
      {/* Control buttons */}
      <div className="flex gap-3 mb-6">
        <motion.button
          className="px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-sm transition-colors"
          onClick={handleClear}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Clear
        </motion.button>
        
        <motion.button
          className="px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-sm transition-colors"
          onClick={handleNewShape}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          New Shape
        </motion.button>
        
        <motion.button
          className="px-6 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 font-semibold text-sm"
          onClick={handleSubmit}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Submit
        </motion.button>
      </div>
      
      {/* Attempt counter */}
      {attempts > 0 && (
        <p className="text-xs text-gray-500">
          Attempts: {attempts}
        </p>
      )}
      
      {/* Hint */}
      <p className="mt-4 text-xs text-gray-600 italic">
        Tip: Precision matters. But so does... something else.
      </p>
    </motion.div>
  )
}

export default CanvasStage
