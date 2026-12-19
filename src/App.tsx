import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import TabBar from './components/TabBar'
import Home from './screens/Home'
import Workouts from './screens/Workouts'
import Exercises from './screens/Exercises'
import Player from './screens/Player'
import History from './screens/History'
import Settings from './screens/Settings'
import WorkoutEditor from './screens/WorkoutEditor'
import ChallengeDetail from './screens/ChallengeDetail'
import Challenges from './screens/Challenges'
import Gym from './screens/Gym'
import GymSessionScreen from './screens/GymSession'
import Belly from './screens/Belly'
import { useNavMemory } from './nav/useNavMemory'

export default function App() {
  const { pathname } = useLocation()
  useNavMemory()
  // Il player è a schermo intero: niente barra di navigazione.
  const fullscreen = pathname.startsWith('/player')

  return (
    <div className="app">
      <main className={fullscreen ? 'content content--full' : 'content'}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/schede" element={<Workouts />} />
          <Route path="/esercizi" element={<Exercises />} />
          <Route path="/schede/nuova" element={<WorkoutEditor />} />
          <Route path="/schede/:id" element={<WorkoutEditor />} />
          <Route path="/player/:id" element={<Player />} />
          <Route path="/sfide" element={<Challenges />} />
          <Route path="/sfide/:id" element={<ChallengeDetail />} />
          <Route path="/pancia" element={<Belly />} />
          <Route path="/palestra" element={<Gym />} />
          <Route path="/palestra/seduta" element={<GymSessionScreen />} />
          <Route path="/storico" element={<History />} />
          <Route path="/impostazioni" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!fullscreen && <TabBar />}
    </div>
  )
}
