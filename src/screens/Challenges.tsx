import { useSearchParams } from 'react-router-dom'
import Screen from '../components/Screen'
import { ChallengeCard } from '../components/ChallengeCarousel'
import { type ChallengeCategory, categoryInfo, categoryOrder, challengeProgress, challenges, sortByProgress } from '../data/challenges'

export default function Challenges() {
  const progress = challengeProgress.use()
  const [params, setParams] = useSearchParams()
  const raw = params.get('cat')
  const cat = raw && raw in categoryInfo ? (raw as ChallengeCategory) : null
  const list = sortByProgress(challenges.filter((c) => cat == null || c.category === cat), progress)
  const select = (c: ChallengeCategory | null) => setParams(c ? { cat: c } : {}, { replace: true })

  return (
    <Screen title="Sfide" subtitle="Scegli un obiettivo e allenati un giorno alla volta">
      <div className="chips">
        <button className={`chip ${cat == null ? 'chip--on' : ''}`} onClick={() => select(null)}>Tutte</button>
        {categoryOrder.map((k) => (
          <button key={k} className={`chip ${cat === k ? 'chip--on' : ''}`} onClick={() => select(k)}>
            {categoryInfo[k].icon} {categoryInfo[k].label}
          </button>
        ))}
      </div>
      {list.map((c) => <ChallengeCard key={c.id} c={c} done={progress[c.id] ?? 0} wide />)}
    </Screen>
  )
}
