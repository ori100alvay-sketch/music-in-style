/* Music in Style: native layer for the iPhone and Android app.
   Runs only inside the Capacitor shell; in a normal browser it does nothing. */
(() => {
  const C = window.Capacitor;
  if (!C || typeof C.isNativePlatform !== 'function' || !C.isNativePlatform()) return;
  const root = document.documentElement;
  root.classList.add('ms-native', 'ms-' + C.getPlatform());
  const P = C.Plugins || {};
  const safe = (fn) => { try { const r = fn(); if (r && r.catch) r.catch(() => {}); } catch (e) {} };

  // Dark status bar over the black design.
  if (P.StatusBar) safe(() => P.StatusBar.setStyle({ style: 'DARK' }));
  if (P.SplashScreen) addEventListener('load', () => safe(() => P.SplashScreen.hide()));

  // Keep the screen on while the app is open: musicians read chords on stage
  // and should not have to touch the phone between songs.
  const KA = P.KeepAwake;
  const awake = () => KA && safe(() => KA.keepAwake());
  const sleep = () => KA && safe(() => KA.allowSleep());
  awake();
  document.addEventListener('visibilitychange', () => (document.hidden ? sleep() : awake()));

  // Some web-only actions have no meaning inside the app.
  root.dataset.msApp = '1';
})();
