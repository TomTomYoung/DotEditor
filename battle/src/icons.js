const paths = {
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14 M12 17h.1',
  folder: 'M2 6h8l2 2h10v12H2z M2 11h20',
  save: 'M4 3h13l4 4v14H3V3z M8 3v6h8V3 M7 21v-8h10v8',
  box: 'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7 5l9 5',
  layers: 'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
  home: 'M5 5v14 M19 5L8 12l11 7z',
  prev: 'M6 6v12 M18 5l-8 7 8 7',
  next: 'M18 6v12 M6 5l8 7-8 7',
  play: 'M6 4v16l14-8z',
  pause: 'M7 5v14M17 5v14',
  loop: 'M17 2l4 4-4 4 M21 6H7Q3 6 3 10v2 M7 22l-4-4 4-4 M3 18h14q4 0 4-4v-2',
  undo: 'M9 5L3 11l6 6 M4 11h10q7 0 7 8',
  redo: 'M15 5l6 6-6 6 M20 11H10q-7 0-7 8',
  target: 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M12 1v6M12 17v6M1 12h6M17 12h6 M12 12h.1',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  close: 'M5 5l14 14M5 19L19 5',
  wood: 'M3 21l6-6 M5 12l7 7 M8 14L18 3h3v3L11 16',
  pipe: 'M3 17L17 3a3 3 0 0 1 4 4L7 21a3 3 0 0 1-4-4z M3 17q3-3 4 4 M12 8l4 4',
  fist: 'M4 14V7a2 2 0 0 1 4 0v4-6a2 2 0 0 1 4 0v6-6a2 2 0 0 1 4 0v6-4a2 2 0 0 1 4 0v7l-4 7H8l-4-7h6l2 2',
  magic: 'M13 2l-2 9h7L8 23l2-9H4z M19 2v5 M17 4h4',
  actor: 'M15 3a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 11l4-4 5 2 2 4h5M13 9l-3 6 5 2 1 5M10 15l-3 5H2',
  fx: 'M12 2l2 7 7 3-7 2-2 8-3-8-7-2 7-3zM20 2v5M18 4h4',
  voice: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10a7 7 0 0 0 14 0M12 17v5M8 22h8',
  wind: 'M3 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3',
  impact: 'M3 10v4M7 5v14M11 2v20M15 8v8M19 5v14M22 11v2',
  stop: 'M6 4h4v16H6zM14 4h4v16h-4z',
  shake: 'M7 5h10v14H7z M3 7l-2 5 2 5M21 7l2 5-2 5',
  damage: 'M10 2L6 22M18 2l-4 20M3 8h19M2 16h19',
  eye: 'M2 12Q12-3 22 12 12 27 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  muted: 'M4 4l16 16M3 12q8 11 16 3M7 8q7-5 14 4',
  vol: 'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q7 7 0 14',
}
paths.hit = paths.target
export const icon = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="' +
  (k === 'play' ? 'currentColor' : 'none') +
  '" stroke="currentColor" stroke-width="' +
  (k === 'pause' ? 4 : 1.8) +
  '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>'
export const decorate = (el) => {
  el.classList.toggle('text', !!el.textContent)
  el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon))
}
