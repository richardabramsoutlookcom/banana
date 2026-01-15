import { useState } from 'react'
import Game from './components/Game'
import './App.css'

function App() {
  const [gameStarted, setGameStarted] = useState(false)

  return (
    <div className="app">
      {!gameStarted ? (
        <div className="title-screen">
          <div className="title-glow"></div>
          <div className="floating-bananas">
            {[...Array(8)].map((_, i) => (
              <div key={i} className={`floating-banana banana-${i}`}>
                <svg viewBox="0 0 60 30" width="60" height="30">
                  <defs>
                    <linearGradient id={`grad${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFF176"/>
                      <stop offset="50%" stopColor="#FFE135"/>
                      <stop offset="100%" stopColor="#FFC107"/>
                    </linearGradient>
                  </defs>
                  <path d="M2 15 Q10 0 30 5 Q55 10 58 15 Q55 22 30 20 Q10 18 2 15" fill={`url(#grad${i})`} stroke="#F9A825" strokeWidth="1.5"/>
                </svg>
              </div>
            ))}
          </div>
          <h1 className="game-title">
            <span className="title-banana">BANANA</span>
            <span className="title-fling">FLING</span>
          </h1>
          <p className="subtitle">Epic Edition</p>
          <button className="start-btn" onClick={() => setGameStarted(true)}>
            <span className="btn-text">START GAME</span>
            <span className="btn-glow"></span>
          </button>
          <div className="instructions-preview">
            <p>Drag from slingshot to aim</p>
            <p>Release to fling bananas at the monkeys!</p>
          </div>
        </div>
      ) : (
        <Game onBackToMenu={() => setGameStarted(false)} />
      )}
    </div>
  )
}

export default App
