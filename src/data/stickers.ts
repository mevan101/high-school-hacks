// Hand-drawn SVG stickers on a 200x200 board. Ink outlines, flat enamel fills.
const ink = '#17120f', pink = '#e3246b', teal = '#0b6b74', red = '#d42c14', yellow = '#ffc21a', orange = '#ff8a1f', paper = '#fffdf6';

const wheel = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${paper}" stroke="${ink}" stroke-width="7"/>` +
  [0, 30, 60, 90, 120, 150]
    .map((a) => {
      const c = Math.cos((a * Math.PI) / 180) * r, s = Math.sin((a * Math.PI) / 180) * r;
      return `<path d="M${(x - c).toFixed(1)} ${(y - s).toFixed(1)}L${(x + c).toFixed(1)} ${(y + s).toFixed(1)}" stroke="${ink}" stroke-width="1.6"/>`;
    })
    .join('') +
  `<circle cx="${x}" cy="${y}" r="5" fill="${red}" stroke="${ink}" stroke-width="3"/>`;

const petals = (x: number, y: number, r: number, n: number, w: number, fill: string) =>
  Array.from({ length: n }, (_, i) =>
    `<ellipse cx="${x}" cy="${y - r * 0.62}" rx="${w}" ry="${r * 0.4}" fill="${fill}" stroke="${ink}" stroke-width="3" transform="rotate(${(360 / n) * i} ${x} ${y})"/>`,
  ).join('');

