import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useCaptchaStore from '../../state/captchaStore'
import { getRandomDelay } from '../../utils/captchaUtils'

// Stage 10: Near-completion trap - almost done, then new challenge
const NearCompletionStage = ({ onComplete }) => {
  const [phase, setPhase] = useState('celebration') // celebration, trap, challenge
  const [challengeType, setChallengeType] = useState(null)
  const [challengeAnswer, setChallengeAnswer] = useState('')
  const [userAnswer, setUserAnswer] = useState('')
  const [message, setMessage] = useState('')
  
  const { updateConfidence, trackClick, decreaseSanity, secretFound } = useCaptchaStore()

  // Start with celebration
  useEffect(() => {
    setMessage('Verification almost complete!')
    
    // After celebration, reveal the trap
    const timer = setTimeout(() => {
      setPhase('trap')
      setMessage('Wait... we need one more thing.')
      decreaseSanity(10)
    }, 3000)
    
    return () => clearTimeout(timer)
  }, [])

  // Generate trap challenge
  useEffect(() => {
    if (phase === 'trap') {
      const challenges = [
        { type: 'math', question: 'What is 7 × 8 + 3?', answer: '59' },
        { type: 'reverse', question: 'Reverse this word: noitcetorP', answer: 'Protection' },
        { type: 'count', question: 'How many times does the letter "e" appear in "Verification"?', answer: '2' },
        { type: 'pattern', question: 'Complete the pattern: 2, 4, 8, 16, ?', answer: '32' },
        { type: 'logic', question: 'If all roses are flowers, and some flowers fade quickly, can we say all roses fade quickly? (yes/no)', answer: 'no' }
      ]
      
      const challenge = challenges[Math.floor(Math.random() * challenges.length)]
      setChallengeType(challenge)
      
      setTimeout(() => {
        setPhase('challenge')
        setMessage(challenge.question)
      }, 1500)
    }
  }, [phase])

  const handleSubmit = () => {
    trackClick()
    
    // Deceptive validation
    const isCorrect = userAnswer.toLowerCase().trim() === challengeAnswer.toLowerCase()
    
    // Higher failure rate for this stage
    if (isCorrect && Math.random() < 0.3) {
      setMessage('Answer recorded... but we need to verify further.')
      decreaseSanity(5)
      updateConfidence()
      setTimeout(() => {
        setUserAnswer('')
        setMessage('Let\'s try a different question.')
        // Generate new challenge
        const challenges = [
          { type: 'math', question: 'What is 12 × 12?', answer: '144' },
          { type: 'reverse', question: 'Reverse: noisiv', answer: 'vision' },
          { type: 'count', question: 'Count vowels in "education"', answer: '5' },
          { type: 'pattern', question: '1, 1, 2, 3, 5, ?', answer: '8' }
        ]
        const newChallenge = challenges[Math.floor(Math.random() * challenges.length)]
        setChallengeType(newChallenge)
        setChallengeAnswer(newChallenge.answer)
      }, 2000)
    } else if (isCorrect) {
      setMessage('Correct! ...but are we done?')
      setTimeout(() => {
        // Sometimes add another challenge
        if (Math.random() < 0.4 && !secretFound) {
          setPhase('trap')
          setMessage('Actually, one more quick check...')
          decreaseSanity(5)
        } else {
          onComplete()
        }
      }, getRandomDelay(1000, 2000))
    } else {
      setMessage('Incorrect. Let\'s try again.')
      decreaseSanity(3)
      updateConfidence()
      setTimeout(() => {
        setUserAnswer('')
        setMessage(challengeType?.question || 'Try again.')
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
      <AnimatePresence mode="wait">
        {phase === 'celebration' && (
          <motion.div
            key="celebration"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="text-center"
          >
            {/* Celebration animation */}
            <motion.div
              className="text-6xl mb-6"
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 10, -10, 0]
              }}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              🎉
            </motion.div>
            
            <h2 className="text-3xl font-bold text-white mb-4">
              Almost There!
            </h2>
            
            <p className="text-gray-400 mb-6">
              {message}
            </p>
            
            {/* Fake progress */}
            <div className="w-64 h-3 bg-gray-800 rounded-full overflow-hidden mb-4">
              <motion.div
                className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                initial={{ width: '90%' }}
                animate={{ width: '99%' }}
                transition={{ duration: 2 }}
              />
            </div>
            
            <p className="text-sm text-green-400">
              99% Complete
            </p>
          </motion.div>
        )}
        
        {phase === 'trap' && (
          <motion.div
            key="trap"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center"
          >
            <motion.div
              className="text-6xl mb-6"
              animate={{ rotate: [0, -10, 10, 0] }}
              transition={{ duration: 0.5 }}
            >
              🤔
            </motion.div>
            
            <h2 className="text-2xl font-bold text-white mb-4">
              One More Thing...
            </h2>
            
            <p className="text-gray-400">
              {message}
            </p>
          </motion.div>
        )}
        
        {phase === 'challenge' && (
          <motion.div
            key="challenge"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center"
          >
            <h2 className="text-2xl font-bold text-white mb-4">
              Final Check
            </h2>
            
            <p className="text-gray-400 mb-6">
              {message}
            </p>
            
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Your answer"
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
              Submit
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Hint */}
      <p className="mt-8 text-xs text-gray-600 italic">
        Tip: Patience is a virtue.
      </p>
    </motion.div>
  )
}

export default NearCompletionStage
