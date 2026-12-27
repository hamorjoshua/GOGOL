const paths = {
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 2.7h.01"/>',
  book: '<path d="M5 20a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14v18H5a2.2 2.2 0 0 1 .1-4.4H19M7 3v13m3-9h6m-6 3h4"/>',
  new: '<path d="M3 4v6h6m-6 0A9 9 0 1 1 5 18"/>',
  undo: '<path d="m8 4-6 6 6 6m-6-6h12a6 6 0 0 1 0 12"/>',
  day: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h1m3 0h1m3 0h1m-9 3h1m3 0h1"/>',
  bank: '<path d="M2 8 12 2l10 6zM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20M4 18h16"/>',
  ink: '<path d="m3 21 13-13M5 19l1-8L16 2q7-1 6 5l-5 6-5 1 2 2-3 2z"/>',
  hammer: '<path d="m2 19 11-11 3 3L5 22zM6 4q5-4 10 0l6 6-4 4-6-7z"/>',
  intrigue:
    '<rect x="2" y="5" width="20" height="14" rx="1"/><path d="m3 6 9 7 9-7M3 18l6-7m6 0 6 7"/>',
  moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/>',
  medal: '<circle cx="12" cy="9" r="7"/><path d="m8 15-2 7 6-3 6 3-2-7M9 9l2 2 4-4"/>',
  next: '<path d="m5 4 8 8-8 8ZM18 4v16"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  check: '<path d="m4 13 5 5L20 6"/>',
  menu: '<path d="M4 5h16M4 12h16M4 19h16"/>',
}
export function icon(name: keyof typeof paths) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">' +
    paths[name] +
    '</svg>'
  )
}
