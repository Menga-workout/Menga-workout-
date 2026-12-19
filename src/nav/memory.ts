// Ricorda dove eri: l'ultima pagina di ogni tab, lo scroll di ogni pagina e
// l'ultima pagina aperta (per riaprire l'app nello stesso punto).
// Tutto resta nel localStorage del telefono.

const KEY = 'menga.nav'
/** Se riapri l'app entro questo tempo, riparti dall'ultima pagina. */
export const RESUME_WINDOW_MS = 2 * 60 * 60 * 1000

type NavState = {
  last?: { path: string; at: number }
  tabs: Record<string, string>
  scroll: Record<string, number>
}

let state: NavState | undefined
const load = (): NavState => {
  if (state) return state
  try {
    const raw = localStorage.getItem(KEY)
    state = raw ? { tabs: {}, scroll: {}, ...(JSON.parse(raw) as Partial<NavState>) } : { tabs: {}, scroll: {} }
  } catch {
    state = { tabs: {}, scroll: {} }
  }
  return state
}
let saveTimer: number | undefined
const save = () => {
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(load())) } catch { /* spazio pieno: pazienza */ }
  }, 150)
}

/** Le radici delle tab. "/sfide" si apre dalla Home, quindi appartiene alla Home. */
export const tabRoots = ['/', '/schede', '/palestra', '/esercizi', '/storico', '/impostazioni']

export function tabOf(pathname: string): string | null {
  if (pathname.startsWith('/player')) return null
  if (pathname.startsWith('/sfide') || pathname.startsWith('/pancia')) return '/'
  return tabRoots.find((r) => r !== '/' && (pathname === r || pathname.startsWith(r + '/'))) ?? (pathname === '/' ? '/' : null)
}

/** Da chiamare a ogni cambio pagina (path completo di ?query). */
export function rememberPath(pathname: string, search: string) {
  const s = load()
  const path = pathname + search
  const tab = tabOf(pathname)
  if (tab) s.tabs[tab] = path
  s.last = { path, at: Date.now() }
  save()
}

/** Aggiorna l'orario dell'ultima visita (l'app è ancora aperta). */
export function touch() {
  const s = load()
  if (s.last) { s.last.at = Date.now(); save() }
}

export const lastPathOfTab = (tab: string) => load().tabs[tab] ?? tab

export function resumePath(): string | null {
  const last = load().last
  if (!last || Date.now() - last.at > RESUME_WINDOW_MS) return null
  return last.path
}

export function rememberScroll(path: string, y: number) {
  const s = load()
  if (y > 0) s.scroll[path] = Math.round(y)
  else delete s.scroll[path]
  save()
}
export const savedScroll = (path: string) => load().scroll[path] ?? 0
