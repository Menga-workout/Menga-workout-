// Icone a linea per la barra di navigazione (stile del mockup).
const paths: Record<string, string> = {
  home: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  dumbbell: 'M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11',
  body: 'M12 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 9l7 1.5L19 9M12 10.5V15m0 0-3 6m3-6 3 6',
  chart: 'M3 20h18M4 16l5-5 4 3 7-7M15 7h5v5',
  kettlebell: 'M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0',
}

export default function Icon({ name, className }: { name: keyof typeof paths | string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
