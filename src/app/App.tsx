import { useState } from 'react'
import { HomeScreen } from '../ui/HomeScreen.tsx'
import { TrackerScreen } from '../ui/TrackerScreen.tsx'
import './App.css'

function App() {
  const [tracking, setTracking] = useState(false)

  if (tracking) {
    return <TrackerScreen onExit={() => setTracking(false)} />
  }

  return <HomeScreen onStart={() => setTracking(true)} />
}

export default App
