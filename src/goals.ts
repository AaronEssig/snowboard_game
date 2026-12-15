// Lauf-Ziele: drei zufällige Aufgaben pro Abfahrt, die mit jedem geschafften Ziel etwas schwerer werden.
// Geben Bonuspunkte und einen Grund, auch mal die Pipe, die Rails oder die XXL zu nehmen.

export type GoalKind = 'spin' | 'air' | 'grinds' | 'grindT' | 'pipeAirs' | 'xxl' | 'clean' | 'mult' | 'combo' | 'runScore' | 'speed' | 'noBail' | 'flakes';

export interface Goal {
  kind: GoalKind;
  target: number;
  text: string;
  reward: number;
  done: boolean;
  /** Fortschritt für Zähl-Ziele (z. B. 2 von 3 Rails) */
  count: number;
}

export interface LandInfo {
  degrees: number;
  air: number;
  kind: string;
  xxl: boolean;
  perfect: boolean;
}

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const REWARD = [300, 450, 650, 900, 1200];

/** Stufe 0..4 aus der Zahl der bisher geschafften Ziele. */
export const goalTier = (done: number) => Math.min(4, Math.floor(done / 5));

function make(kind: GoalKind, t: number, caps: CourseCaps): Goal {
  const pick = (a: number[]) => a[t];
  const kmh = caps.kmh ?? 0;
  let target = 0, text = '', w = 1;
  switch (kind) {
    case 'spin': target = pick([360, 540, 720, 900, 1080]); text = `Land a ${target}`; w = 1.1; break;
    // nie mehr, als der größte Kicker der heutigen Strecke sicher hergibt (siehe AIR_OF)
    case 'air': target = Math.min(pick([1.3, 1.5, 1.7, 1.9, 2.2]), caps.air ?? 9); text = `Get ${target.toFixed(1)} s of air in one jump`; break;
    case 'grinds': target = pick([2, 3, 4, 5, 6]); text = `Grind ${target} rails or boxes`; break;
    // in Metern statt Sekunden: wie lange ein Grind dauert, hängt am Tempo, und bremsen kann man nicht. Die alten Ziele
    // (1,0 bis 2,2 s) waren selbst auf der längsten Box (23 m) nur mit dem Leih-Board und nur auf Stufe 0 zu schaffen.
    case 'grindT': target = Math.min(pick([8, 10, 12, 14, 16]), railCap(caps)); text = `Grind ${target} m in one go`; break;
    case 'pipeAirs': target = pick([2, 3, 4, 5, 6]); text = `Boost ${target} airs out of a halfpipe`; break;
    case 'xxl': target = 1; text = 'Stomp the XXL kicker'; w = 1.3; break;
    case 'clean': target = pick([1, 2, 3, 4, 5]); text = target === 1 ? 'Land a clean trick' : `Land ${target} clean tricks`; break;
    case 'mult': target = pick([1.6, 1.9, 2.2, 2.5, 2.8]); text = `Build a ×${target} combo`; w = 1.1; break;
    case 'combo': target = pick([500, 900, 1500, 2400, 3600]); text = `Bank a combo worth ${fmt(target)}`; w = 1.2; break;
    case 'runScore': target = pick([2000, 3500, 5500, 8000, 11000]); text = `Score ${fmt(target)} this run`; break;
    // immer über dem Grundtempo des Boards: sonst hakt sich das Ziel am Start von selbst ab
    case 'speed': target = Math.max(pick([70, 76, 82, 88, 94]), Math.ceil((kmh + 4) / 2) * 2); text = `Hit ${target} km/h`; w = 0.8; break;
    case 'noBail': target = 1; text = 'Reach the finish without a bail'; w = 1.3; break;
    case 'flakes': target = pick([12, 20, 28, 36, 45]); text = `Collect ${target} snowflakes`; break;
  }
  return { kind, target, text, reward: Math.round((REWARD[t] * w) / 50) * 50, done: false, count: 0 };
}

/** Was die Strecke bis zum Ziel bietet: ohne Halfpipe oder XXL gibt es die Ziele dazu nicht */
export interface CourseCaps {
  pipe: boolean;
  xxl: boolean;
  /** Grundtempo des Boards in km/h (Tempo-Ziele liegen darüber) */
  kmh?: number;
  /** längstes Rail bis zum Ziel in m (das Grind-Ziel bleibt darunter) */
  rail?: number;
  /** Flugzeit in s, die der größte Kicker bis zum Ziel sicher hergibt (das Flugzeit-Ziel bleibt darunter) */
  air?: number;
}

