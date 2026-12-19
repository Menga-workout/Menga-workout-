import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { rememberPath, rememberScroll, resumePath, savedScroll, touch } from './memory'

/**
 * Riapre l'app nell'ultima pagina, ricorda la pagina di ogni tab
 * e riporta lo scroll dov'era quando torni su una pagina.
 */
export function useNavMemory() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const path = pathname + search
  const pathRef = useRef(path)
  const restoring = useRef(false)

  // All'avvio sulla Home: se eri da un'altra parte poco fa, ci torni.
  const resumed = useRef(false)
  useLayoutEffect(() => {
    if (resumed.current) return
    resumed.current = true
    const target = resumePath()
    if (pathname === '/' && !search && target && target !== '/') navigate(target, { replace: true })
  }, [pathname, search, navigate])

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  }, [])

  // Salvo lo scroll della pagina corrente mentre scorri.
  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      if (restoring.current) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => rememberScroll(pathRef.current, window.scrollY))
    }
    const onHide = () => { if (document.visibilityState === 'hidden') touch() }
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onHide)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [])

  // A ogni cambio pagina: memorizzo dove sono e riporto lo scroll.
  useLayoutEffect(() => {
    pathRef.current = path
    rememberPath(pathname, search)
    const y = savedScroll(path)
    window.scrollTo(0, y)
    if (y === 0) return
    // La pagina può crescere dopo il primo disegno (immagini, liste): riprovo per poco.
    restoring.current = true
    let tries = 0
    const id = window.setInterval(() => {
      window.scrollTo(0, y)
      if (Math.abs(window.scrollY - y) < 2 || ++tries > 20) {
        window.clearInterval(id)
        restoring.current = false
      }
    }, 50)
    const stop = () => { window.clearInterval(id); restoring.current = false }
    window.addEventListener('touchstart', stop, { once: true, passive: true })
    window.addEventListener('wheel', stop, { once: true, passive: true })
    return () => {
      stop()
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('wheel', stop)
    }
  }, [path, pathname, search])
}
