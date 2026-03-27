import { create } from 'zustand'

// Zustand store for managing the frustrating CAPTCHA state
// This store handles all the deceptive logic and state transitions
const useCaptchaStore = create((set, get) => ({
  // Current stage in the multi-level CAPTCHA (1-15)
  currentStage: 1,
  
  // Total stages (can be dynamically increased for infinite loop trap)
  totalStages: 15,
  
  // Progress percentage (deceptive - can regress)
  progress: 0,
  
  // Human confidence score (randomly fluctuates)
  humanConfidence: 100,
  
  // Time spent in seconds
  timeSpent: 0,
  
  // Number of retries
  retries: 0,
  
  // Sanity level (decreases over time)
  sanityLevel: 100,
  
  // Dark mode toggle
  isDarkMode: true,
  
  // Loading state for fake feedback
  isLoading: false,
  
  // Current challenge data
  challengeData: null,
  
  // History of completed stages (for potential loops)
  completedStages: [],
  
  // Secret element found (for true completion)
  secretFound: false,
  
  // Session ID for tracking
  sessionId: Math.random().toString(36).substring(7),
  
  // Analytics data
  analytics: {
    clickCount: 0,
    wrongAnswers: 0,
    timePerStage: {},
    behaviorPattern: []
  },
  
  // Actions
  setStage: (stage) => set({ currentStage: stage }),
  
  // Progress with potential regression (frustration mechanic)
  setProgress: (progress) => {
    const state = get()
    // 15% chance of progress regression
    if (Math.random() < 0.15 && progress > state.progress) {
      const regression = Math.max(0, progress - Math.random() * 20)
      set({ progress: regression })
      return
    }
    set({ progress: Math.min(100, progress) })
  },
  
  // Advance to next stage with randomization
  advanceStage: () => {
    const state = get()
    const nextStage = state.currentStage + 1
    
    // 10% chance to loop back to an earlier stage (infinite loop trap)
    if (Math.random() < 0.1 && state.currentStage > 3) {
      const loopBack = Math.floor(Math.random() * (state.currentStage - 2)) + 1
      set({
        currentStage: loopBack,
        completedStages: [...state.completedStages, state.currentStage],
        retries: state.retries + 1
      })
      return
    }
    
    // Occasionally add extra stages (near completion trap)
    if (state.currentStage === state.totalStages - 1 && Math.random() < 0.3) {
      set({ totalStages: state.totalStages + 2 })
    }
    
    set({
      currentStage: Math.min(nextStage, state.totalStages),
      completedStages: [...state.completedStages, state.currentStage]
    })
  },
  
  // Fluctuate human confidence (fake feedback)
  updateConfidence: () => {
    const state = get()
    const change = (Math.random() - 0.5) * 30
    const newConfidence = Math.max(10, Math.min(100, state.humanConfidence + change))
    set({ humanConfidence: newConfidence })
  },
  
  // Decrease sanity over time
  decreaseSanity: (amount = 1) => {
    const state = get()
    set({ sanityLevel: Math.max(0, state.sanityLevel - amount) })
  },
  
  // Toggle dark mode
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
  
  // Set loading state
  setLoading: (loading) => set({ isLoading: loading }),
  
  // Set challenge data
  setChallengeData: (data) => set({ challengeData: data }),
  
  // Increment retry count
  incrementRetries: () => set((state) => ({ retries: state.retries + 1 })),
  
  // Update time spent
  updateTimeSpent: (time) => set({ timeSpent: time }),
  
  // Track analytics
  trackClick: () => set((state) => ({
    analytics: {
      ...state.analytics,
      clickCount: state.analytics.clickCount + 1
    }
  })),
  
  trackWrongAnswer: () => set((state) => ({
    analytics: {
      ...state.analytics,
      wrongAnswers: state.analytics.wrongAnswers + 1
    }
  })),
  
  // Secret found - enables true completion
  setSecretFound: () => set({ secretFound: true }),
  
  // Reset for new session
  reset: () => set({
    currentStage: 1,
    totalStages: 15,
    progress: 0,
    humanConfidence: 100,
    timeSpent: 0,
    retries: 0,
    sanityLevel: 100,
    isLoading: false,
    challengeData: null,
    completedStages: [],
    secretFound: false,
    sessionId: Math.random().toString(36).substring(7),
    analytics: {
      clickCount: 0,
      wrongAnswers: 0,
      timePerStage: {},
      behaviorPattern: []
    }
  })
}))

export default useCaptchaStore
