import * as simpleIcons from 'simple-icons';

const BY_SLUG = new Map(
  Object.values(simpleIcons)
    .filter((i) => i && typeof i === 'object' && i.slug && i.path)
    .map((i) => [i.slug, i]),
);

// Returns an SVG <g> drawing the icon inside a size×size box at (x, y).
// Icons are rendered monochrome so the stack reads as one system.
export function icon(slug, { x, y, size, color, label }) {
  const data = slug ? BY_SLUG.get(slug) : null;
  if (data) {
    const s = size / 24;
    return `<path transform="translate(${x} ${y}) scale(${s})" fill="${color}" d="${data.path}"/>`;
  }
  // Fallback monogram for technologies without an official simple-icons glyph.
  const initials = label
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();
  const fs = initials.length > 2 ? size * 0.36 : size * 0.44;
  return `<g transform="translate(${x} ${y})">
  <rect x="1" y="1" width="${size - 2}" height="${size - 2}" rx="${size * 0.22}" fill="none" stroke="${color}" stroke-width="1.6"/>
  <text x="${size / 2}" y="${size / 2}" dy="0.35em" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${color}" class="mono">${initials}</text>
</g>`;
}

export function hasIcon(slug) {
  return Boolean(slug && BY_SLUG.has(slug));
}
