// Catalogo esercizi da palestra, raggruppati per schema di movimento.
// Ogni schema ha più varianti: a ogni nuovo ciclo la scheda ruota la variante,
// così gli stessi muscoli lavorano da angolazioni diverse.

export type GymMuscle =
  | 'petto' | 'dorsali' | 'spalle' | 'bicipiti' | 'tricipiti'
  | 'quadricipiti' | 'femorali' | 'glutei' | 'polpacci' | 'addome'

export const gymMuscleLabels: Record<GymMuscle, string> = {
  petto: 'Petto', dorsali: 'Dorsali', spalle: 'Spalle', bicipiti: 'Bicipiti', tricipiti: 'Tricipiti',
  quadricipiti: 'Quadricipiti', femorali: 'Femorali', glutei: 'Glutei', polpacci: 'Polpacci', addome: 'Addome',
}
export const upperMuscles: GymMuscle[] = ['petto', 'dorsali', 'spalle', 'bicipiti', 'tricipiti']
export const lowerMuscles: GymMuscle[] = ['quadricipiti', 'femorali', 'glutei', 'polpacci']
export const allGymMuscles: GymMuscle[] = [...upperMuscles, ...lowerMuscles, 'addome']

export type Pattern =
  | 'squat' | 'hinge' | 'affondo' | 'quad' | 'femorali' | 'glutei' | 'polpacci'
  | 'spinta-orizz' | 'spinta-incl' | 'spinta-vert' | 'alzate-lat' | 'trazione-vert' | 'rematore'
  | 'deltoide-post' | 'bicipiti' | 'tricipiti' | 'core'

export type GymExercise = {
  id: string
  name: string
  icon: string
  pattern: Pattern
  /** Muscolo principale e secondari: servono per contare il volume per muscolo. */
  primary: GymMuscle
  secondary: GymMuscle[]
  /** Multiarticolare: per la forza usa ripetizioni più basse. */
  compound: boolean
  /** Aumento di carico quando si completano tutte le ripetizioni (kg). 0 = corpo libero. */
  step: number
  tip: string
}

const ex = (
  id: string, name: string, icon: string, pattern: Pattern, primary: GymMuscle, secondary: GymMuscle[],
  compound: boolean, step: number, tip: string,
): GymExercise => ({ id, name, icon, pattern, primary, secondary, compound, step, tip })