/**
 * Flugzeit je Kicker-Größe, die mit jedem Board bei gerader Anfahrt mindestens herauskommt (gemessen über die Strecken
 * von 60 Tagen: S ab 1,10 s, M ab 1,32, L ab 1,58, XL ab 1,98; der XXL gibt mit dem Leih-Board an einzelnen Tagen nur
 * 2,16 s her, deshalb 2,1). Ändern sich die Kicker, neu messen.
 */
export const AIR_OF: Record<string, number> = { S: 1.1, M: 1.3, L: 1.5, XL: 1.9, XXL: 2.1 };

/**
 * Längster Grind in m, den die Strecke sicher hergibt: das längste Rail abzüglich 7 m. An einzelnen Tagen kommt man auf
 * die lange Box (23 m) nicht gerade zu; dann reicht das nächstkürzere Rail (gemessen über 60 Tage: immer mindestens 16,6 m).
 */
const railCap = (caps: CourseCaps) => (caps.rail === undefined ? 99 : Math.floor(caps.rail - 7));

export class RunGoals {
  list: Goal[] = [];
  onDone: (g: Goal) => void = () => {};
  private bailed = false;

  constructor(tier: number, rand: () => number, caps: CourseCaps = { pipe: true, xxl: true }) {
    const pool: GoalKind[] = ['spin', 'air', 'grinds', 'grindT', 'clean', 'mult', 'combo', 'runScore', 'speed', 'noBail', 'flakes', 'flakes'];
    if (caps.pipe) pool.push('pipeAirs');
    // kein Rail, das für das kleinste Grind-Ziel reicht: dann gibt es das Ziel nicht
    if (railCap(caps) < 8) pool.splice(pool.indexOf('grindT'), 1);
    if (tier >= 1 && caps.xxl) pool.push('xxl');
    // höchstens ein reines Punkte-Ziel, damit die drei sich unterscheiden
    const scoreKinds: GoalKind[] = ['combo', 'runScore'];
    while (this.list.length < 3 && pool.length) {
      const i = Math.floor(rand() * pool.length);
      const k = pool.splice(i, 1)[0];
      if (this.list.some((g) => g.kind === k)) continue;
      if (scoreKinds.includes(k) && this.list.some((g) => scoreKinds.includes(g.kind))) continue;
      this.list.push(make(k, tier, caps));
    }
  }

  private hit(g: Goal) {
    if (g.done) return;
    g.done = true;
    this.onDone(g);
  }

  private each(kind: GoalKind, fn: (g: Goal) => void) {
    for (const g of this.list) if (g.kind === kind && !g.done) fn(g);
  }

  land(l: LandInfo) {
    this.each('spin', (g) => l.degrees >= g.target && this.hit(g));
    this.each('air', (g) => l.air >= g.target && this.hit(g));
    this.each('xxl', (g) => l.xxl && this.hit(g));
    if (l.perfect) this.each('clean', (g) => ++g.count >= g.target && this.hit(g));
  }

  launch(kind: string) {
    if (kind === 'pipe') this.each('pipeAirs', (g) => ++g.count >= g.target && this.hit(g));
  }

  /** @param metres auf dem Rail gefahrene Strecke */
  grind(metres: number) {
    this.each('grinds', (g) => ++g.count >= g.target && this.hit(g));
    this.each('grindT', (g) => metres >= g.target && this.hit(g));
  }

  mult(m: number) {
    this.each('mult', (g) => m >= g.target - 1e-6 && this.hit(g));
  }

  bank(gain: number, runPts: number) {
    this.each('combo', (g) => gain >= g.target && this.hit(g));
    this.each('runScore', (g) => runPts >= g.target && this.hit(g));
  }

  speed(kmh: number) {
    this.each('speed', (g) => kmh >= g.target && this.hit(g));
  }

  bail() {
    this.bailed = true;
  }

  flake() {
    this.each('flakes', (g) => ++g.count >= g.target && this.hit(g));
  }

  finish() {
    if (!this.bailed) this.each('noBail', (g) => this.hit(g));
  }

  /** Kurztext für Zähl-Ziele, z. B. "2/3". */
  static progress(g: Goal) {
    if (g.done) return '';
    if (g.kind === 'grinds' || g.kind === 'pipeAirs' || g.kind === 'flakes' || (g.kind === 'clean' && g.target > 1)) return `${g.count}/${g.target}`;
    return '';
  }
}
