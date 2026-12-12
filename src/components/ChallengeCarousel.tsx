import { Link } from 'react-router-dom'
import { challengeProgress, challenges, nextDay } from '../data/challenges'

export default function ChallengeCarousel() {
  const progress = challengeProgress.use()
  return (
    <div className="carousel">
      {challenges.map((c) => {
        const done = progress[c.id] ?? 0
        const finished = done >= c.days
        return (
          <Link key={c.id} to={`/sfide/${c.id}`} className="challenge" style={{ background: c.color }}>
            <span className="challenge__days">{c.subtitle}</span>
            <strong className="challenge__title">{c.title}</strong>
            <span className="challenge__desc">{c.description}</span>
            <div className="challenge__bar"><div style={{ width: `${(done / c.days) * 100}%` }} /></div>
            <span className="challenge__cta">{finished ? 'Sfida completata ✓' : done === 0 ? 'Inizia il giorno 1' : `Continua: giorno ${nextDay(c, done)}`} →</span>
          </Link>
        )
      })}
    </div>
  )
}
