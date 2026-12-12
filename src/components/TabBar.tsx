import { NavLink } from 'react-router-dom'

const tabs = [
  { to: '/', label: 'Home', icon: '🏠' },
  { to: '/schede', label: 'Schede', icon: '📋' },
  { to: '/esercizi', label: 'Esercizi', icon: '💪' },
  { to: '/storico', label: 'Storico', icon: '📅' },
  { to: '/impostazioni', label: 'Impostazioni', icon: '⚙️' },
]

export default function TabBar() {
  return (
    <nav className="tabbar" aria-label="Navigazione principale">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.to === '/'} className="tab">
          <span className="tab__icon" aria-hidden="true">{t.icon}</span>
          <span className="tab__label">{t.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
