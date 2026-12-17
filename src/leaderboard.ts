// Bestenliste: Top 10 insgesamt, diese Woche und heute (Zeiten in UTC, Woche ab Montag).
// Mit Server (VITE_LB_URL beim Bauen gesetzt) gilt die weltweite Liste, sonst die eigenen Läufe
// auf diesem Gerät. Namen: CrazyGames-Name, wenn angemeldet (der Server prüft den Anmelde-Nachweis),
// sonst "Rider" + 4 Ziffern. Freie Namen gibt es nicht.

export type Period = 'all' | 'week' | 'day';
export interface LbRow {
  name: string;
  score: number;
  me: boolean;
  /** Kennung des Spielers (nur intern, um Ghosts ihrem Platz zuzuordnen) */
  pub?: string;
}
export interface LbView {
  rows: LbRow[];
  /** eigener Platz, wenn nicht in den Top 10 */
  me: { rank: number; score: number } | null;
  online: boolean;
}

const URL_BASE = ((import.meta.env.VITE_LB_URL as string | undefined) || '').replace(/\/+$/, '');
const KEY = 'shred-park-lb' + ((import.meta.env.VITE_SAVE_SUFFIX as string | undefined) || '');
const CACHE_MS = 45_000;

interface Store {
  pid: string;
  pub: string;
  runs: { s: number; ts: number }[];
}

/** gleiche Rechnung wie auf dem Server (server/src/worker.ts) */
export function guestName(pid: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < pid.length; i++) h = Math.imul(h ^ pid.charCodeAt(i), 0x01000193) >>> 0;
  return 'Rider' + (1000 + (h % 9000));
}

export function dayKey(ts: number) {
  return new Date(ts).toISOString().slice(0, 10);
}
export function weekKey(ts: number) {
  const d = new Date(ts);
  const back = (d.getUTCDay() + 6) % 7;
  return dayKey(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - back));
}

/** ein Ghost mit seinem Platz in der heutigen Bestenliste */
export interface GhostInfo {
  name: string;
  score: number;
  data: string;
  rank: number;
}

/**
 * Platz jedes Ghosts wie in der Tafel "Today". Die Ghosts sind die Besten der heutigen Strecke, nach Punkten geordnet
 * (der eigene mitgezählt); die Tafel zählt aber auch Läufe ohne Fahrlinie mit. Deshalb dort nachsehen; wer nicht unter
 * ihren Top 10 steht, kommt in Ghost-Reihenfolge danach. Ohne Tafel (Server antwortet nicht) gilt die Reihenfolge der Ghosts.
 */
function rankAll<T extends { pub: string; order: number }>(day: LbView | null, list: T[]): (T & { rank: number })[] {
  let next = day?.online ? day.rows.length : 0;
  return list.map((g) => {
    if (!day?.online) return { ...g, rank: g.order };
    const i = day.rows.findIndex((r) => r.pub === g.pub);
    next = i >= 0 ? next : Math.max(next + 1, g.order);
    return { ...g, rank: i >= 0 ? i + 1 : next };
  });
}

function newPid() {
  const a = new Uint8Array(15);
  crypto.getRandomValues(a);
  return 'g:' + Array.from(a, (b) => (b % 36).toString(36)).join('');
}

export class Leaderboard {
  readonly online = !!URL_BASE;
  private st: Store;
  private cgName: string | null = null;
  private cache = new Map<Period, { at: number; v: LbView }>();
  private tokenFn: () => Promise<string | null> = async () => null;

