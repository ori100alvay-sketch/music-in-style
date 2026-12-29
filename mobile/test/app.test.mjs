import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const www = join(root, 'www');
execFileSync(process.execPath, [join(root, 'scripts', 'sync-web.mjs')], { stdio: 'pipe' });
const html = readFileSync(join(www, 'index.html'), 'utf8');

test('the native layer is added to the page once, in the head', () => {
  assert.equal(html.split('src="native.js"').length - 1, 1);
  assert.ok(html.indexOf('native.js') < html.indexOf('</head>'));
  assert.ok(existsSync(join(www, 'native.js')) && existsSync(join(www, 'native.css')));
});

test('the page can draw under the iPhone notch and home bar', () => {
  assert.match(html, /<meta name="viewport" content="[^"]*viewport-fit=cover/);
});

test('every local script and stylesheet the page loads is in the app bundle', () => {
  const refs = [...html.matchAll(/<(?:script[^>]*\ssrc|link[^>]*\shref)="([^"]+)"/g)].map((m) => m[1])
    .filter((u) => !/^(https?:|data:|\/\/|#)/.test(u));
  assert.ok(refs.length >= 5, 'found ' + refs.length);
  for (const r of refs) assert.ok(existsSync(join(www, r.split('?')[0])), 'missing ' + r);
});

test('the instrument sound samples are bundled for offline playing', () => {
  for (const inst of ['piano', 'bass', 'drums', 'steel', 'nylon', 'strings']) {
    assert.ok(existsSync(join(www, 'snd', inst)), inst);
  }
});

test('the large separation models stay out of the app bundle', () => {
  assert.equal(existsSync(join(www, 'sep')), false);
  const big = [];
  const walk = (d) => { for (const f of execFileSync('find', [d, '-type', 'f']).toString().trim().split('\n')) if (statSync(f).size > 5 * 1024 * 1024) big.push(f); };
  walk(www);
  assert.deepEqual(big, []);
});

test('Capacitor settings name the app and point at the bundle', () => {
  const c = JSON.parse(readFileSync(join(root, 'capacitor.config.json'), 'utf8'));
  assert.equal(c.appName, 'Music in Style');
  assert.equal(c.appId, 'com.musicinstyle.app');
  assert.equal(c.webDir, 'www');
});

function runNative(capacitor) {
  const calls = [];
  const listeners = {};
  const doc = { hidden: false, documentElement: { classList: { add: (...c) => calls.push(['class', ...c]) }, dataset: {} },
    addEventListener: (e, f) => { listeners[e] = f; } };
  const plug = (name) => new Proxy({}, { get: (_, m) => (...a) => { calls.push([name, m, ...a]); return Promise.resolve(); } });
  const win = { Capacitor: capacitor && { isNativePlatform: () => true, getPlatform: () => 'ios',
    Plugins: { StatusBar: plug('StatusBar'), KeepAwake: plug('KeepAwake'), SplashScreen: plug('SplashScreen') } } };
  win.window = win;
  win.document = doc;
  win.addEventListener = (e, f) => { listeners['win:' + e] = f; };
  vm.runInNewContext(readFileSync(join(root, 'native', 'native.js'), 'utf8'), win);
  return { calls, listeners, doc };
}

test('in a normal browser the native layer does nothing', () => {
  assert.deepEqual(runNative(false).calls, []);
});

test('in the app the screen stays on while open and may sleep in the background', () => {
  const { calls, listeners, doc } = runNative(true);
  assert.ok(calls.some((c) => c[0] === 'KeepAwake' && c[1] === 'keepAwake'));
  assert.ok(calls.some((c) => c[0] === 'StatusBar' && c[1] === 'setStyle'));
  doc.hidden = true;
  listeners.visibilitychange();
  assert.deepEqual(calls.at(-1).slice(0, 2), ['KeepAwake', 'allowSleep']);
});

test('iPhone plays sound even when the silent switch is on', () => {
  const s = readFileSync(join(root, 'ios', 'App', 'App', 'AppDelegate.swift'), 'utf8');
  assert.match(s, /import AVFoundation/);
  assert.match(s, /setCategory\(\.playback/);
});

test('the app icon is a full 1024 square with no transparency, as the App Store requires', () => {
  const b = readFileSync(join(root, 'ios', 'App', 'App', 'Assets.xcassets', 'AppIcon.appiconset', 'AppIcon-512@2x.png'));
  assert.equal(b.readUInt32BE(16), 1024);
  assert.equal(b.readUInt32BE(20), 1024);
  assert.equal(b[25], 2, 'PNG colour type should be RGB without alpha');
});
