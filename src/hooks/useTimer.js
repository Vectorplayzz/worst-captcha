import { useState, useEffect, useCallback } from 'react'
import useCaptchaStore from '../state/captchaStore'

// Custom hook for managing timers with deceptive behavior
// Timers may expire unpredictably or behave inconsistently
export const useTimer = (initialDuration, options = {}) => {
  const {
    autoStart = false,
    onExpire = () => {},
    deceptive = true, // Enable deceptive behavior
    fluctuating = false // Randomly change duration
  } = options

  const [duration, setDuration] = useState(initialDuration)
  const [timeLeft, setTimeLeft] = useState(initialDuration)
  const [isRunning, setIsRunning] = useState(autoStart)
  const [isExpired, setIsExpired] = useState(false)
  
  const { decreaseSanity, updateConfidence } = useCaptchaStore()

  // Deceptive behavior: randomly fluctuate duration
  useEffect(() => {
    if (fluctuating && isRunning) {
      const interval = setInterval(() => {
        // Randomly add or subtract time (frustration mechanic)
        if (Math.random() < 0.1) {
          const change = Math.random() < 0.5 ? 1 : -1
          setTimeLeft(prev => Math.max(0, prev + change))
        }
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [fluctuating, isRunning])

  // Main timer logic
  useEffect(() => {
    let interval = null

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          const newTime = prev - 1
          
          // Deceptive: sometimes timer slows down near the end
          if (deceptive && newTime < 5 && Math.random() < 0.2) {
            return prev // Don't decrement this tick
          }
          
          return newTime
        })
      }, 1000)
    } else if (timeLeft === 0 && !isExpired) {
      setIsExpired(true)
      setIsRunning(false)
      onExpire()
      decreaseSanity(5)
      updateConfidence()
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, timeLeft, isExpired, deceptive, onExpire, decreaseSanity, updateConfidence])

  const start = useCallback(() => {
    setIsRunning(true)
    setIsExpired(false)
  }, [])

  const pause = useCallback(() => {
    setIsRunning(false)
  }, [])

  const reset = useCallback((newDuration = initialDuration) => {
    setDuration(newDuration)
    setTimeLeft(newDuration)
    setIsRunning(false)
    setIsExpired(false)
  }, [initialDuration])

  // Deceptive: randomly add time (positive frustration)
  const addRandomTime = useCallback(() => {
    if (deceptive && Math.random() < 0.3) {
      const bonus = Math.floor(Math.random() * 5) + 1
      setTimeLeft(prev => prev + bonus)
    }
  }, [deceptive])

  return {
    timeLeft,
    isRunning,
    isExpired,
    progress: ((duration - timeLeft) / duration) * 100,
    start,
    pause,
    reset,
    addRandomTime
  }
}

// Hook for countdown with unpredictable expiration
export const useUnpredictableTimer = (baseDuration, variance = 10) => {
  const [actualDuration] = useState(() => {
    // Set actual duration randomly (user doesn't know this)
    return baseDuration + (Math.random() * variance * 2 - variance)
  })
  
  return useTimer(actualDuration, {
    deceptive: true,
    fluctuating: true
  })
}

export default useTimer
