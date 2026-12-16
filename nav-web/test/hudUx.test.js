import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const styleCss = fs.readFileSync(path.resolve(__dirname, '../src/style.css'), 'utf8');
const mainJs = fs.readFileSync(path.resolve(__dirname, '../src/main.js'), 'utf8');

test('Drive3D Cielo mode enforces >= 48px touch targets on primary interactive controls and >= 34px stop remove chips', () => {
  assert.match(styleCss, /body\[data-cielo-mode='true'\]\s+\.icon-btn\.small\s*\{[^}]*height:\s*48px;/);
  assert.match(styleCss, /body\[data-cielo-mode='true'\]\s+\.cat-chip\s*\{[^}]*min-height:\s*48px;/);
  assert.match(styleCss, /body\[data-cielo-mode='true'\]\s+\.along-cat-pill\s*\{[^}]*min-height:\s*48px;/);
  assert.match(styleCss, /body\[data-cielo-mode='true'\]\s+\.seg-btn\s*\{[^}]*min-height:\s*48px;/);
  assert.match(styleCss, /body\[data-cielo-mode='true'\]\s+\.stop-chip-remove\s*\{[^}]*width:\s*34px;[^}]*height:\s*34px;/);
});

test('Narrow Cielo corridors collapse Route Preview Add Stop button cleanly to Icon-Only without cropping text', () => {
  assert.match(
    styleCss,
    /body\[data-cielo-mode='true'\]\[data-cielo-corridor='narrow'\]\s+\.btn-secondary-pill\s+span\s*\{[^}]*display:\s*none;/
  );
  assert.match(
    styleCss,
    /body\[data-cielo-mode='true'\]\[data-cielo-corridor='narrow'\]\s+\.btn-secondary-pill\s*\{[^}]*width:\s*52px;[^}]*height:\s*52px;/
  );
});

test('Drive3D navigation HUD toggles imminent-turn and arrived celebration states cleanly', () => {
  assert.match(mainJs, /btnTurnCard\.classList\.toggle\('imminent'/);
  assert.match(mainJs, /btnTurnCard\.classList\.toggle\('arrived'/);
  assert.match(mainJs, /btnEndNav\.classList\.toggle\('arrived'/);
  assert.match(styleCss, /\.gmaps-turn-card\.imminent\s*\{/);
  assert.match(styleCss, /\.gmaps-turn-card\.arrived\b/);
  assert.match(styleCss, /\.end-pill-btn\.arrived\s*\{/);
  assert.match(styleCss, /\.speed-circle\.overspeed\s*\{[^}]*background:/);
});

test('Cielo bottom nav dock prevents ETA-to-icon overlap and hides native scrollbars on glass sheets', () => {
  assert.match(mainJs, /document\.body\.dataset\.cieloPill\s*=\s*usableW\s*>=\s*780\s*\?\s*'single'\s*:\s*'stacked'/);
  assert.match(styleCss, /body\[data-cielo-mode='true'\]\s+\.trip-eta-trigger\s*\{[^}]*flex-shrink:\s*0;[^}]*min-width:\s*max-content;/);
  assert.match(styleCss, /body\[data-cielo-mode='true'\]\s+\.layers-popover\s*\{[^}]*scrollbar-width:\s*none;/);
  assert.match(styleCss, /body\[data-cielo-mode='true'\]\[data-cielo-top-align='center'\]\s+\.hud-top-left\s*\{[^}]*transform:\s*none;[^}]*align-items:\s*center;/);
});

test('Palisade widescreen HUD uses right map controls rail, short-height compact cards, and optical camera offset', () => {
  const indexHtml = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
  assert.match(indexHtml, /id="map-controls-rail"/);
  assert.match(mainJs, /document\.body\.dataset\.cieloHeight\s*=\s*usableH\s*<=\s*560\s*\?\s*'short'\s*:\s*'tall'/);
  assert.match(mainJs, /leftHudOpticalBias/);
  assert.match(mainJs, /shortNavPuckLift/);
  assert.match(
    styleCss,
    /body\[data-cielo-mode='true'\]\[data-cielo-pill='stacked'\]\s+\.map-controls-rail\s+\.map-action-btn\s*\{[^}]*flex:\s*0 0 auto;[^}]*width:\s*48px;[^}]*height:\s*48px;/
  );
  assert.match(
    styleCss,
    /body\[data-cielo-mode='true'\]\[data-cielo-corridor='wide'\]\[data-cielo-height='short'\]\s+\.gmaps-turn-sub\s*\{\s*display:\s*none;\s*\}/
  );
  assert.match(
    styleCss,
    /body\[data-cielo-mode='true'\]\[data-cielo-corridor='wide'\]\s+\.speed-cluster\s*\{[^}]*flex-direction:\s*row;/
  );
});
