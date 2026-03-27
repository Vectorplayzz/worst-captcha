import { useState, useCallback, useRef, useEffect } from 'react'
import { getAudioParams } from '../utils/captchaUtils'

// Custom hook for generating and playing distorted audio
// Uses Web Audio API to create layered, chaotic audio challenges
export const useAudio = () => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [waveformData, setWaveformData] = useState(new Array(32).fill(0))
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const sourceRef = useRef(null)
  const animationRef = useRef(null)

  // Initialize audio context
  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
      analyserRef.current = audioContextRef.current.createAnalyser()
      analyserRef.current.fftSize = 64
    }
    return audioContextRef.current
  }, [])

  // Generate distorted audio buffer
  const generateDistortedAudio = useCallback(async (params = getAudioParams()) => {
    const ctx = initAudioContext()
    const duration = params.duration
    const sampleRate = ctx.sampleRate
    const buffer = ctx.createBuffer(2, sampleRate * duration, sampleRate)

    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel)
      
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate
        
        // Base frequency with modulation
        const freq = params.frequency * (1 + Math.sin(t * 2) * 0.1)
        
        // Generate waveform (mix of sine, square, and noise)
        let sample = Math.sin(2 * Math.PI * freq * t) * 0.3
        
        // Add square wave for harshness
        sample += Math.sign(Math.sin(2 * Math.PI * freq * 0.5 * t)) * 0.2
        
        // Add noise
        sample += (Math.random() * 2 - 1) * params.noise
        
        // Add distortion
        sample = Math.tanh(sample * (1 + params.distortion * 5))
        
        // Reverse speech effect (occasional)
        if (Math.random() < 0.1) {
          const reverseIndex = data.length - i - 1
          if (reverseIndex >= 0 && reverseIndex < data.length) {
            sample = data[reverseIndex] * 0.5 + sample * 0.5
          }
        }
        
        // Layer multiple frequencies
        sample += Math.sin(2 * Math.PI * freq * 2 * t) * 0.15
        sample += Math.sin(2 * Math.PI * freq * 0.5 * t) * 0.1
        
        // Apply reverb-like effect
        if (i > sampleRate * 0.01) {
          sample += data[i - sampleRate * 0.01] * params.reverb * 0.3
        }
        
        data[i] = Math.max(-1, Math.min(1, sample))
      }
    }

    return buffer
  }, [initAudioContext])

  // Play audio with visualization
  const playAudio = useCallback(async () => {
    const ctx = initAudioContext()
    
    // Resume context if suspended (browser autoplay policy)
    if (ctx.state === 'suspended') {
      await ctx.resume()
    }

    // Stop any existing playback
    if (sourceRef.current) {
      sourceRef.current.stop()
    }

    // Generate and play audio
    const buffer = await generateDistortedAudio()
    const source = ctx.createBufferSource()
    source.buffer = buffer
    
    // Connect through analyser for visualization
    source.connect(analyserRef.current)
    analyserRef.current.connect(ctx.destination)
    
    source.start()
    sourceRef.current = source
    setIsPlaying(true)

    // Start visualization
    const visualize = () => {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
      analyserRef.current.getByteFrequencyData(dataArray)
      
      // Convert to waveform display data
      const waveform = Array.from(dataArray.slice(0, 32)).map(v => v / 255)
      setWaveformData(waveform)
      
      if (isPlaying) {
        animationRef.current = requestAnimationFrame(visualize)
      }
    }
    visualize()

    // Handle audio end
    source.onended = () => {
      setIsPlaying(false)
      setWaveformData(new Array(32).fill(0))
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [initAudioContext, generateDistortedAudio, isPlaying])

  // Stop audio playback
  const stopAudio = useCallback(() => {
    if (sourceRef.current) {
      sourceRef.current.stop()
      sourceRef.current = null
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }
    setIsPlaying(false)
    setWaveformData(new Array(32).fill(0))
  }, [])

  // Generate multiple audio layers for chaos
  const playChaosAudio = useCallback(async (layers = 3) => {
    const ctx = initAudioContext()
    
    if (ctx.state === 'suspended') {
      await ctx.resume()
    }

    // Stop existing
    stopAudio()

    // Create multiple overlapping audio sources
    for (let i = 0; i < layers; i++) {
      const buffer = await generateDistortedAudio({
        ...getAudioParams(),
        frequency: 100 + i * 150,
        duration: 2 + Math.random()
      })
      
      const source = ctx.createBufferSource()
      source.buffer = buffer
      
      // Different volume for each layer
      const gainNode = ctx.createGain()
      gainNode.gain.value = 0.3 / layers
      
      source.connect(gainNode)
      gainNode.connect(analyserRef.current)
      
      setTimeout(() => source.start(), i * 200)
    }

    analyserRef.current.connect(ctx.destination)
    setIsPlaying(true)

    // Visualization
    const visualize = () => {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
      analyserRef.current.getByteFrequencyData(dataArray)
      const waveform = Array.from(dataArray.slice(0, 32)).map(v => v / 255)
      setWaveformData(waveform)
      animationRef.current = requestAnimationFrame(visualize)
    }
    visualize()

    // Auto-stop after duration
    setTimeout(() => {
      stopAudio()
    }, 5000)
  }, [initAudioContext, generateDistortedAudio, stopAudio])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  return {
    isPlaying,
    waveformData,
    playAudio,
    stopAudio,
    playChaosAudio
  }
}

export default useAudio
