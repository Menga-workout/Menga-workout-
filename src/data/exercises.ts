import type { Exercise, Level, Muscle } from './types'

const list: Exercise[] = [
  // Cardio
  { id: 'jumping-jack', name: 'Jumping jack', icon: '🤸', muscles: ['cardio', 'gambe'], level: 'principiante', description: 'Salta aprendo gambe e braccia, poi torna a piedi uniti con le braccia lungo i fianchi.' },
  { id: 'corsa-sul-posto', name: 'Corsa sul posto', icon: '🏃', muscles: ['cardio', 'gambe'], level: 'principiante', description: 'Corri sul posto sollevando le ginocchia, appoggiando l’avampiede e muovendo le braccia.' },
  { id: 'high-knees', name: 'Skip alto', icon: '⚡', muscles: ['cardio', 'core'], level: 'intermedio', description: 'Corsa sul posto portando le ginocchia all’altezza delle anche, ritmo veloce.' },
  { id: 'butt-kicks', name: 'Calciata dietro', icon: '🦶', muscles: ['cardio', 'gambe'], level: 'principiante', description: 'Corsa sul posto portando i talloni verso i glutei.' },
  { id: 'burpees', name: 'Burpees', icon: '🔥', muscles: ['cardio', 'petto', 'gambe'], level: 'avanzato', description: 'Accosciata, mani a terra, salta indietro in plank, piegamento, ritorna in accosciata e salta in alto.' },
  { id: 'mountain-climber', name: 'Mountain climber', icon: '⛰️', muscles: ['cardio', 'core'], level: 'intermedio', description: 'In posizione di plank alta porta alternativamente le ginocchia al petto, veloce e con il bacino fermo.' },
  { id: 'skater', name: 'Pattinatore', icon: '⛸️', muscles: ['cardio', 'gambe', 'glutei'], level: 'intermedio', description: 'Salta lateralmente da una gamba all’altra, incrociando la gamba libera dietro.' },
  // Gambe e glutei
  { id: 'squat', name: 'Squat', icon: '🦵', muscles: ['gambe', 'glutei'], level: 'principiante', description: 'Piedi alla larghezza delle spalle, scendi portando indietro il bacino, schiena dritta e talloni a terra.' },
  { id: 'jump-squat', name: 'Squat jump', icon: '🚀', muscles: ['gambe', 'glutei', 'cardio'], level: 'avanzato', description: 'Squat seguito da un salto esplosivo. Atterra morbido e ripeti.' },
  { id: 'sumo-squat', name: 'Squat sumo', icon: '🧘', muscles: ['gambe', 'glutei'], level: 'principiante', description: 'Piedi molto larghi e punte verso l’esterno, scendi tenendo il busto eretto.' },
  { id: 'affondi', name: 'Affondi alternati', icon: '🚶', muscles: ['gambe', 'glutei'], level: 'principiante', description: 'Fai un passo avanti e scendi finché entrambe le ginocchia sono a 90°, poi torna e cambia gamba.' },
  { id: 'affondi-indietro', name: 'Affondi indietro', icon: '↩️', muscles: ['gambe', 'glutei'], level: 'principiante', description: 'Come gli affondi, ma il passo va all’indietro: più facile per le ginocchia.' },
  { id: 'ponte-glutei', name: 'Ponte glutei', icon: '🌉', muscles: ['glutei', 'core'], level: 'principiante', description: 'Supino, ginocchia piegate: solleva il bacino stringendo i glutei, poi scendi lentamente.' },
  { id: 'wall-sit', name: 'Sedia al muro', icon: '🪑', muscles: ['gambe'], level: 'intermedio', description: 'Schiena al muro, scendi finché le cosce sono parallele al pavimento e resta in posizione.' },
  { id: 'calf-raise', name: 'Sollevamento polpacci', icon: '🩰', muscles: ['gambe'], level: 'principiante', description: 'In piedi, sali sulle punte e scendi lentamente.' },
  { id: 'donkey-kick', name: 'Slanci posteriori', icon: '🐴', muscles: ['glutei'], level: 'principiante', description: 'A quattro zampe, spingi una gamba piegata verso l’alto. Fai metà delle ripetizioni per lato.' },
  // Parte superiore
  { id: 'push-up', name: 'Push-up', icon: '💪', muscles: ['petto', 'braccia', 'spalle'], level: 'intermedio', description: 'Mani sotto le spalle, corpo in linea: scendi con il petto verso terra e spingi.' },
  { id: 'push-up-ginocchia', name: 'Push-up sulle ginocchia', icon: '🙌', muscles: ['petto', 'braccia'], level: 'principiante', description: 'Piegamenti con le ginocchia a terra, mantenendo il busto in linea.' },
  { id: 'push-up-larghi', name: 'Push-up larghi', icon: '👐', muscles: ['petto', 'spalle'], level: 'intermedio', description: 'Piegamenti con le mani più larghe delle spalle.' },
  { id: 'pike-push-up', name: 'Pike push-up', icon: '🔺', muscles: ['spalle', 'braccia'], level: 'avanzato', description: 'Bacino in alto a V rovesciata, piega i gomiti portando la testa verso terra.' },
  { id: 'dip-sedia', name: 'Dip su sedia', icon: '🪑', muscles: ['braccia', 'spalle'], level: 'intermedio', description: 'Mani sul bordo di una sedia stabile, scendi piegando i gomiti all’indietro e risali.' },
  { id: 'superman', name: 'Superman', icon: '🦸', muscles: ['schiena', 'glutei'], level: 'principiante', description: 'Prono, solleva insieme braccia e gambe da terra, tieni un attimo e scendi.' },
  { id: 'y-t-raise', name: 'Alzate Y-T a terra', icon: '🙆', muscles: ['schiena', 'spalle'], level: 'principiante', description: 'Prono, solleva le braccia formando una Y e poi una T, stringendo le scapole.' },
  { id: 'plank-shoulder-tap', name: 'Plank con tocco spalla', icon: '🤚', muscles: ['spalle', 'core'], level: 'intermedio', description: 'In plank alta tocca con una mano la spalla opposta, alternando, senza ruotare il bacino.' },
  // Core
  { id: 'plank', name: 'Plank', icon: '🧱', muscles: ['core', 'spalle'], level: 'principiante', description: 'Sugli avambracci, corpo in linea dalla testa ai talloni. Addome contratto, non inarcare la schiena.' },
  { id: 'plank-laterale', name: 'Plank laterale', icon: '📐', muscles: ['core'], level: 'intermedio', description: 'Su un avambraccio con il corpo di lato e il bacino alto. Metà tempo per lato.' },
  { id: 'crunch', name: 'Crunch', icon: '🌀', muscles: ['core'], level: 'principiante', description: 'Supino, ginocchia piegate: solleva le spalle da terra contraendo l’addome.' },
  { id: 'bicycle-crunch', name: 'Crunch bicicletta', icon: '🚲', muscles: ['core'], level: 'intermedio', description: 'Porta il gomito verso il ginocchio opposto alternando, come pedalando.' },
  { id: 'leg-raise', name: 'Sollevamento gambe', icon: '🦵', muscles: ['core'], level: 'intermedio', description: 'Supino, gambe tese: sollevale fino a 90° e scendi lentamente senza toccare terra.' },
  { id: 'dead-bug', name: 'Dead bug', icon: '🐞', muscles: ['core'], level: 'principiante', description: 'Supino con braccia e ginocchia in alto: estendi braccio e gamba opposti tenendo la schiena a terra.' },
  { id: 'russian-twist', name: 'Russian twist', icon: '🔄', muscles: ['core'], level: 'intermedio', description: 'Seduto con il busto inclinato indietro, ruota il busto da un lato all’altro.' },
  { id: 'reverse-crunch', name: 'Crunch inverso', icon: '🔃', muscles: ['core'], level: 'principiante', description: 'Supino, ginocchia piegate in alto: porta le ginocchia verso il petto staccando il bacino da terra, poi scendi piano.' },
  { id: 'bird-dog', name: 'Bird dog', icon: '🐕', muscles: ['core', 'schiena'], level: 'principiante', description: 'A quattro zampe, estendi braccio e gamba opposti tenendo schiena piatta e bacino fermo. Alterna i lati.' },
  { id: 'vacuum', name: 'Vacuum addominale', icon: '🎈', muscles: ['core'], level: 'principiante', description: 'In piedi o a quattro zampe: espira tutta l’aria e porta l’ombelico verso la colonna. Tieni respirando piano. Rinforza il muscolo che “contiene” la pancia.' },
  { id: 'hollow-hold', name: 'Hollow hold', icon: '🍌', muscles: ['core'], level: 'avanzato', description: 'Supino, solleva spalle e gambe tese formando una banana e tieni la posizione.' },
]

export const exercises: Record<string, Exercise> = Object.fromEntries(list.map((e) => [e.id, e]))
export const exerciseList = list

export const muscleLabels: Record<Muscle, string> = {
  gambe: 'Gambe', glutei: 'Glutei', petto: 'Petto', spalle: 'Spalle',
  braccia: 'Braccia', schiena: 'Schiena', core: 'Addome', cardio: 'Cardio',
}

export const levelLabels: Record<Level, string> = {
  principiante: 'Principiante', intermedio: 'Intermedio', avanzato: 'Avanzato',
}