  constructor() {
    let st: Store | null = null;
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d && typeof d.pid === 'string' && /^g:[a-z0-9]{12,32}$/.test(d.pid) && Array.isArray(d.runs)) st = d;
    } catch {
      /* kein Speicher */
    }
    this.st = st ?? { pid: newPid(), pub: '', runs: [] };
    this.store();
  }

  /** CrazyGames-Konto verbinden (Name + Nachweis für den Server) */
  setUser(name: string | null, tokenFn?: () => Promise<string | null>) {
    if (name !== this.cgName) this.cache.clear();
    this.cgName = name;
    if (tokenFn) this.tokenFn = tokenFn;
  }

  get name() {
    return this.cgName || guestName(this.st.pid);
  }

  /** Lauf eintragen (Gesamtpunkte und Laufzeit in Sekunden) */
  async submit(score: number, secs: number, extra?: { course: string; ghost: string }) {
    score = Math.max(0, Math.round(score));
    if (score <= 0) return;
    const runs = this.st.runs;
    runs.push({ s: score, ts: Date.now() });
    // nur das Nötige behalten: die 10 besten insgesamt und die 10 besten dieser Woche und von heute
    runs.sort((a, b) => b.s - a.s);
    const wk = weekKey(Date.now()), dy = dayKey(Date.now());
    const keep = new Set([...runs.slice(0, 10), ...runs.filter((r) => weekKey(r.ts) === wk).slice(0, 10), ...runs.filter((r) => dayKey(r.ts) === dy).slice(0, 10)]);
    this.st.runs = runs.filter((r) => keep.has(r));
    this.store();
    this.cache.clear();
    if (!this.online) return;
    // Der Rang auf der Ergebnis-Karte wartet höchstens 8 s auf die Antwort. Die Anfrage selbst läuft weiter:
    // auf schwacher Leitung braucht der Eintrag (mit Fahrlinie) länger, und abgebrochen käme er nie an.
    await Promise.race([this.send(score, secs, extra), new Promise<void>((r) => setTimeout(r, 8000))]);
  }

  private async send(score: number, secs: number, extra?: { course: string; ghost: string }) {
    try {
      const token = this.cgName ? await this.tokenFn() : null;
      const res = await fetch(URL_BASE + '/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ pid: this.st.pid, token, score, secs: Math.round(secs * 10) / 10, v: 4, ...(extra?.ghost ? extra : {}) }),
      });
      if (!res.ok) return;
      const d = await res.json();
      if (typeof d.pub === 'string' && d.pub !== this.st.pub) {
        this.st.pub = d.pub;
        this.store();
      }
    } catch {
      /* offline: bleibt lokal */
    }
    this.cache.clear();
    this.pending.clear();
  }

  /** zuletzt geladene Fahrlinien (pub und Reihenfolge bleiben dabei, damit der Platz später neu gezählt werden kann) */
  private ghostMemo: { course: string; at: number; list: (GhostInfo & { pub: string; order: number })[] } | null = null;

  /**
   * Platz jedes Ghosts aus der Tagesliste. Liegt eine frischere Liste im Zwischenspeicher (nach jedem eigenen Lauf wird sie
   * für die Ergebnis-Karte neu geladen), gilt die: wer gerade jemanden überholt hat, sieht den Ghost gleich mit seinem neuen Platz.
   */
  private ranked(course: string, list: (GhostInfo & { pub: string; order: number })[]): GhostInfo[] {
    const hit = course.slice(0, 10) === dayKey(Date.now()) ? this.cache.get('day') : undefined;
    const v = hit && performance.now() - hit.at < CACHE_MS && hit.v.online ? hit.v : null;
    return (v ? rankAll(v, list) : list).map(({ name, score, data, rank }) => ({ name, score, data, rank }));
  }

  /** schon geladene Fahrlinien dieser Strecke, solange sie frisch sind; sonst null (dann ghosts() fragen) */
  ghostsNow(course: string) {
    const m = this.ghostMemo;
    return m && m.course === course && Date.now() - m.at < 180000 ? this.ranked(course, m.list) : null;
  }

  /** die besten Fahrlinien anderer Spieler auf dieser Tagesstrecke (ohne die eigene), mit ihrem Platz in der Tagesliste */
  async ghosts(course: string): Promise<GhostInfo[]> {
    if (!this.online) return [];
    // nicht vor jedem Lauf alles neu laden: höchstens alle 3 Minuten je Strecke
    const now = this.ghostsNow(course);
    if (now) return now;
    try {
      const ctl = new AbortController();
      const to = setTimeout(() => ctl.abort(), 8000);
      // die Tagesliste gleich mit anfragen (meist liegt sie schon im Zwischenspeicher): daraus kommt der Platz jedes Ghosts
      const today = course.slice(0, 10) === dayKey(Date.now());
      const [res, day] = await Promise.all([fetch(`${URL_BASE}/ghosts?course=${encodeURIComponent(course)}`, { signal: ctl.signal }), today ? this.view('day') : null]);
      clearTimeout(to);
      if (!res.ok) return [];
      const d = await res.json();
      const all = (d.ghosts as { name: string; score: number; pub: string; data: string }[]).map((g, i) => ({
        name: String(g.name).slice(0, 24),
        score: Number(g.score) || 0,
        pub: String(g.pub),
        data: String(g.data),
        order: i + 1,
      }));
      const list = rankAll(day, all)
        .filter((g) => !this.st.pub || g.pub !== this.st.pub)
        .slice(0, 10);
      this.ghostMemo = { course, at: Date.now(), list };
      return this.ranked(course, list);
    } catch {
      return [];
    }
  }

  /** laufende Abfragen je Zeitraum: wer gleichzeitig dieselbe Liste will, teilt sich eine Anfrage */
  private pending = new Map<Period, Promise<LbView>>();

  view(p: Period): Promise<LbView> {
    const hit = this.cache.get(p);
    if (hit && performance.now() - hit.at < CACHE_MS) return Promise.resolve(hit.v);
    let job = this.pending.get(p);
    if (!job) {
      job = this.fetchView(p).finally(() => this.pending.get(p) === job && this.pending.delete(p));
      this.pending.set(p, job);
    }
    return job;
  }

  private async fetchView(p: Period): Promise<LbView> {
    let v: LbView | null = null;
    if (this.online) {
      try {
        const q = new URLSearchParams({ period: p });
        if (this.st.pub) q.set('me', this.st.pub);
        const ctl = new AbortController();
        const to = setTimeout(() => ctl.abort(), 6000);
        const res = await fetch(`${URL_BASE}/top?${q}`, { signal: ctl.signal });
        clearTimeout(to);
        if (res.ok) {
          const d = await res.json();
          v = {
            online: true,
            rows: (d.top as { name: string; score: number; pub: string }[]).slice(0, 10).map((r) => ({
              name: String(r.name).slice(0, 24),
              score: Number(r.score) || 0,
              me: !!this.st.pub && r.pub === this.st.pub,
              pub: String(r.pub),
            })),
            me: d.me && typeof d.me.rank === 'number' ? { rank: d.me.rank, score: d.me.score } : null,
          };
        }
      } catch {
        /* Server nicht erreichbar: eigene Läufe zeigen */
      }
    }
    v ??= this.local(p);
    this.cache.set(p, { at: performance.now(), v });
    return v;
  }

  private local(p: Period): LbView {
    const now = Date.now();
    const ok = (ts: number) => (p === 'all' ? true : p === 'week' ? weekKey(ts) === weekKey(now) : dayKey(ts) === dayKey(now));
    // ein Spieler = ein Eintrag (sein bester Lauf im Zeitraum), wie auf dem Server
    const best = this.st.runs.filter((r) => ok(r.ts)).reduce((m, r) => Math.max(m, r.s), 0);
    const rows = best > 0 ? [{ name: this.name, score: best, me: true }] : [];
    return { rows, me: null, online: false };
  }

  private store() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.st));
    } catch {
      /* privater Modus */
    }
  }
}
