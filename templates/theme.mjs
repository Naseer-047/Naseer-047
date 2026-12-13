/**
 * Developer Index — Unified Design System & SVG Primitives
 * Light-first aesthetic with native dark-mode support.
 * Consistent 1.5px outline icon stroke, quiet hierarchy, one-time entrance motion.
 */

export const THEMES = {
  light: {
    name: 'light',
    bg: '#FFFFFF',
    surface: '#F7F8FA',
    text: '#17191C',
    textSecondary: '#6B7280',
    textMuted: '#9CA3AF',
    border: '#DDE1E6',
    divider: '#ECEEF2',
    accent: '#2563EB',
    accentSoft: '#EFF6FF',
    purple: '#8250DF',
    purpleSoft: '#F5F0FF',
    purpleBorder: '#DDD0FA',
    heatmap: ['#EFF1F3', '#9BE9A8', '#40C463', '#30A14E', '#216E39'],
    sparkline: '#2563EB',
  },
  dark: {
    name: 'dark',
    bg: '#0D1117',
    surface: '#161B22',
    text: '#E6EDF3',
    textSecondary: '#8B949E',
    textMuted: '#6E7681',
    border: '#30363D',
    divider: '#21262D',
    accent: '#58A6FF',
    accentSoft: '#13233A',
    purple: '#A371F7',
    purpleSoft: '#211A33',
    purpleBorder: '#42306B',
    heatmap: ['#161B22', '#0E4429', '#006D32', '#26A641', '#39D353'],
    sparkline: '#58A6FF',
  },
};

export const LANG_COLORS = {
  TypeScript: '#3178C6',
  JavaScript: '#D4A72C',
  HTML: '#D95F38',
  CSS: '#6E56CF',
  Python: '#3B76A8',
  Shell: '#5EA853',
};

export const FONT_SANS =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', Helvetica, Arial, sans-serif";
export const FONT_MONO =
  "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace";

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
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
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

export function baseStyles(t) {
  return `
    .sans { font-family: ${FONT_SANS}; }
    .mono { font-family: ${FONT_MONO}; }
    .section-kicker { font-family: ${FONT_SANS}; font-size: 11px; font-weight: 500; fill: ${t.textSecondary}; letter-spacing: 0.04em; }
    .card { fill: ${t.bg}; stroke: ${t.border}; stroke-width: 1; }
    .surface { fill: ${t.surface}; }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes riseIn {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes drawStroke {
      from { stroke-dashoffset: var(--len, 100); }
      to { stroke-dashoffset: 0; }
    }
    @keyframes growX {
      from { transform: scaleX(0); }
      to { transform: scaleX(1); }
    }
    .in { animation: fadeIn 500ms cubic-bezier(0.16, 1, 0.3, 1) both; }
    .rise { animation: riseIn 550ms cubic-bezier(0.16, 1, 0.3, 1) both; }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
      }
    }
  `;
}

export function wrapSvg({ width, height, title, desc, theme, extraStyles = '', body }) {
  const t = THEMES[theme];
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t d">
  <title id="t">${escapeXml(title)}</title>
  <desc id="d">${escapeXml(desc)}</desc>
  <style>
    ${baseStyles(t)}
    ${extraStyles}
  </style>
  ${body}
</svg>
`;
}
