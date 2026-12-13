/**
 * Section 1 — Open Source (THE QUIET HAUNT)
 * Asymmetric editorial composition:
 *   Left:  svgdotjs/svg.js #1345 engineering contribution (primary focal point)
 *   Right: 1:1 portfolio ghost floating naturally with a restrained watery trail
 */

import {
  THEMES,
  escapeXml,
  formatDateShort,
  formatStarsCompact,
  renderPortfolioGhost,
  wrapSvg,
} from './theme.mjs';

export function renderOpenSource(snapshot, theme = 'dark') {
  const t = THEMES[theme];
  const pr = snapshot.featuredPR;
  const width = 880;
  const height = 248;

  const starsLabel = formatStarsCompact(pr.repoStars, pr.repoStarsDisplay);
  const mergedDate = formatDateShort(pr.mergedAt);
  const val = pr.validation;

  const ghost = renderPortfolioGhost({
    id: 'os-ghost',
    cx: 742,
    cy: 126,
    scale: 0.62,
    theme,
    mode: 'float',
  });

  const trailDefs = `
    ${ghost.defs}
    <linearGradient id="os-trail-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.trailColor}" stop-opacity="0"/>
      <stop offset="55%" stop-color="${t.trailColor}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${t.trailColor}" stop-opacity="0.02"/>
    </linearGradient>
    <filter id="os-water" x="-15%" y="-20%" width="130%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018 0.06" numOctaves="2" seed="7" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  `;

  const body = `
    <!-- Top editorial kicker + subtle vermilion index mark -->
    <g class="in">
      <rect x="24" y="24" width="6" height="1.5" fill="${t.accent}"/>
      <text x="38" y="28" class="kicker">OPEN SOURCE</text>
      <text x="156" y="28" class="mono" font-size="10.5" fill="${t.textMuted}">${escapeXml(pr.repo)} · #${pr.number} · ${escapeXml(starsLabel)} stars</text>
    </g>

    <!-- Restrained watery trail behind the ghost (no card, open canvas) -->
    <g class="water-trail" filter="url(#os-water)">
      <path d="M 592 142 C 632 132, 668 154, 718 140 C 742 134, 762 126, 782 132"
        fill="none" stroke="url(#os-trail-grad)" stroke-width="18" stroke-linecap="round"/>
      <path d="M 612 114 C 646 106, 680 122, 720 112"
        fill="none" stroke="url(#os-trail-grad)" stroke-width="10" stroke-linecap="round"/>
      <path d="M 624 166 C 658 158, 694 172, 734 162"
        fill="none" stroke="url(#os-trail-grad)" stroke-width="8" stroke-linecap="round"/>
    </g>

    <!-- Subtle vermilion directional spark trace echoing naseerpasha.me loader -->
    <path d="M 642 152 Q 674 146 694 134" fill="none" stroke="${t.accent}" stroke-width="1.2" stroke-linecap="round" opacity="0.55"
      style="--len:64; stroke-dasharray:64; animation: drawRule 900ms cubic-bezier(0.22,1,0.36,1) 380ms both;"/>
    <circle cx="694" cy="134" r="1.8" fill="${t.accent}" class="in" style="animation-delay:950ms"/>

    <!-- 1:1 Portfolio Ghost floating naturally on the right -->
    ${ghost.markup}

    <!-- Left Editorial Content (Primary Focal Point) -->
    <!-- Actual PR Title (tight Helvetica display tracking) -->
    <g class="reveal" style="animation-delay:80ms">
      <text x="24" y="76" class="sans" font-size="22" font-weight="500" letter-spacing="-0.025em" fill="${t.text}">Fixed timeout cancellation</text>
      <text x="24" y="102" class="sans" font-size="22" font-weight="500" letter-spacing="-0.025em" fill="${t.text}">after queue requeue</text>
    </g>

    <!-- Merged status line with animated branch-draw indicator -->
    <g class="in" style="animation-delay:180ms">
      <g transform="translate(24, 118)">
        <circle cx="3" cy="3" r="1.7" fill="none" stroke="${t.accent}" stroke-width="1.3"/>
        <circle cx="3" cy="11" r="1.7" fill="none" stroke="${t.accent}" stroke-width="1.3"/>
        <path d="M3 4.8 V9.2" fill="none" stroke="${t.accent}" stroke-width="1.3" stroke-linecap="round"
          style="--len:6; stroke-dasharray:6; animation: drawRule 420ms cubic-bezier(0.22,1,0.36,1) 220ms both;"/>
        <path d="M3 4.8 C3 7.8, 8.2 7.8, 9.6 9.2" fill="none" stroke="${t.accent}" stroke-width="1.3" stroke-linecap="round"
          style="--len:14; stroke-dasharray:14; animation: drawRule 540ms cubic-bezier(0.22,1,0.36,1) 340ms both;"/>
        <circle cx="10.4" cy="10.2" r="1.8" fill="${t.accent}" class="in" style="animation-delay:720ms"/>
      </g>
      <text x="44" y="129" class="mono" font-size="10.5" letter-spacing="0.08em" fill="${t.text}">MERGED</text>
      <text x="108" y="129" class="mono" font-size="10.5" fill="${t.textMuted}">·  ${escapeXml(mergedDate)}  ·  +${pr.additions} / -${pr.deletions} across ${pr.changedFiles} files</text>
    </g>

    <!-- Concise technical description -->
    <g class="reveal" style="animation-delay:220ms">
      <text x="24" y="160" class="sans" font-size="12.5" fill="${t.textSecondary}">Preserved queue node identity via Queue.shiftNode() and added an exception-safe</text>
      <text x="24" y="178" class="sans" font-size="12.5" fill="${t.textSecondary}">cycle sentinel so pending timeouts remain cancellable across animation frames.</text>
    </g>

    <!-- Compact author-reported validation + direct PR link cue -->
    <g class="in" style="animation-delay:320ms">
      <text x="24" y="210" class="mono" font-size="10.5" fill="${t.text}">${val.fullSuiteSpecs.toLocaleString('en-US')} specs · ${val.failures} failures · ${val.lintErrors} lint errors</text>
      <text x="292" y="210" class="sans" font-size="10.5" fill="${t.textMuted}">Author-reported PR validation</text>
      <text x="24" y="232" class="sans" font-size="11.5" font-weight="500" fill="${t.text}">Inspect pull request #${pr.number}  ↗</text>
      <line x1="24" y1="237" x2="176" y2="237" stroke="${t.accent}" stroke-width="1" opacity="0.75"/>
    </g>
  `;

  return wrapSvg({
    width,
    height,
    title: `Open Source — ${pr.repo} #${pr.number}`,
    desc: `${pr.title}. Merged ${mergedDate}. ${val.fullSuiteSpecs} specs, ${val.failures} failures, ${val.lintErrors} lint errors (author-reported).`,
    theme,
    defs: trailDefs,
    body,
  });
}
