import { useNavigate } from 'react-router-dom'

export default function Player() {
  const navigate = useNavigate()
  return (
    <section className="player">
      <button className="player__close" onClick={() => navigate(-1)} aria-label="Chiudi">✕</button>
      <p className="muted">Esercizio</p>
      <h1 className="player__exercise">Squat</h1>
      <div className="player__timer">00:30</div>
      <p className="muted">Il timer con lavoro, recupero e beep arriva nel prossimo passo.</p>
    </section>
  )
}
