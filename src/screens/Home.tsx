import { Link } from 'react-router-dom'
import Screen, { Placeholder } from '../components/Screen'

export default function Home() {
  return (
    <Screen title="Ciao! 👋" subtitle="Pronto per allenarti a casa?">
      <div className="card">
        <h2>Allenamento di oggi</h2>
        <p className="muted">Full body 20 min · corpo libero</p>
        <Link to="/player" className="button">Inizia</Link>
      </div>
      <h2 className="section-title">Ultimi allenamenti</h2>
      <Placeholder>Qui vedrai gli ultimi allenamenti completati.</Placeholder>
    </Screen>
  )
}