export const stickers = {
  rickshaw: {
    label: 'Cycle rickshaw',
    art: `
      <path d="M44 146L70 84M70 84L112 146M98 78L112 146M70 88L100 84" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
      <path d="M72 88L64 58H48" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M84 76H112Q114 66 100 66H88Q82 68 84 76Z" fill="${red}" stroke="${ink}" stroke-width="4"/>
      <path d="M112 146H156" stroke="${ink}" stroke-width="6"/>
      <circle cx="112" cy="146" r="9" fill="${yellow}" stroke="${ink}" stroke-width="4"/>
      <path d="M116 92C104 30 150 6 188 30L192 100H164C162 76 140 70 128 92Z" fill="${pink}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M128 90C124 54 142 26 160 20M146 78C146 54 160 36 178 26M164 98C164 74 172 52 189 42" fill="none" stroke="${ink}" stroke-width="3"/>
      <path d="M118 100H194L188 132H130Z" fill="${teal}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      ${petals(158, 116, 14, 6, 4.5, yellow)}<circle cx="158" cy="116" r="4" fill="${red}"/>
      ${wheel(44, 146, 32)}${wheel(158, 146, 32)}`,
  },
  gamepad: {
    label: 'Game controller',
    art: `
      <path d="M100 58C96 40 118 42 114 22" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
      <path d="M54 58H146C176 58 188 96 190 130C192 162 164 166 148 140L138 126H62L52 140C36 166 8 162 10 130C12 96 24 58 54 58Z" fill="${teal}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M50 78H64V90H76V104H64V116H50V104H38V90H50Z" fill="${paper}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="146" cy="82" r="9" fill="${yellow}" stroke="${ink}" stroke-width="4"/><circle cx="146" cy="112" r="9" fill="${pink}" stroke="${ink}" stroke-width="4"/>
      <circle cx="129" cy="97" r="9" fill="${red}" stroke="${ink}" stroke-width="4"/><circle cx="163" cy="97" r="9" fill="${paper}" stroke="${ink}" stroke-width="4"/>
      <path d="M92 92H108" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>`,
  },
  robot: {
    label: 'Friendly robot',
    art: `
      <path d="M100 44V24M40 118L20 134M160 118L180 104" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="100" cy="20" r="10" fill="${red}" stroke="${ink}" stroke-width="5"/>
      <circle cx="18" cy="138" r="9" fill="${pink}" stroke="${ink}" stroke-width="5"/><circle cx="182" cy="100" r="9" fill="${pink}" stroke="${ink}" stroke-width="5"/>
      <path d="M72 160V184M128 160V184M60 186H84M116 186H140" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
      <path d="M58 106H142L150 162H50Z" fill="${orange}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M42 48H158V106H42Z" fill="${yellow}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="76" cy="72" r="13" fill="${paper}" stroke="${ink}" stroke-width="5"/><circle cx="124" cy="72" r="13" fill="${paper}" stroke="${ink}" stroke-width="5"/>
      <circle cx="79" cy="74" r="5" fill="${ink}"/><circle cx="127" cy="74" r="5" fill="${ink}"/>
      <path d="M82 93Q100 103 118 93" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
      <path d="M74 122H126V146H74Z" fill="${paper}" stroke="${ink}" stroke-width="4"/>
      <path d="M80 138L90 128L98 140L108 126L120 138" fill="none" stroke="${red}" stroke-width="4" stroke-linejoin="round"/>`,
  },
  photos: {
    label: 'Photo booth strip',
    art: `
      <path d="M62 8H138V192H62Z" fill="${paper}" stroke="${ink}" stroke-width="5"/>
      <path d="M70 16H130V66H70Z" fill="${pink}"/><path d="M70 72H130V122H70Z" fill="${yellow}"/><path d="M70 128H130V178H70Z" fill="${teal}"/>
      <path d="M78 66Q80 50 92 50T106 66ZM100 66Q102 52 112 52T124 66Z" fill="${ink}"/><circle cx="92" cy="38" r="10" fill="${paper}" stroke="${ink}" stroke-width="3"/><circle cx="112" cy="42" r="9" fill="${orange}" stroke="${ink}" stroke-width="3"/>
      <path d="M82 122Q84 104 100 104T118 122Z" fill="${red}"/><circle cx="100" cy="92" r="12" fill="${paper}" stroke="${ink}" stroke-width="3"/><path d="M88 90H98M102 90H112" stroke="${ink}" stroke-width="7"/><path d="M95 98Q100 102 105 98" fill="none" stroke="${ink}" stroke-width="2.5"/>
      <path d="M76 178Q78 160 90 160T104 178ZM98 178Q100 158 110 158T126 178Z" fill="${yellow}"/><circle cx="90" cy="148" r="10" fill="${orange}" stroke="${ink}" stroke-width="3"/><circle cx="112" cy="146" r="10" fill="${paper}" stroke="${ink}" stroke-width="3"/>`,
  },
  cha: {
    label: 'Glass of cha',
    art: `
      <path d="M80 44C70 32 90 26 80 12M104 44C94 32 114 26 104 12" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
      <path d="M50 56H138L126 172Q94 182 62 172Z" fill="${paper}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M56 78H132L123 166Q94 174 65 166Z" fill="${orange}"/>
      <path d="M56 78H132L131 90Q94 98 57 90Z" fill="${yellow}"/>
      <path d="M74 100L79 158M94 102V162M114 100L109 158" stroke="${paper}" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="146" cy="172" rx="34" ry="14" fill="${red}" stroke="${ink}" stroke-width="5"/><ellipse cx="146" cy="164" rx="34" ry="14" fill="${yellow}" stroke="${ink}" stroke-width="5"/>
      <path d="M130 162H134M146 158H150M158 166H162M142 168H146" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`,
  },
  flower: {
    label: 'Rickshaw-art flower',
    art: `
      <path d="M100 100C150 120 184 160 176 184C140 186 110 150 100 100C90 150 60 186 24 184C16 160 50 120 100 100Z" fill="${teal}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M116 122Q146 144 164 172M84 122Q54 144 36 172" fill="none" stroke="${yellow}" stroke-width="4" stroke-linecap="round"/>
      ${petals(100, 88, 80, 8, 21, pink)}${petals(100, 88, 50, 8, 11, yellow)}
      <circle cx="100" cy="88" r="15" fill="${red}" stroke="${ink}" stroke-width="5"/>`,
  },
};
export type StickerName = keyof typeof stickers;
