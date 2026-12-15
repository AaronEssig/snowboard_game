import '@fontsource/lilita-one/latin-400.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/nunito/latin-900.css';
import './style.css';
import { Game } from './game';

/** Start gescheitert: statt ewig "Loading…" sagen, woran es liegt */
function fail(label: string, text: string) {
  const l = document.getElementById('rideLabel');
  if (l) l.textContent = label;
  const n = document.getElementById('notice');
  if (n) {
    n.textContent = text;
    n.style.opacity = '1';
    n.style.transform = 'translate(-50%, 0)';
  }
}

let game: Game;
try {
  game = new Game();
} catch (e) {
  // ohne WebGL (Grafik gesperrt, sehr alter Browser) gibt es kein Bild
  fail('No 3D', 'This browser cannot show 3D graphics (WebGL is off). Try another browser or device.');
  throw e;
}
let last = performance.now();
function loop(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // __manualFrames: Bilder werden von außen einzeln weitergeschaltet (Tests, Video)
  if (!(window as unknown as { __manualFrames?: boolean }).__manualFrames) game.frame(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
game.boot().catch((e) => {
  console.error(e);
  fail('Error', 'Could not load. Reload the page.');
});

// Versionsnummer unten links im Menü
const ver = document.getElementById('menuVer');
if (ver) ver.textContent = 'v' + __APP_VERSION__.replace(/\.0$/, '');
