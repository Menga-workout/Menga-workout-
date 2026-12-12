# Menga Workout

Web app per allenarsi a casa a corpo libero: schede di esercizi, timer per lavoro e recupero, storico degli allenamenti. È una PWA: si installa sulla schermata home del telefono e funziona offline. I dati restano sul dispositivo.

## Sviluppo

```bash
npm install
npm run dev      # server locale
npm run build    # build di produzione in dist/
```

## Stack

React + TypeScript + Vite, `vite-plugin-pwa` per installazione e offline, React Router (HashRouter) per la navigazione.

## Deploy

Ogni push su `main` pubblica l'app su GitHub Pages tramite `.github/workflows/deploy.yml`.

## Roadmap MVP

1. Scheletro, navigazione e deploy ✅
2. Player con timer (lavoro/recupero, beep, vibrazione, schermo acceso) ✅
3. Libreria esercizi e schede (pronte e personalizzate) ✅
4. Storico con calendario e statistiche ✅
