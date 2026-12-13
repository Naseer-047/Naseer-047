/**
 * Section 6 — Footer (THE QUIET HAUNT)
 * Minimal closing signature with the portfolio ghost slowly floating and fading away.
 */

import {
  THEMES,
  escapeXml,
  renderPortfolioGhost,
  wrapSvg,
} from './theme.mjs';

export function renderAboutFooter(snapshot, theme = 'dark') {
  const t = THEMES[theme];
  const width = 880;
  const height = 104;
  const name = (snapshot.profile?.name || 'Naseer Pasha').toUpperCase();

  const ghost = renderPortfolioGhost({
    id: 'ft-ghost',
    cx: 822,
    cy: 62,
    scale: 0.28,
    theme,
    mode: 'fade',
  });

  const body = `
    <line x1="24" y1="12" x2="${width - 24}" y2="12" stroke="${t.rule}" stroke-width="1"
      style="--len:${width - 48}; stroke-dasharray:${width - 48}; animation: drawRule 820ms cubic-bezier(0.22,1,0.36,1) 60ms both;"/>

    <g class="in" style="animation-delay:180ms">
      <text x="24" y="54" class="sans" font-size="14" font-weight="700" letter-spacing="-0.02em" fill="${t.text}">${escapeXml(name)}</text>
      <rect x="24" y="64" width="14" height="1.5" fill="${t.accent}"/>
      <text x="24" y="84" class="sans" font-size="11.5" fill="${t.textSecondary}">Frontend engineering · software systems · open source</text>
    </g>

    <!-- Closing ghost signature gently floating and fading -->
    ${ghost.markup}
  `;

  return wrapSvg({
    width,
    height,
    title: `Closing Signature — ${snapshot.profile?.name || 'Naseer Pasha'}`,
    desc: 'Naseer Pasha — Frontend engineering, software systems, open source.',
    theme,
    defs: ghost.defs,
    body,
  });
}
