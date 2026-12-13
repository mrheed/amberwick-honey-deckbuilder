// The Amberwick palette and type: warm honey amber on dark comb-brown, with one strong colour per
// card family so a card reads at a glance even when the screen is shrunk.

export const PAL = {
  night: '#140b05',
  comb: '#2a1709',
  combLine: '#4a2a10',
  wood: '#3b2412',
  amber: '#f5a623',
  amberDeep: '#c8780e',
  honey: '#ffc94a',
  wax: '#fff0c2',
  cream: '#fff8e6',
  ink: '#1b0f06',
  sting: '#e2453c',
  stingDeep: '#8f1d18',
  waxGold: '#e8b93a',
  dance: '#25b3a0',
  danceDeep: '#0f6157',
  royal: '#9b62e0',
  royalDeep: '#4d2a86',
  leaf: '#79c357',
  leafDeep: '#2f6a1d',
  mold: '#7d8a5a',
  hp: '#e2453c',
  block: '#8fd3ff',
  venom: '#93d64a',
  muted: '#b89a72',
  white: '#ffffff',
};

/** Card family colours: frame, deep shade and the label shown on the type ribbon. */
export const FAMILY = {
  sting: { main: PAL.sting, deep: PAL.stingDeep, label: 'STING' },
  wax: { main: PAL.waxGold, deep: '#7a5510', label: 'WAX' },
  dance: { main: PAL.dance, deep: PAL.danceDeep, label: 'DANCE' },
  royal: { main: PAL.royal, deep: PAL.royalDeep, label: 'ROYAL' },
  mold: { main: PAL.mold, deep: '#3a4126', label: 'MOLD' },
};

export const FONT_DISPLAY = '"Liberation Serif", Georgia, "Times New Roman", serif';
export const FONT_UI = '"Liberation Sans", Arial, Helvetica, sans-serif';
export const FONT_NARROW = '"Liberation Sans Narrow", "Arial Narrow", "Liberation Sans", Arial, sans-serif';

export function font(size, weight = 'bold', family = FONT_UI) {
  return `${weight} ${size}px ${family}`;
}
