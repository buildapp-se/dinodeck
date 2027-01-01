const paths = {
  deck: '<rect x="7" y="3" width="12" height="16" rx="2.5"/><path d="M4 7v11a3 3 0 0 0 3 3h8"/>',
  challenge: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
  scene: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>',
  timeline: '<path d="M2.5 12h2M7.5 12h3M13.5 12h3M19.5 12h2"/><circle cx="6" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18" cy="12" r="1.8"/>',
  heart: '<path d="M12 20.5s-8-4.8-8-11A4.5 4.5 0 0 1 12 6.6a4.5 4.5 0 0 1 8 2.9c0 6.2-8 11-8 11z"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  flip: '<rect x="2.5" y="10" width="8" height="11" rx="2"/><rect x="13.5" y="10" width="8" height="11" rx="2"/><path d="M6.5 7C8 3.5 16 3.5 17.5 7M14.5 6.5l3 .5.5-3"/>',
  next: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  print: '<path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7" rx="1"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  mirror: '<path d="M12 3v18M9 7L3 17h6zM15 7l6 10h-6z"/>',
  brush: '<path d="M20.5 3.5l-10 9 2 2 8-10.5z"/><path d="M9.5 13.5c-2.5 0-3.5 1.8-3.5 3.5 0 1.5-1 2.5-2.5 3 1 .7 2.3 1 3.5 1 3 0 5-1.8 5-4.5z"/>',
  eraser: '<path d="M13.5 4.5l6 6L10 20H7l-3.5-3.5z"/><path d="M8.5 9.5l6 6M10 20h10"/>',
  undo: '<path d="M8 5L3.5 9.5 8 14"/><path d="M4 9.5h10a5.5 5.5 0 0 1 0 11h-3"/>',
  fill: '<path d="M10.5 3.5l8 8-7 7a2 2 0 0 1-2.8 0l-5-5a2 2 0 0 1 0-2.8z"/><path d="M4 12h14M20.5 15.5s-1.7 2-1.7 3.3a1.7 1.7 0 0 0 3.4 0c0-1.3-1.7-3.3-1.7-3.3z"/>',
  run: '<circle cx="15.5" cy="4.5" r="2"/><path d="M13 9l-3 5 4 2.5-1 5M10 14l-1.5 4H4M7 12l1.5-3.5L13 9l3 3h3.5M2 7h3M2 11h2"/>',
  shower: '<path d="M4 21V7a4 4 0 0 1 8 0v1"/><path d="M7 12a5 4 0 0 1 10 0z"/><path d="M8 16v1M12 16v1M16 16v1M8 20.5v.5M12 20.5v.5M16 20.5v.5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  dots: '<circle cx="7" cy="7" r="2"/><circle cx="17" cy="7" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  stripes: '<path d="M6 4c3 4-3 12 0 16M12 4c3 4-3 12 0 16M18 4c3 4-3 12 0 16" stroke-width="3"/>',
  scales: '<path d="M3 6a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M6 12a3 3 0 0 0 6 0 3 3 0 0 0 6 0M3 18a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
} as const;

export type IconName = keyof typeof paths;
export const icon = (name: IconName): string =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
