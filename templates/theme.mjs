/**
 * THE QUIET HAUNT — Visual Identity & 1:1 Portfolio Ghost System
 * Directly derived from naseerpasha.me:
 *   Canvas: #000000 (dark) / #F8F5F0 (light alabaster)
 *   Ink:    #F8F5F0 (warm ivory) / #111111 (obsidian)
 *   Accent: #FF3035 (signature vermilion, used with surgical restraint)
 *   Ghost:  1:1 silhouette, radial lighting (#F8F5F0 -> #DCD9D2 -> #A8A6A2), and face anchors
 *   Motion: cubic-bezier(0.22, 1, 0.36, 1)
 */

export const THEMES = {
  dark: {
    name: 'dark',
    bg: '#000000',
    surface: '#0B0B0D',
    text: '#F8F5F0',
    textSecondary: '#A8A49D',
    textMuted: '#6E6B66',
    rule: '#242321',
    ruleStrong: '#383633',
    accent: '#FF3035',
    // Distinct 5-level editorial heatmap scale on pure black
    heatmap: ['#141416', '#363431', '#6B6760', '#B5B0A8', '#FF3035'],
    ghostStop0: '#F8F5F0',
    ghostStop1: '#DCD9D2',
    ghostStop2: '#A8A6A2',
    ghostStroke: '#F8F5F0',
    ghostStrokeOpacity: '0.28',
    ghostEye: '#141414',
    trailColor: '#F8F5F0',
  },
  light: {
    name: 'light',
    bg: '#F8F5F0',
    surface: '#F1EDE6',
    text: '#111111',
    textSecondary: '#5A5650',
    textMuted: '#8B867E',
    rule: '#DDD8CF',
    ruleStrong: '#C8C2B8',
    accent: '#FF3035',
    // Distinct 5-level editorial heatmap scale on warm alabaster
    heatmap: ['#E8E3DA', '#C8C1B6', '#8E887E', '#3A3835', '#FF3035'],
    ghostStop0: '#FFFFFF',
    ghostStop1: '#ECE8E1',
    ghostStop2: '#C8C3BA',
    ghostStroke: '#111111',
    ghostStrokeOpacity: '0.22',
    ghostEye: '#111111',
    trailColor: '#111111',
  },
};

// Restrained editorial language palette harmonized with #000000 / #F8F5F0 / #FF3035
export const LANG_COLORS = {
  dark: {
    HTML: '#D8CFC2',
    JavaScript: '#9E978D',
    TypeScript: '#FF3035',
    CSS: '#5E5A54',
    Python: '#7A8C99',
  },
  light: {
    HTML: '#1C1B19',
    JavaScript: '#6B655D',
    TypeScript: '#FF3035',
    CSS: '#A59E94',
    Python: '#4F6270',
  },
};

export const FONT_SANS =
  "'Helvetica Neue', Helvetica, Arial, -apple-system, BlinkMacSystemFont, sans-serif";
export const FONT_SERIF =
  "Georgia, 'Bodoni 72', 'Times New Roman', serif";
export const FONT_MONO =
  "ui-monospace, 'Cascadia Mono', SFMono-Regular, Menlo, Consolas, monospace";

// Exact 1:1 silhouette path extracted from naseerpasha.me (#awk-body-fill)
export const GHOST_PATH =
  'M -53 -48 C -51 -84 -30 -99 0 -99 C 30 -99 51 -84 53 -48 C 63 -50 76 -54 83 -47 C 89 -41 85 -27 76 -20 C 69 -15 62 -14 59 -12 C 66 16 74 52 80 82 C 74 92 60 85 48 89 C 34 94 18 85 0 92 C -18 85 -34 94 -48 89 C -60 85 -74 92 -80 82 C -74 52 -66 16 -59 -12 C -62 -14 -69 -15 -76 -20 C -85 -27 -89 -41 -83 -47 C -76 -54 -63 -50 -53 -48 Z';

export function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function truncate(value, maxLen) {
  const s = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (s.length <= maxLen) return s;
  return s.slice(0, Math.max(0, maxLen - 1)).trimEnd() + '…';
}

export function formatDateShort(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return `${months[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, '0')}, ${d.getUTCFullYear()}`;
}

export function formatStarsCompact(n, display) {
  if (display) return display;
  if (n === null || n === undefined) return '—';
  const num = Number(n);
  if (num >= 1000) return `${(num / 1000).toFixed(num >= 10000 ? 0 : 1)}k`;
  return String(num);
}

export function formatNumber(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—';
  return Number(n).toLocaleString('en-US');
}

export function wrapTwoLines(text, maxChars) {
  const words = String(text || '').split(/\s+/);
  let line1 = '';
  let line2 = '';
  for (const w of words) {
    if ((line1 + ' ' + w).trim().length <= maxChars && line2 === '') {
      line1 = (line1 + ' ' + w).trim();
    } else {
      line2 = (line2 + ' ' + w).trim();
    }
  }
  return [line1, truncate(line2, maxChars)];
}

