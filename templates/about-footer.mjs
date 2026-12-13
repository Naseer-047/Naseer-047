/**
 * Section 06 — About
 * Minimal footer header with subtle animated divider-line reveal.
 */

import {
  THEMES,
  escapeXml,
  wrapSvg,
} from './theme.mjs';

export function renderAboutFooter(snapshot, theme = 'light') {
  const t = THEMES[theme];
  const width = 880;
  const height = 74;
  const name = snapshot.profile?.name || 'Naseer Pasha';

  const body = `
    <!-- Subtle animated top divider line -->
    <line x1="0" y1="8" x2="${width}" y2="8" stroke="${t.border}" stroke-width="1"
      style="--len:${width}; stroke-dasharray:${width}; animation: drawStroke 700ms cubic-bezier(0.16,1,0.3,1) 60ms both;"/>

    <g class="in" style="animation-delay:180ms">
      <text x="0" y="38" class="sans" font-size="14" font-weight="600" fill="${t.text}">${escapeXml(name)}</text>
      <text x="0" y="59" class="sans" font-size="12.5" fill="${t.textSecondary}">Frontend developer exploring software systems, open source, and creative engineering.</text>
    </g>
  `;

  return wrapSvg({
    width,
    height,
    title: `About — ${name}`,
    desc: 'Frontend developer exploring software systems, open source, and creative engineering.',
    theme,
    body,
  });
}
