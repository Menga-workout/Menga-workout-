import { Link } from 'react-router-dom'
import { type Challenge, challengeColor, challengeProgress, challenges, challengeSubtitle, nextDay, sortByProgress } from '../data/challenges'

export function ChallengeCard({ c, done, wide }: { c: Challenge; done: number; wide?: boolean }) {
  const finished = done >= c.days
  return (
    <Link to={`/sfide/${c.id}`} className={`challenge ${wide ? 'challenge--wide' : ''}`} style={{ background: challengeColor(c) }}>
      <span className="challenge__days">{challengeSubtitle(c)}</span>
      <strong className="challenge__title">{c.title}</strong>
      <span className="challenge__desc">{c.description}</span>
      <div className="challenge__bar"><div style={{ width: `${(done / c.days) * 100}%` }} /></div>
      <span className="challenge__cta">{finished ? 'Sfida completata ✓' : done === 0 ? 'Inizia il giorno 1' : `Continua: giorno ${nextDay(c, done)}`} →</span>
    </Link>
  )
}

export default function ChallengeCarousel() {
  const progress = challengeProgress.use()
  return (
    <div className="carousel">
      {sortByProgress(challenges, progress).map((c) => <ChallengeCard key={c.id} c={c} done={progress[c.id] ?? 0} />)}
    </div>
  )
}
