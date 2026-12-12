// Matte black panel with two diagonally cut corners, a hairline border and small
// amber corner brackets, like the bezel of an industrial display.
export function chamfer(W, H, c, i = 0) {
  return `M${c + i},${i} H${W - i} V${H - c - i} L${W - c - i},${H - i} H${i} V${c + i} Z`;
}

export function panel(W, H, t, { c = 26, id = 'pnl', glow = null } = {}) {
  const L = t.led;
  const glowSvg = glow
    ? `<radialGradient id="${id}G" cx="${glow[0]}" cy="${glow[1]}" r="${glow[2]}"><stop offset="0" stop-color="${L.red}" stop-opacity="0.16"/><stop offset="1" stop-color="${L.red}" stop-opacity="0"/></radialGradient>`
    : '';
  const tick = 22;
  return {
    defs: `<clipPath id="${id}C"><path d="${chamfer(W, H, c)}"/></clipPath>
  <pattern id="${id}M" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#FFFFFF" fill-opacity="0.035"/></pattern>
  ${glowSvg}`,
    back: `<g clip-path="url(#${id}C)">
  <rect width="${W}" height="${H}" fill="${t.surface}"/>
  ${glow ? `<rect width="${W}" height="${H}" fill="url(#${id}G)"/>` : ''}
  <rect width="${W}" height="${H}" fill="url(#${id}M)"/>
</g>`,
    frame: `<path d="${chamfer(W, H, c, 0.75)}" fill="none" stroke="${t.border}" stroke-width="1.5"/>
<path d="M${c + 0.75},0.75 L0.75,${c + 0.75} M${W - c - 0.75},${H - 0.75} L${W - 0.75},${H - c - 0.75}" stroke="${L.orange}" stroke-width="2" stroke-opacity="0.75"/>
<path d="M${W - tick},3 H${W - 3} V${tick} M3,${H - tick} V${H - 3} H${tick}" fill="none" stroke="${L.amber}" stroke-width="2" stroke-opacity="0.55"/>`,
  };
}
