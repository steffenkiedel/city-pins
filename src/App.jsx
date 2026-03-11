import { useState } from 'react'
import StartScreen from './components/StartScreen.jsx'
import GameScreen from './components/GameScreen.jsx'
import ResultScreen from './components/ResultScreen.jsx'
import FinalScreen from './components/FinalScreen.jsx'

// Spielphasen
const PHASE = {
  START: 'start',
  PLAYING: 'playing',
  RESULT: 'result',
  FINAL: 'final',
}

export default function App() {
  const [phase, setPhase] = useState(PHASE.START)
  const [settings, setSettings] = useState(null)
  const [roundResult, setRoundResult] = useState(null)
  const [roundIndex, setRoundIndex] = useState(0)
  const [usedIds, setUsedIds] = useState([])

  const totalRounds = settings?.totalRunden ?? 10

  function handleStart(newSettings) {
    setSettings(newSettings)
    setRoundIndex(0)
    setUsedIds([])
    setPhase(PHASE.PLAYING)
  }

  function handleRoundComplete(result, question) {
    const updatedSpieler = settings.spieler.map((s, i) => ({
      ...s,
      score: s.score + (result.pins[i]?.punkte ?? 0),
    }))
    setSettings(prev => ({ ...prev, spieler: updatedSpieler }))
    setRoundResult({ ...result, question })
    setUsedIds(prev => [...prev, question.id])
    setPhase(PHASE.RESULT)
  }

  function handleNextRound() {
    if (roundIndex + 1 >= totalRounds) {
      setPhase(PHASE.FINAL)
    } else {
      setRoundIndex(i => i + 1)
      setPhase(PHASE.PLAYING)
    }
  }

  function handleEndEarly() {
    setPhase(PHASE.FINAL)
  }

  function handleRestart() {
    setPhase(PHASE.START)
    setSettings(null)
    setRoundResult(null)
    setRoundIndex(0)
    setUsedIds([])
  }

  return (
    <div className="h-full w-full flex flex-col">
      {phase === PHASE.START && (
        <StartScreen onStart={handleStart} />
      )}
      {phase === PHASE.PLAYING && (
        <GameScreen
          settings={settings}
          roundIndex={roundIndex}
          totalRounds={totalRounds}
          usedIds={usedIds}
          onRoundComplete={handleRoundComplete}
          onEndEarly={handleEndEarly}
        />
      )}
      {phase === PHASE.RESULT && (
        <ResultScreen
          result={roundResult}
          settings={settings}
          roundIndex={roundIndex}
          totalRounds={totalRounds}
          onNext={handleNextRound}
          onEndEarly={handleEndEarly}
        />
      )}
      {phase === PHASE.FINAL && (
        <FinalScreen
          settings={settings}
          onRestart={handleRestart}
        />
      )}
    </div>
  )
}
