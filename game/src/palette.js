// The three prints: one palette each, so the two panels of a room read as two pulls of one plate
// and the three rooms still look like the same little picture house.

export const ROOMS = [
  {
    key: 'boxoffice',
    name: 'The Box Office',
    subtitle: 'Plate one · five changes',
    paper: '#f3e5c8',
    paperDeep: '#e6d3ac',
    ink: '#2b2133',
    inkSoft: '#55465f',
    accent: '#b4432c',
    accentSoft: '#d98a63',
    fibre: '#8a6b46',
    vignette: 'rgba(58,38,26,0.30)',
  },
  {
    key: 'booth',
    name: 'The Projection Booth',
    subtitle: 'Plate two · seven changes',
    paper: '#efe4ca',
    paperDeep: '#ddceaa',
    ink: '#222b34',
    inkSoft: '#4a5a63',
    accent: '#1f6f68',
    accentSoft: '#7fb3a3',
    fibre: '#7d6a45',
    vignette: 'rgba(28,44,48,0.32)',
  },
  {
    key: 'house',
    name: 'The Picture House',
    subtitle: 'Plate three · nine changes',
    paper: '#f1e2c6',
    paperDeep: '#e0cca6',
    ink: '#2a1f2e',
    inkSoft: '#584a5b',
    accent: '#8d2c47',
    accentSoft: '#c07a86',
    fibre: '#8a6a44',
    vignette: 'rgba(44,26,36,0.32)',
  },
];

// The frame the whole picture sits on: an ink wash behind the panels, warm paper, one accent rule.
export const SHELL = {
  desk: '#171310',
  deskEdge: '#241d18',
  panel: '#f6ecd6',
  panelEdge: '#0f0c0a',
  ink: '#f4e8cd',
  inkDim: '#a99a83',
  accent: '#e0a45c',
  accentDeep: '#8d2c47',
  live: '#7ec08a',
  warn: '#e0733d',
};
