import { Link, useLocation } from 'react-router-dom'
import Icon from './Icon'
import { lastPathOfTab, tabOf } from '../nav/memory'

const tabs = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/schede', label: 'Schede', icon: 'dumbbell' },
  { to: '/palestra', label: 'Palestra', icon: 'kettlebell' },
  { to: '/esercizi', label: 'Esercizi', icon: 'body' },
  { to: '/storico', label: 'Progressi', icon: 'chart' },
  { to: '/impostazioni', label: 'Profilo', icon: 'user' },
]

export default function TabBar() {
  const { pathname } = useLocation()
  const current = tabOf(pathname)
  return (
    <nav className="tabbar" aria-label="Navigazione principale">
      {tabs.map((t) => {
        const active = current === t.to
        // Tocchi un'altra tab: torni dove l'avevi lasciata. Ritocchi quella attiva: vai all'inizio.
        const to = active ? t.to : lastPathOfTab(t.to)
        return (
          <Link key={t.to} to={to} className={active ? 'tab active' : 'tab'} aria-current={active ? 'page' : undefined}>
            <Icon name={t.icon} className="tab__icon" />
            <span className="tab__label">{t.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
