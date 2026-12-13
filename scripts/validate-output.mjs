#!/usr/bin/env node
/**
 * Validates generated SVG assets, snapshot integrity, and 6-section README structure.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAssetList } from './generate-dashboard.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function fail(msg) {
  console.error(`[validate] FAIL: ${msg}`);
  process.exitCode = 1;
}

export function validateSvgContent(svg, label) {
  const errors = [];
  if (!svg.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) {
    errors.push(`${label}: Missing XML declaration`);
  }
  if (!svg.includes('<svg xmlns="http://www.w3.org/2000/svg"')) {
    errors.push(`${label}: Missing SVG root element`);
  }
  if (!svg.trim().endsWith('</svg>')) {
    errors.push(`${label}: Unclosed </svg> tag`);
  }
  if (/<script\b/i.test(svg)) {
    errors.push(`${label}: Forbidden <script> element found`);
  }
  if (/on\w+\s*=/i.test(svg)) {
    errors.push(`${label}: Inline JS event handler found`);
  }
  if (/https?:\/\/fonts\./i.test(svg)) {
    errors.push(`${label}: External font dependency found`);
  }
  if (/\binfinite\b/i.test(svg)) {
    errors.push(`${label}: Continuous infinite animation found (violates one-time entrance rule)`);
  }
  if (!svg.includes('prefers-reduced-motion')) {
    errors.push(`${label}: Missing prefers-reduced-motion fallback`);
  }
  if (!svg.includes('<title') || !svg.includes('<desc')) {
    errors.push(`${label}: Missing accessible <title> or <desc>`);
  }
  const withoutComments = svg.replace(/<!--[\s\S]*?-->/g, '');
  const badAmp = withoutComments.match(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/g);
  if (badAmp) {
    errors.push(`${label}: Found ${badAmp.length} unescaped ampersand(s)`);
  }
  if (Buffer.byteLength(svg, 'utf8') > 120_000) {
    errors.push(`${label}: SVG exceeds 120 KB size budget`);
  }
  return errors;
}

function main() {
  const snapshotPath = path.join(ROOT, 'data', 'github-snapshot.json');
  const readmePath = path.join(ROOT, 'README.md');

  if (!fs.existsSync(snapshotPath)) {
    fail('Missing data/github-snapshot.json');
    return;
  }

  const snapshot = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
  const assets = buildAssetList(snapshot);

  let totalChecked = 0;
  for (const theme of ['light', 'dark']) {
    for (const item of assets) {
      const p = path.join(ROOT, 'assets', 'generated', theme, item.file);
      if (!fs.existsSync(p)) {
        fail(`Missing generated SVG: ${p}`);
        continue;
      }
      const content = fs.readFileSync(p, 'utf8');
      const errs = validateSvgContent(content, `${theme}/${item.file}`);
      for (const e of errs) fail(e);
      totalChecked++;
    }
  }

  if (!fs.existsSync(readmePath)) {
    fail('Missing README.md');
  } else {
    const md = fs.readFileSync(readmePath, 'utf8');
    const orderedMarkers = [
      'open-source.svg',
      'overview-stats.svg',
      'activity-panel.svg',
      'selected-work-header.svg',
      'work-1.svg',
      'work-2.svg',
      'work-3.svg',
      'work-4.svg',
      'languages-panel.svg',
      'about-footer.svg',
      'https://naseerpasha.me',
    ];
    let prevIdx = -1;
    for (const marker of orderedMarkers) {
      const idx = md.indexOf(marker);
      if (idx === -1) {
        fail(`README.md missing expected marker: ${marker}`);
      } else if (idx < prevIdx) {
        fail(`README.md section order violated at: ${marker}`);
      } else {
        prevIdx = idx;
      }
    }
    if (!md.includes('https://github.com/svgdotjs/svg.js/pull/1345')) {
      fail('README.md missing clickable link to svgdotjs/svg.js#1345');
    }
    if (md.includes('PavanRe001/Backend-dump') || md.includes('Gcccoadingclubfrontend')) {
      fail('README.md must feature ONLY svgdotjs/svg.js #1345 in Section 01');
    }
  }

  if (!process.exitCode) {
    console.log(`[validate] PASS: Verified ${totalChecked} SVG assets and 6-section README.md.`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