/**
 * Renders the 1:1 portfolio ghost character with its radial 3D lighting gradient,
 * authentic silhouette, and expressive eyes + subtle smile.
 */
export function renderPortfolioGhost({
  id = 'qh',
  cx,
  cy,
  scale = 0.56,
  theme = 'dark',
  mode = 'float', // 'float' | 'peek' | 'fade'
}) {
  const t = THEMES[theme];
  const gradId = `${id}-mat`;
  const animClass =
    mode === 'float' ? 'ghost-float' : mode === 'peek' ? 'ghost-peek' : 'ghost-fade';

  return {
    defs: `
      <radialGradient id="${gradId}" cx="44%" cy="32%" r="64%">
        <stop offset="0%" stop-color="${t.ghostStop0}" stop-opacity="0.98"/>
        <stop offset="68%" stop-color="${t.ghostStop1}" stop-opacity="0.94"/>
        <stop offset="100%" stop-color="${t.ghostStop2}" stop-opacity="0.90"/>
      </radialGradient>
    `,
    markup: `
      <g transform="translate(${cx}, ${cy})">
        <g class="${animClass}">
          <g transform="scale(${scale})">
            <path d="${GHOST_PATH}" fill="url(#${gradId})" stroke="${t.ghostStroke}" stroke-opacity="${t.ghostStrokeOpacity}" stroke-width="1.6" stroke-linejoin="round"/>
            <!-- 1:1 facial anchors from naseerpasha.me -->
            <g class="ghost-eyes">
              <ellipse cx="-16.5" cy="-52" rx="5.6" ry="7.4" fill="${t.ghostEye}"/>
              <ellipse cx="16.5" cy="-52" rx="5.6" ry="7.4" fill="${t.ghostEye}"/>
            </g>
            <path d="M -6 -39 Q 0 -35 6 -39" fill="none" stroke="${t.ghostEye}" stroke-width="2.1" stroke-linecap="round" opacity="0.72"/>
          </g>
        </g>
      </g>
    `,
  };
}

export function baseStyles(t) {
  return `
    .sans { font-family: ${FONT_SANS}; }
    .serif { font-family: ${FONT_SERIF}; }
    .mono { font-family: ${FONT_MONO}; }
    .kicker {
      font-family: ${FONT_SANS};
      font-size: 10px;
      font-weight: 400;
      fill: ${t.textMuted};
      letter-spacing: 0.22em;
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes clipReveal {
      from { opacity: 0; transform: translateY(5px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes drawRule {
      from { stroke-dashoffset: var(--len, 880); }
      to { stroke-dashoffset: 0; }
    }
    @keyframes growX {
      from { transform: scaleX(0); }
      to { transform: scaleX(1); }
    }
    /* Natural portfolio ghost float — calm, unhurried, non-bouncing */
    @keyframes ghostFloat {
      0%, 100% { transform: translate(0px, 0px) rotate(-1.2deg); }
      50% { transform: translate(0px, -7px) rotate(1.2deg); }
    }
    @keyframes ghostPeek {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-3px); }
    }
    @keyframes ghostFade {
      0% { opacity: 0.85; transform: translateY(4px); }
      60% { opacity: 0.65; transform: translateY(-2px); }
      100% { opacity: 0.42; transform: translateY(-6px); }
    }
    @keyframes blink {
      0%, 44%, 48%, 100% { transform: scaleY(1); }
      46% { transform: scaleY(0.12); }
    }
    @keyframes trailDrift {
      0%, 100% { opacity: 0.22; transform: translateX(0px); }
      50% { opacity: 0.36; transform: translateX(-5px); }
    }
    .in { animation: fadeIn 550ms cubic-bezier(0.22, 1, 0.36, 1) both; }
    .reveal { animation: clipReveal 620ms cubic-bezier(0.22, 1, 0.36, 1) both; }
    .ghost-float { animation: ghostFloat 5.6s ease-in-out infinite; }
    .ghost-peek { animation: ghostPeek 6.2s ease-in-out infinite; }
    .ghost-fade { animation: ghostFade 6.8s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    .ghost-eyes { transform-origin: 0px -52px; animation: blink 6.5s ease-in-out infinite; }
    .water-trail { animation: trailDrift 5.6s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
      }
    }
  `;
}

export function wrapSvg({ width, height, title, desc, theme, defs = '', extraStyles = '', body }) {
  const t = THEMES[theme];
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t d">
  <title id="t">${escapeXml(title)}</title>
  <desc id="d">${escapeXml(desc)}</desc>
  ${defs ? `<defs>${defs}</defs>` : ''}
  <style>
    ${baseStyles(t)}
    ${extraStyles}
  </style>
  <rect x="0" y="0" width="${width}" height="${height}" fill="${t.bg}"/>
  ${body}
</svg>
`;
}
