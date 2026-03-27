# CAPTCHA Pro - The World's Most Frustrating Verification System

A modern, premium-looking CAPTCHA system that is intentionally extremely frustrating, time-consuming, and difficult to complete. Built with React, Tailwind CSS, Framer Motion, and Zustand.

## 🎯 Features

### Multi-Level CAPTCHA Quest (10-15 Stages)
- **Click & Hold** - Requires exact timing, fails if too short or too long
- **Rapid Click** - Dynamic counter that sometimes resets randomly
- **Memory Test** - Show sequences early, ask later with distractions
- **Image Selection** - Vague prompts like "Select all images that feel correct"
- **Audio Chaos** - Layered distorted audio with Web Audio API
- **Canvas Drawing** - Draw shapes with deceptive validation
- **Attention Test** - Watch animations with hidden details
- **Countdown Timer** - Click at exactly the right moment (unpredictable)
- **File Challenge** - Download files with hidden answers
- **Near-Completion Trap** - "Almost done" then new challenges

### Beautiful but Deceptive UI
- Glassmorphism design with dark/light mode
- Smooth 60fps animations using Framer Motion
- Progress bar that occasionally regresses
- Loading spinners with sarcastic messages
- Human confidence score that fluctuates randomly

### Advanced Frustration Mechanics
- **Random Failures** - Correct answers sometimes rejected
- **Progress Regression** - Progress occasionally goes backwards
- **Infinite Loop Trap** - Can loop back to earlier stages
- **Sanity Drain** - Sanity level decreases over time
- **Deceptive Buttons** - Buttons shift on hover, inputs delay response

### Secret Completion
- Hidden clickable element in top-right corner
- Triple-click to discover the secret
- Earn "Master of Patience" badge

## 🚀 Tech Stack

- **Frontend**: React 19 + Vite
- **Styling**: Tailwind CSS 4
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Backend**: Express.js
- **Audio**: Web Audio API
- **Canvas**: HTML5 Canvas

## 📦 Installation

```bash
# Install dependencies
npm install

# Start both frontend and backend
npm start

# Or run separately
npm run dev    # Frontend only
npm run server # Backend only
```

## 🎮 How to Use

1. Open http://localhost:5173 in your browser
2. Complete each frustrating stage
3. Try not to lose your sanity
4. Look for the secret in the top-right corner

## 🏗️ Project Structure

```
captcha-app/
├── src/
│   ├── components/
│   │   ├── CaptchaSystem.jsx      # Main orchestrator
│   │   ├── ProgressBar.jsx        # Deceptive progress bar
│   │   ├── LoadingFeedback.jsx    # Fake loading messages
│   │   └── stages/                # All CAPTCHA stages
│   │       ├── ClickHoldStage.jsx
│   │       ├── RapidClickStage.jsx
│   │       ├── MemoryStage.jsx
│   │       ├── ImageSelectionStage.jsx
│   │       ├── AudioStage.jsx
│   │       ├── CanvasStage.jsx
│   │       ├── AttentionStage.jsx
│   │       ├── CountdownStage.jsx
│   │       ├── FileChallengeStage.jsx
│   │       ├── NearCompletionStage.jsx
│   │       └── CompletionStage.jsx
│   ├── hooks/
│   │   ├── useTimer.js            # Deceptive timer hook
│   │   ├── useAudio.js            # Web Audio API hook
│   │   └── useCanvas.js           # Canvas drawing hook
│   ├── state/
│   │   └── captchaStore.js        # Zustand state management
│   └── utils/
│       └── captchaUtils.js        # Utility functions
├── server/
│   └── index.js                   # Express backend
└── package.json
```

## 😈 Frustration Features Explained

### Progress Regression
15% chance of progress going backwards when advancing.

### Random Failures
Even correct answers have a 15-30% chance of being rejected.

### Infinite Loop Trap
10% chance to loop back to earlier stages after stage 3.

### Sanity Drain
Sanity level decreases over time and with each failure.

### Deceptive Timers
Timers sometimes speed up, slow down, or expire unpredictably.

### Vague Prompts
"Select all images that feel correct" - no clear criteria.

### Near-Completion Trap
"Almost done!" followed by new unexpected challenges.

## 🎨 Customization

Edit `src/utils/captchaUtils.js` to customize:
- Failure probabilities
- Message text
- Challenge parameters
- Secret codes

## 📊 Analytics

The system tracks:
- Time spent
- Number of retries
- Click count
- Wrong answers
- Sanity level

## 🏆 Achievements

- **Master of Patience** - Find the secret element
- **Verified Human (Probably)** - Complete all stages

## ⚠️ Disclaimer

This CAPTCHA system is designed for entertainment and educational purposes. It demonstrates various UI/UX patterns and frustration mechanics. Do not use in production unless you want to lose users.

## 📝 License

MIT License - Feel free to make it even more frustrating!
