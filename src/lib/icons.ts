/** Thin outline icons on a 24 x 24 grid. */
export const icons = {
  'arrow-left': '<path d="M19 12H5m6-6-6 6 6 6"/>',
  'arrow-right': '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  bookmark: '<path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  collapse:
    '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M9.5 5v14m6.5-9.5L13.5 12l2.5 2.5"/>',
  expand:
    '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M9.5 5v14m4-9.5L16 12l-2.5 2.5"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 5.5A1.5 1.5 0 0 0 13.5 4h-8A1.5 1.5 0 0 0 4 5.5v8A1.5 1.5 0 0 0 5.5 15"/>',
  edit: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.500 7.500 3 3"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
  play: '<path d="M8 5.500v13l10.500-6.500z"/>',
  reset: '<path d="M4 5v5h5"/><path d="M4.500 10a8 8 0 1 1-.4 4"/>',
  search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
  sidebar: '<rect x="3.500" y="5" width="17" height="14" rx="2"/><path d="M9.500 5v14"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="1.500"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M18.400 5.600l-1.100 1.100M6.700 17.300l-1.100 1.100"/>',
  system: '<rect x="3.500" y="5" width="17" height="11.500" rx="2"/><path d="M9 20h6"/>',
  note: '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8v.01"/>',
  terminal:
    '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="m7.5 9.5 2.500 2.500-2.500 2.500M12.500 14.500h4"/>',
  tip: '<path d="M9.500 18h5M10.500 21h3M9.500 18v-1.500c0-.8-.4-1.500-1-2a6 6 0 1 1 7 0c-.6.500-1 1.200-1 2V18"/>',
  warning: '<path d="M12 4 3 19.500h18z"/><path d="M12 10v4.500M12 17v.01"/>',
} as const;

export type IconName = keyof typeof icons;
