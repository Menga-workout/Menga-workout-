import { NavLink } from 'react-router-dom'
import Icon from './Icon'

const tabs = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/schede', label: 'Schede', icon: 'dumbbell' },
  { to: '/palestra', label: 'Palestra', icon: 'kettlebell' },
  { to: '/esercizi', label: 'Esercizi', icon: 'body' },
  { to: '/storico', label: 'Progressi', icon: 'chart' },
  { to: '/impostazioni', label: 'Profilo', icon: 'user' },
]

export default function TabBar() {
  return (
    <nav className="tabbar" aria-label="Navigazione principale">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.to === '/'} className="tab">
          <Icon name={t.icon} className="tab__icon" />
          <span className="tab__label">{t.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
