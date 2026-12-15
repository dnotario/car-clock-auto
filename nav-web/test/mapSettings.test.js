import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const styleCss = fs.readFileSync(path.resolve(__dirname, '../src/style.css'), 'utf8');
const indexHtml = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');

function extractRuleBlocks(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`, 'g');
  const blocks = [];
  let match;
  while ((match = regex.exec(css)) !== null) {
    blocks.push(match[1]);
  }
  return blocks;
}

test('layers-popover explicitly enables pointer-events so Cielo .hud-top-right does not swallow taps', () => {
  const baseBlocks = extractRuleBlocks(styleCss, '.layers-popover');
  assert.ok(baseBlocks.length > 0, 'Expected base .layers-popover CSS rule');
  assert.ok(
    baseBlocks.some((b) => /pointer-events\s*:\s*auto\s*;/.test(b)),
    '.layers-popover must explicitly set pointer-events: auto to override inherited pointer-events: none from .hud-top-right'
  );

  const cieloBlocks = extractRuleBlocks(styleCss, "body[data-cielo-mode='true'] .layers-popover");
  assert.ok(cieloBlocks.length > 0, 'Expected Cielo .layers-popover CSS rule');
  assert.ok(
    cieloBlocks.some((b) => /pointer-events\s*:\s*auto\s*;/.test(b)),
    "body[data-cielo-mode='true'] .layers-popover must explicitly keep pointer-events: auto"
  );
  assert.ok(
    cieloBlocks.some((b) => /left\s*:\s*auto\s*;/.test(b)),
    "body[data-cielo-mode='true'] .layers-popover must reset left: auto so mobile left inset doesn't clash with right alignment"
  );
});

test('hud-top-right stacks above hud-top-left and hud-bottom-bar and never hides Map Settings on narrow screens', () => {
  const topRightBlocks = extractRuleBlocks(styleCss, '.hud-top-right');
  assert.ok(topRightBlocks.length > 0, 'Expected .hud-top-right CSS rules');
  for (const block of topRightBlocks) {
    const zMatch = block.match(/z-index\s*:\s*(\d+)\s*;/);
    if (zMatch) {
      assert.ok(
        Number(zMatch[1]) > 30,
        `.hud-top-right z-index (${zMatch[1]}) must be > 30 so #layers-popover sits above .hud-top-left and .hud-bottom-bar`
      );
    }
  }

  assert.doesNotMatch(
    styleCss,
    /body\[data-ux-state='along-route'\]\s+\.hud-top-right\s*\{[^}]*display\s*:\s*none/,
    '.hud-top-right must not be hidden during along-route search now that it hosts #layers-popover and #toast'
  );
});

test('Map Settings popover contains all expected interactive controls', () => {
  for (const id of [
    'layers-popover',
    'btn-layers-close',
    'opt-map-standard',
    'opt-map-satellite',
    'opt-theme-day',
    'opt-theme-night',
    'mode-gps',
    'mode-auto',
    'mode-manual',
    'btn-sim-speed',
  ]) {
    assert.ok(
      indexHtml.includes(`id="${id}"`),
      `Expected #${id} inside nav-web/index.html`
    );
  }
});