export const gymExerciseList: GymExercise[] = [
  // Gambe
  ex('back-squat', 'Squat con bilanciere', '🏋️', 'squat', 'quadricipiti', ['glutei', 'addome'], true, 5, 'Bilanciere sulle spalle, scendi fino a cosce parallele, ginocchia in linea con le punte.'),
  ex('leg-press', 'Leg press', '🦵', 'squat', 'quadricipiti', ['glutei'], true, 10, 'Piedi a larghezza spalle, scendi controllato senza staccare il bacino dallo schienale.'),
  ex('goblet-squat', 'Goblet squat', '🏋️', 'squat', 'quadricipiti', ['glutei', 'addome'], true, 2, 'Manubrio al petto, busto dritto, scendi tra le ginocchia.'),
  ex('hack-squat', 'Hack squat', '🦵', 'squat', 'quadricipiti', ['glutei'], true, 5, 'Schiena aderente allo schienale, scendi profondo mantenendo i talloni giù.'),
  ex('stacco-rumeno', 'Stacco rumeno', '🏋️', 'hinge', 'femorali', ['glutei', 'dorsali'], true, 5, 'Ginocchia appena flesse, porta indietro il bacino e scendi col bilanciere vicino alle gambe.'),
  ex('stacco-terra', 'Stacco da terra', '🏋️', 'hinge', 'glutei', ['femorali', 'dorsali', 'addome'], true, 5, 'Schiena neutra, spingi il pavimento con i piedi e chiudi le anche in alto.'),
  ex('hip-thrust', 'Hip thrust', '🍑', 'hinge', 'glutei', ['femorali'], true, 5, 'Schiena sulla panca, bilanciere sulle anche, spingi in alto e stringi i glutei.'),
  ex('affondi-manubri', 'Affondi con manubri', '🚶', 'affondo', 'quadricipiti', ['glutei'], true, 2, 'Passo lungo, ginocchio posteriore verso terra, busto dritto.'),
  ex('bulgarian-split', 'Bulgarian split squat', '🚶', 'affondo', 'quadricipiti', ['glutei'], true, 2, 'Piede posteriore sulla panca, scendi in verticale sulla gamba avanti.'),
  ex('step-up', 'Step-up su panca', '🪜', 'affondo', 'glutei', ['quadricipiti'], true, 2, 'Sali spingendo col tallone della gamba sopra, scendi controllato.'),
  ex('leg-extension', 'Leg extension', '🦵', 'quad', 'quadricipiti', [], false, 2.5, 'Estendi le gambe fino in alto, tieni un secondo e scendi lento.'),
  ex('sissy-squat', 'Sissy squat assistito', '🦵', 'quad', 'quadricipiti', [], false, 0, 'Tieniti a un appoggio, ginocchia avanti e busto indietro in linea.'),
  ex('leg-curl-sdraiato', 'Leg curl sdraiato', '🦵', 'femorali', 'femorali', [], false, 2.5, 'Porta i talloni verso i glutei senza alzare il bacino.'),
  ex('leg-curl-seduto', 'Leg curl seduto', '🦵', 'femorali', 'femorali', [], false, 2.5, 'Schiena contro lo schienale, fletti fino in fondo e torna lento.'),
  ex('abductor', 'Abductor macchina', '🍑', 'glutei', 'glutei', [], false, 2.5, 'Apri le gambe con controllo, busto leggermente in avanti.'),
  ex('kickback-cavo', 'Kickback al cavo', '🍑', 'glutei', 'glutei', ['femorali'], false, 1, 'Gamba tesa indietro, stringi il gluteo senza inarcare la schiena.'),
  ex('calf-in-piedi', 'Calf raise in piedi', '🦶', 'polpacci', 'polpacci', [], false, 5, 'Sali sulle punte più in alto possibile, scendi sotto il livello del gradino.'),
  ex('calf-seduto', 'Calf raise seduto', '🦶', 'polpacci', 'polpacci', [], false, 2.5, 'Ginocchia a 90°, movimento completo e lento.'),
  // Petto
  ex('panca-piana', 'Panca piana bilanciere', '🏋️', 'spinta-orizz', 'petto', ['tricipiti', 'spalle'], true, 2.5, 'Scapole strette, bilanciere al petto basso, spingi in verticale.'),
  ex('panca-manubri', 'Panca piana manubri', '💪', 'spinta-orizz', 'petto', ['tricipiti', 'spalle'], true, 2, 'Scendi ampio sentendo l\'allungamento del petto, chiudi in alto.'),
  ex('chest-press', 'Chest press', '💪', 'spinta-orizz', 'petto', ['tricipiti'], true, 5, 'Maniglie all\'altezza del petto, spingi senza staccare le scapole.'),
  ex('panca-inclinata', 'Panca inclinata manubri', '💪', 'spinta-incl', 'petto', ['spalle', 'tricipiti'], true, 2, 'Panca a 30°, gomiti a 45° dal busto.'),
  ex('croci-cavi', 'Croci ai cavi', '🦋', 'spinta-incl', 'petto', [], false, 2.5, 'Braccia semi tese, chiudi davanti al petto come in un abbraccio.'),
  ex('dip-parallele', 'Dip alle parallele', '🤸', 'spinta-incl', 'petto', ['tricipiti', 'spalle'], true, 0, 'Busto un po\' in avanti, scendi fino a 90° di gomito.'),
  // Spalle
  ex('military-press', 'Lento avanti', '🏋️', 'spinta-vert', 'spalle', ['tricipiti'], true, 2.5, 'In piedi, glutei e addome contratti, spingi il bilanciere sopra la testa.'),
  ex('shoulder-press-manubri', 'Shoulder press manubri', '💪', 'spinta-vert', 'spalle', ['tricipiti'], true, 2, 'Seduto, manubri all\'altezza delle orecchie, spingi in alto.'),
  ex('arnold-press', 'Arnold press', '💪', 'spinta-vert', 'spalle', ['tricipiti'], true, 2, 'Parti coi palmi verso di te e ruota mentre spingi in alto.'),
  ex('alzate-laterali', 'Alzate laterali', '🙆', 'alzate-lat', 'spalle', [], false, 1, 'Gomiti appena flessi, sali fino all\'altezza delle spalle.'),
  ex('alzate-cavo', 'Alzate laterali al cavo', '🙆', 'alzate-lat', 'spalle', [], false, 1, 'Un braccio alla volta, tensione costante per tutto il movimento.'),
  ex('face-pull', 'Face pull', '🎯', 'deltoide-post', 'spalle', ['dorsali'], false, 2.5, 'Corda all\'altezza del viso, tira aprendo i gomiti in fuori.'),
  ex('reverse-fly', 'Reverse fly macchina', '🦋', 'deltoide-post', 'spalle', ['dorsali'], false, 2.5, 'Braccia quasi tese, apri dietro stringendo le scapole.'),
  // Schiena
  ex('lat-machine', 'Lat machine', '🧗', 'trazione-vert', 'dorsali', ['bicipiti'], true, 5, 'Tira la barra al petto alto portando i gomiti verso i fianchi.'),
  ex('trazioni', 'Trazioni alla sbarra', '🧗', 'trazione-vert', 'dorsali', ['bicipiti'], true, 0, 'Presa prona, sali col mento sopra la sbarra, scendi completamente.'),
  ex('lat-presa-stretta', 'Lat machine presa stretta', '🧗', 'trazione-vert', 'dorsali', ['bicipiti'], true, 5, 'Triangolo stretto, petto in fuori, tira verso lo sterno.'),
  ex('rematore-bilanciere', 'Rematore con bilanciere', '🚣', 'rematore', 'dorsali', ['bicipiti', 'spalle'], true, 2.5, 'Busto inclinato a 45°, tira il bilanciere all\'ombelico.'),
  ex('pulley', 'Pulley basso', '🚣', 'rematore', 'dorsali', ['bicipiti'], true, 5, 'Schiena dritta, tira verso l\'addome stringendo le scapole.'),
  ex('rematore-manubrio', 'Rematore manubrio', '🚣', 'rematore', 'dorsali', ['bicipiti'], true, 2, 'Una mano e un ginocchio sulla panca, tira il gomito verso il fianco.'),
  // Braccia
  ex('curl-bilanciere', 'Curl con bilanciere', '💪', 'bicipiti', 'bicipiti', [], false, 2.5, 'Gomiti fermi ai fianchi, sali senza dondolare.'),
  ex('curl-manubri', 'Curl alternato manubri', '💪', 'bicipiti', 'bicipiti', [], false, 1, 'Ruota il polso verso l\'alto mentre sali.'),
  ex('hammer-curl', 'Hammer curl', '🔨', 'bicipiti', 'bicipiti', [], false, 1, 'Presa neutra come un martello, gomiti fermi.'),
  ex('pushdown', 'Pushdown ai cavi', '💪', 'tricipiti', 'tricipiti', [], false, 2.5, 'Gomiti incollati ai fianchi, estendi fino in fondo.'),
  ex('french-press', 'French press', '💪', 'tricipiti', 'tricipiti', [], false, 2.5, 'Sdraiato, porta il bilanciere verso la fronte muovendo solo gli avambracci.'),
  ex('estensioni-sopra', 'Estensioni sopra la testa', '💪', 'tricipiti', 'tricipiti', [], false, 1, 'Manubrio dietro la testa, gomiti stretti e rivolti in alto.'),
  // Core
  ex('crunch-cavo', 'Crunch al cavo', '🧱', 'core', 'addome', [], false, 2.5, 'In ginocchio, arrotola il busto portando i gomiti verso le cosce.'),
  ex('plank-gym', 'Plank', '🧱', 'core', 'addome', [], false, 0, 'Corpo in linea da testa a talloni; conta i secondi come ripetizioni.'),
  ex('leg-raise-sbarra', 'Leg raise alla sbarra', '🧱', 'core', 'addome', [], false, 0, 'Appeso, porta le gambe in alto senza oscillare.'),
  ex('pallof-press', 'Pallof press', '🧱', 'core', 'addome', [], false, 1, 'Di fianco al cavo, spingi le mani avanti senza ruotare il busto.'),
]

export const gymExercises: Record<string, GymExercise> = Object.fromEntries(gymExerciseList.map((e) => [e.id, e]))

export const variantsOf = (p: Pattern) => gymExerciseList.filter((e) => e.pattern === p)

/** Schema di movimento consigliato per richiamare un muscolo poco allenato. */
export const patternForMuscle: Record<GymMuscle, Pattern> = {
  petto: 'spinta-incl', dorsali: 'rematore', spalle: 'alzate-lat', bicipiti: 'bicipiti', tricipiti: 'tricipiti',
  quadricipiti: 'quad', femorali: 'femorali', glutei: 'glutei', polpacci: 'polpacci', addome: 'core',
}
