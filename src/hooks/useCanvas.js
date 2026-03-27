import { useRef, useCallback, useEffect, useState } from 'react'
import { calculateDrawingAccuracy, getRandomShape } from '../utils/captchaUtils'

// Custom hook for canvas drawing tasks with deceptive validation
export const useCanvas = (width = 300, height = 300) => {
  const canvasRef = useRef(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [paths, setPaths] = useState([])
  const [currentPath, setCurrentPath] = useState([])
  const [targetShape, setTargetShape] = useState(null)
  const [accuracy, setAccuracy] = useState(null)

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = 3
      ctx.strokeStyle = '#6366f1'
    }
  }, [])

  // Generate new target shape
  const generateTarget = useCallback(() => {
    const shape = getRandomShape()
    setTargetShape(shape)
    setAccuracy(null)
    setPaths([])
    setCurrentPath([])
    
    // Draw target shape (faintly)
    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, width, height)
      
      // Draw faint target
      ctx.save()
      ctx.globalAlpha = 0.2
      ctx.strokeStyle = '#a855f7'
      ctx.lineWidth = 2
      
      const centerX = width / 2
      const centerY = height / 2
      
      ctx.beginPath()
      
      switch (shape) {
        case 'circle':
          ctx.arc(centerX, centerY, 80, 0, Math.PI * 2)
          break
        case 'square':
          ctx.rect(centerX - 70, centerY - 70, 140, 140)
          break
        case 'triangle':
          ctx.moveTo(centerX, centerY - 80)
          ctx.lineTo(centerX + 80, centerY + 60)
          ctx.lineTo(centerX - 80, centerY + 60)
          ctx.closePath()
          break
        case 'star':
          for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2
            const x = centerX + Math.cos(angle) * 80
            const y = centerY + Math.sin(angle) * 80
            if (i === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.closePath()
          break
        case 'spiral':
          for (let i = 0; i < 360; i++) {
            const angle = (i * Math.PI) / 180
            const radius = i / 4
            const x = centerX + Math.cos(angle) * radius
            const y = centerY + Math.sin(angle) * radius
            if (i === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          break
        case 'wave':
          for (let i = 0; i < width; i += 5) {
            const y = centerY + Math.sin(i / 20) * 50
            if (i === 0) ctx.moveTo(i, y)
            else ctx.lineTo(i, y)
          }
          break
        default:
          break
      }
      
      ctx.stroke()
      ctx.restore()
    }
    
    return shape
  }, [width, height])

  // Get coordinates from event
  const getCoordinates = useCallback((e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    
    if (e.touches) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      }
    }
    
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    }
  }, [])

  // Start drawing
  const startDrawing = useCallback((e) => {
    e.preventDefault()
    setIsDrawing(true)
    const coords = getCoordinates(e)
    setCurrentPath([coords])
    
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.beginPath()
    ctx.moveTo(coords.x, coords.y)
  }, [getCoordinates])

  // Draw
  const draw = useCallback((e) => {
    if (!isDrawing) return
    e.preventDefault()
    
    const coords = getCoordinates(e)
    setCurrentPath(prev => [...prev, coords])
    
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.lineTo(coords.x, coords.y)
    ctx.stroke()
  }, [isDrawing, getCoordinates])

  // Stop drawing
  const stopDrawing = useCallback(() => {
    if (isDrawing) {
      setIsDrawing(false)
      setPaths(prev => [...prev, currentPath])
      setCurrentPath([])
    }
  }, [isDrawing, currentPath])

  // Clear canvas
  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, width, height)
    }
    setPaths([])
    setCurrentPath([])
    setAccuracy(null)
  }, [width, height])

  // Validate drawing (with deceptive logic)
  const validateDrawing = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return 0
    
    const ctx = canvas.getContext('2d')
    const imageData = ctx.getImageData(0, 0, width, height)
    const data = imageData.data
    
    // Count drawn pixels
    let drawnPixels = 0
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] > 0) drawnPixels++
    }
    
    // Calculate accuracy using utility function (deceptive)
    const calculatedAccuracy = calculateDrawingAccuracy(paths, targetShape)
    
    // Additional deceptive logic
    let finalAccuracy = calculatedAccuracy
    
    // Sometimes penalize for drawing too much
    if (drawnPixels > 5000 && Math.random() < 0.3) {
      finalAccuracy -= 20
    }
    
    // Sometimes penalize for drawing too little
    if (drawnPixels < 1000 && Math.random() < 0.3) {
      finalAccuracy -= 15
    }
    
    // Random bonus (rare)
    if (Math.random() < 0.1) {
      finalAccuracy += 10
    }
    
    finalAccuracy = Math.max(0, Math.min(100, finalAccuracy))
    setAccuracy(finalAccuracy)
    
    return finalAccuracy
  }, [paths, targetShape, width, height])

  // Check if drawing is "good enough" (deceptive threshold)
  const isAcceptable = useCallback(() => {
    const acc = accuracy !== null ? accuracy : validateDrawing()
    // Threshold varies randomly
    const threshold = 60 + Math.random() * 20
    return acc >= threshold
  }, [accuracy, validateDrawing])

  return {
    canvasRef,
    isDrawing,
    paths,
    targetShape,
    accuracy,
    generateTarget,
    startDrawing,
    draw,
    stopDrawing,
    clearCanvas,
    validateDrawing,
    isAcceptable
  }
}

export default useCanvas
