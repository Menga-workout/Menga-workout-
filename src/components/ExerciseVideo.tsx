import { useState } from 'react'
import { exerciseVideos } from '../data/videos'
import type { Exercise } from '../data/types'

/**
 * Video tutorial dell'esercizio. Mostra prima l'anteprima e carica il player YouTube
 * solo al tocco, così la pagina resta leggera e non si usano dati senza volerlo.
 */
export default function ExerciseVideo({ exercise, autoplay = false }: { exercise: Exercise; autoplay?: boolean }) {
  const id = exerciseVideos[exercise.id]
  const [playing, setPlaying] = useState(autoplay)
  const search = `https://www.youtube.com/results?search_query=${encodeURIComponent(`come fare ${exercise.name} esercizio`)}`

  if (!id) {
    return <a className="video-links" href={search} target="_blank" rel="noreferrer">Cerca un video su YouTube ↗</a>
  }
  return (
    <div className="video">
      <div className="video__frame">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&modestbranding=1`}
            title={`Video: ${exercise.name}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button className="video__poster" onClick={() => setPlaying(true)} aria-label={`Guarda il video: ${exercise.name}`}>
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy"
              onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} />
            <span className="video__play">▶</span>
          </button>
        )}
      </div>
      <div className="video-links">
        <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">Apri su YouTube ↗</a>
        <a href={search} target="_blank" rel="noreferrer">Altri video ↗</a>
      </div>
    </div>
  )
}
