// Spielablauf: oben im Menü starten, 60-Sekunden-Lauf mit Tricks bis zur Ziellinie, Auswertung, nochmal.
import * as THREE from 'three';
import { BOARDS, CRATES, CRATE_MULTI, Crate, Skin, SKINS, Rarity, RARITIES, DUPLICATE_REFUND, STARTER, skinById, BoardSkin, OutfitSkin, TrailSkin } from './config';
import { Course, HALF_W } from './world/course';
import { Kicker } from './world/features';
import { levelOf, runXp, levelReward, Reward, rewardText, bumpMission, refillMissions, missionText, missionReward, Mission, MissionKind, dailyState, dailyIndex, DAILY, RUN_PRICES, courseLength, localDay, rookieNext, rookieAt, isGolden, streakBonus } from './progress';
import { DailyBox } from './ui/daily';
import { RunGoals, Goal, goalTier, CourseCaps, AIR_OF } from './goals';
import { WorldView } from './world/view';
import { buildSky, SUN_DIR, Sky, PALETTES } from './world/sky';
import { Rider } from './rider/rider';
import { Launch, Landing } from './rider/physics';
import { IMPACT_HARD } from './rider/tricks';
import { CamRig } from './camera';
import { Spray, Trail, Streaks, SpeedBlur } from './fx/fx';
import { Input, Swipe } from './input';
import { Audio } from './audio';
import { Hud } from './ui/hud';
import { Menu, CrateResult } from './ui/menu';
import { startMenuSnow } from './ui/menufx';
import { load, save, linkCloud, cloudMoved, pauseCloud, SaveData } from './save';
import { clearThumbs, setOutfitRenderer } from './rider/boardart';
import { RiderRig } from './rider/rig';
import { Ads, BannerSize } from './ads';
import { Funnel } from './funnel';
import { Leaderboard, LbView, dayKey } from './leaderboard';
import { GhostRecorder, GhostView, GhostTrack } from './ghosts';
import { LbPanel } from './ui/lbpanel';

const $ = (id: string) => document.getElementById(id)!;
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
/** Combo läuft am Boden so lange, bis der nächste Trick kommen muss */
const COMBO_T = 2.0;
/** Multiplikator: +0,3 pro neuem Trick in der Combo, höchstens ×3 */
const MULT_STEP = 0.3;
const MULT_MAX = 3;
/** Nach so vielen Tricks wird die Combo automatisch gesichert (MAX COMBO) */
const COMBO_MAX = 8;
/** Derselbe Trick nochmal in einer Combo: weniger Punkte, zählt nicht für den Multiplikator */
const REPEAT = [1, 0.5, 0.25, 0.1];
/** Hype: gesicherte Combo-Punkte füllen die Leiste, voll = ON FIRE */
const HYPE_FILL = 7000;
const FIRE_T = 8;
const FIRE_MULT = 1.5;
const FIRE_TRAIL = [0xffd21f, 0xff8a1f, 0xff3d2e];
/** Gratis-Kiste per Werbe-Video höchstens alle 10 Minuten */
const FREE_CRATE_GAP = 10 * 60_000;
/** Punkte für einen Grind: Grundwert plus Dauer, gedeckelt */
const grindPts = (t: number) => Math.round((50 + Math.min(t, 3) * 130) / 10) * 10;

/** Tasten, mit denen gefahren wird (Pfeile, WASD, ZQSD, Leertaste) */
const PLAY_KEYS = /^(Arrow(Left|Right|Up|Down)|[wasdqz ])$/i;
/** Sekunden bis zum automatischen Ride again */
const AUTO_AGAIN = 6;
/** nach einer Anmeldung mitten im Spiel so lange warten (ms), bis die Plattform den Stand des Kontos sicher geladen hat (sie braucht höchstens 10 s) */
const AUTH_WAIT = 12_000;
/** so lange nach dem Zieleinlauf zählen Leertaste und Enter noch nicht als "Ride again" (Sekunden) */
const END_KEY_WAIT = 0.6;
/** so lange nach dem Erscheinen der Ergebnis-Karte zählt ein neu aufgesetzter Finger noch nicht (Sekunden; die Karte springt 0,42 s lang auf) */
const END_TAP_WAIT = 0.45;
/** Abfahrten pro Tag für den Tages-Bonus */
const RUN_GOAL = 5;
/** 5 Abfahrten am Tag: Flocken-Bonus (bis 5.4 eine Kiste) */
const TODAY_BONUS = 2000;

export class Game {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  course: Course;
  view: WorldView;
  sky: Sky;
  rider: Rider;
  camRig: CamRig;
  spray: Spray;
  trail: Trail;
  streaks: Streaks;
  blur: SpeedBlur;
  input: Input;
  audio = new Audio();
  hud = new Hud();
  ads = new Ads();
  lb = new Leaderboard();
  /** Tagesstrecke dieses Laufs: UTC-Tag + Welt, gleich für alle Spieler */
  private courseKey = '';
  private ghostRec = new GhostRecorder();
  private ghosts!: GhostView;
  /** Simulationszeit des Laufs (Zeitlupe zählt langsamer), Taktgeber für die Ghosts */
  private ghostT = 0;
  /** Trichter-Statistik (wo hören Spieler auf?) */
  private funnel: Funnel | null = null;
  lbPanel = new LbPanel(this.lb);
  menu: Menu;
  save: SaveData;
  state: 'menu' | 'ride' = 'menu';
  ready = false;
  t = 0;
  timeScale = 1;
  private sun: THREE.DirectionalLight;
  private hemi: THREE.HemisphereLight;
  private palette = 0;
  private combo = { pts: 0, n: 0, timer: 0, names: new Map<string, number>() };
  private slow = 0;
  private flash = 0;
  /** Hype-Leiste 0..1 und Restzeit ON FIRE */
  private hype = 0;
  private fireT = 0;
  private trailCols: number[] = [0xb9cbe0];
  private quality = 2;
  private fpsAcc = { t: 0, n: 0 };
  /** Bedienung mit dem Finger (Hinweise und Knöpfe dafür); wechselt mit dem zuletzt benutzten Eingabegerät */
  private isTouch: boolean;
  /** sparsame Grafik für Handy und Tablet */
  private lowGfx: boolean;
  private tut = { steer: false, pipe: false, ollie: false, crate: false };
  /** Luft-Tutorial: Zeitlupe, bis der gezeigte Schritt (Spin, Flip, Grab) gemacht ist; hold = kurz zuschauen */
  private introHold = false;
  private tutSlow = false;
  private tutHold = 0;
  /** Tag (lokal), an dem in dieser Sitzung zuletzt gefahren wurde: erst dann kommt der Tagesbonus */
  private rodeOn = '';
  /** Läufe in dieser Sitzung (für Werbepause und Tagesbonus-Hinweis) */
  private sessionRuns = 0;
  /** Läufe direkt hintereinander (Ride again); "Menu" setzt zurück */
  private chain = 0;
  /** Countdown bis zum automatischen "Ride again" (Sekunden), < 0 = aus */
  private autoT = -1;
  /** Spieler hat in diesem Lauf selbst etwas getan (gelenkt, gewischt, gesprungen): nur dann geht es von selbst weiter */
  private acted = false;
  /** Sitzungslauf, nach dem zuletzt eine Video-Pause kam */
  private adAtRun = 0;
  /** Luft-Tutorial: Wartezeit im aktuellen Sprung und ignorierte Sprünge */
  private tutWait = 0;
  private tutSkips = 0;
  /** Sprünge, bei denen noch gar nichts gedrückt war: die zählen (zweimal) nicht als verpasst */
  private tutIdle = 0;
  /** CrazyGames-Name des Spielers (null = Gast) */
  private user: string | null = null;
  /** An- oder Abmeldung mitten im Spiel (Zeitpunkt): der Spielstand muss neu abgeglichen werden */
  private auth: number | null = null;
  /** die Plattform wird gerade gefragt, wer spielt */
  private asking = false;
  /** Station der Belohnungs-Straße, die an der Ziellinie gutgeschrieben wurde (für die Auswertung) */
  private station: { run: number; r: Reward } | null = null;
  /** in dieser Sitzung schon gesagt: morgen wartet der Tagesbonus */
  private toldDaily = false;
  /** "hoch" kurz vor der Landung gedrückt (Spielzeit): wird direkt nach der Landung ein Sprung */
  private popBuf = -9;
  /** Stürze in diesem Lauf, weil eine Drehung nicht fertig wurde */
  private lateBails = 0;
  /** Lauf-Ziele wurden in diesem Lauf schon eingeblendet (im allerersten Lauf erst nach der ersten Combo) */
  private goalsShown = true;
  private fading = false;
  private grindPts = 0;
  private popReq = false;
  /** Wischer auf der Schanze: werden beim Absprung ausgeführt */
  private swipeBuf: { s: Swipe; t: number }[] = [];
  paused = false;
  goals = new RunGoals(0, Math.random);
  run = { pts: 0, goalPts: 0, bestTrick: '', bestTrickPts: 0, bestCombo: 0, topSpeed: 0, bails: 0, t: 0, flakes: 0, tricks: 0 };
  private flakeChain = 0;
  private flakeT = 0;
  finished = false;
  private finishT = 0;
  private endShown = false;
  /** wann der Ergebnis-Bildschirm aufging (performance.now) */
  private endAt = 0;
  /** seit die Karte steht, wurde ein Finger oder die Maus neu aufgesetzt (erst dann zählen Tipps auf ihre Knöpfe) */
  private endDown = false;
  private doubled = false;
  private lastSize: string | undefined;
  private menuTick = 0;
  /** XP beim Start des Laufs (Missionen geben unterwegs schon XP) */
  private xpAtStart = 0;
  private runMissions: Mission[] = [];
  private daily = new DailyBox();

  constructor() {
    this.save = load();
    this.initLvlPaid();
    // Vor dem SDK-Start nur eine Vermutung: grober Haupt-Zeiger = Handy oder Tablet. boot() fragt danach die Plattform.
    // Bewusst kein 'ontouchstart': das haben auch Laptops und Chromebooks mit Touchscreen.
    this.isTouch = this.lowGfx = matchMedia('(pointer: coarse)').matches;
    document.body.classList.toggle('touch', this.isTouch);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.lowGfx ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    $('app').appendChild(this.renderer.domElement);

    this.scene.background = new THREE.Color(0x9ed6ff);
    this.scene.fog = new THREE.Fog(0xd8ecff, 120, 330);
    this.hemi = new THREE.HemisphereLight(0xdfeeff, 0x8aa0c8, 1.25);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff3e2, 2.7);
    this.sun.castShadow = true;
    const sz = 26;
    Object.assign(this.sun.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz, near: 1, far: 160 });
    this.sun.shadow.mapSize.set(this.lowGfx ? 1024 : 2048, this.lowGfx ? 1024 : 2048);
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.04;
    this.scene.add(this.sun, this.sun.target);

    refillMissions(this.save);
    const w0 = (this.save.runs || 0) % PALETTES.length;
    this.course = new Course(this.dailySeed(w0), courseLength(this.save.runs, this.save.runLen));
    this.view = new WorldView(this.course, this.scene);
    this.sky = buildSky(this.scene);
    this.ghosts = new GhostView(this.scene);
    this.applyPalette(w0);
    this.loadGhosts();
    this.rider = new Rider(this.course, this.scene);
    this.camRig = new CamRig(this.course);
    this.scene.add(this.camRig.cam);
    this.view.cam = this.camRig.cam.position;
    this.spray = new Spray(this.scene);
    this.trail = new Trail(this.scene);
    this.streaks = new Streaks(this.camRig.cam);
    this.blur = new SpeedBlur(this.renderer);
    this.blur.enabled = !this.lowGfx;
    if (this.lowGfx) this.quality = 1;

    this.input = new Input($('touch-layer'));
    this.input.onThumb = (x, y, st, on) => this.hud.thumb(x, y, st, on && this.state === 'ride');
    this.input.onSwipeFx = (s, x, y) => this.hud.swipe(s, x, y);
    setOutfitRenderer((o, size) => this.outfitThumb(o, size));
    this.menu = new Menu({
      save: this.save,
      onRide: () => this.startRide(),
      onBuyBoard: (i) => this.buyBoard(i),
      onEquipSkin: (s) => this.equipSkin(s),
      onOpenCrates: (c, n, free) => this.openCrates(c, n, free),
      onOpenGift: (id) => this.openGift(id),
      onFreeCrate: () => this.freeCrate(),
      onBuyRunLen: () => this.buyRunLen(),
      onLayout: () => this.syncBanners(),
      click: () => this.audio.click(),
      deny: () => this.audio.deny(),
      tick: (p) => this.audio.tick(p),
      reveal: (r) => this.audio.reveal(r),
      changed: () => this.persist(),
    });
    startMenuSnow($('menuSnow') as HTMLCanvasElement, $('menu'));
    this.dayTick();
    setInterval(() => this.dayTick(), 15000);
    this.menu.onShow = () => {
      this.lbPanel.refresh();
      this.audio.setMusic('menu');
    };
    this.menu.onIdle = () => this.menuIdle();
    this.daily.onClaim = (double) => this.claimDaily(double);
    // Tagesbonus gleich im Menü abholen (vorher erschien er erst nach einem Lauf und einem Tipp auf "Menu")
    $('dailyChip').addEventListener('click', () => {
      const d = dailyState(this.save);
      if (this.state !== 'menu' || this.fading || !this.ready || this.menu.busy || this.daily.open || this.ads.adBusy) return;
      if (!d.ready || this.save.firstDay === d.today) return;
      this.audio.click();
      this.daily.show(d.streak, this.ads.canReward);
      this.syncBanners();
    });

    this.ads.onAdAudio = (on) => this.audio.setAdMute(on);
    this.ads.onPlatformMute = (on) => this.audio.setPlatformMute(on);
    this.ads.onNotice = (t) => this.notice(t);
    this.ads.onBusy = (on) => this.adLock(on);
    // Werbung kam dazu oder fiel weg (Adblocker erkannt, kein Video, keine Banner): Knöpfe und Banner anpassen
    this.ads.onChange = () => {
      this.syncBanners();
      if (this.ready) this.updateFreeCrate();
      const dbl = $('doubleBtn');
      if (this.endShown && !this.doubled && !this.ads.canReward) dbl.classList.add('hidden');
    };

    this.wireRider();
    this.applyLoadout();
    this.placeAtStart();

    $('pauseBtn').addEventListener('click', () => this.setPaused(true));
    $('resumeBtn').addEventListener('click', () => this.setPaused(false));
    $('restartBtn').addEventListener('click', () => {
      this.audio.click();
      this.setPaused(false);
      this.backToTop(true);
    });
    $('liftBtn').addEventListener('click', () => {
      this.audio.click();
      this.setPaused(false);
      this.backToTop();
    });
    $('runAgainBtn').addEventListener('click', () => this.rideAgain());
    // wer den Endbildschirm anfasst, will schauen: dann nicht automatisch weiter
    $('runEnd').addEventListener('pointerdown', (e) => {
      if (!(e.target as HTMLElement).closest('#runAgainBtn')) this.stopAuto();
    });
    // Tipps auf die Karte zählen erst, wenn sie steht und der Finger danach aufgesetzt wurde. Vorher drückte ein Daumen,
    // der beim Zieleinlauf noch vom Lenken auf dem Bildschirm lag, beim Loslassen den Knopf darunter ("Menu": Serie weg,
    // quer "Ride again": Karte nie gesehen). Und solange die Karte aufspringt, liegen die Knöpfe noch an anderer Stelle.
    $('runEnd').addEventListener('pointerdown', () => {
      if (performance.now() - this.endAt >= END_TAP_WAIT * 1000) this.endDown = true;
    }, true);
    $('runEnd').addEventListener('click', (e) => {
      // Enter auf dem Knopf und Aufrufe aus dem Code kommen ohne Zeiger (detail 0): die gelten immer
      if (e.detail === 0 || this.endDown) return;
      e.stopPropagation();
      e.preventDefault();
    }, true);
    $('runTopBtn').addEventListener('click', () => {
      if (this.ads.adBusy) return;
      this.audio.click();
      this.backToTop();
    });
    $('doubleBtn').addEventListener('click', () => this.doubleRun());
    $('soundBtn').addEventListener('click', () => this.toggleSound());
    $('menuSound').addEventListener('click', () => this.toggleAllAudio());
    // alte Spielstände: "Sound aus" hieß früher auch Musik aus
    if (this.save.musicOff === undefined) this.save.musicOff = !!this.save.muted;
    $('musicBtn').addEventListener('click', () => {
      this.save.musicOff = !this.save.musicOff;
      this.audio.setMusicOff(this.save.musicOff);
      this.syncSound();
      this.persist();
      this.audio.click();
    });
    $('ghostsBtn').addEventListener('click', () => {
      this.save.ghostsOff = !this.save.ghostsOff;
      $('ghostsBtn').setAttribute('aria-checked', String(!this.save.ghostsOff));
      this.persist();
      this.audio.click();
      this.loadGhosts();
    });
    $('ghostsBtn').setAttribute('aria-checked', String(!this.save.ghostsOff));
    this.audio.musicOff = !!this.save.musicOff;
    this.syncSound();
    this.audio.muted = this.save.muted;
    // Tab verlassen: beim Fahren automatisch pausieren
    document.addEventListener('visibilitychange', () => {
      this.audio.setHidden(document.hidden);
      if (document.hidden && this.state === 'ride') this.setPaused(true);
    });
    // anderes Fenster oder Klick neben das Spiel: die Tasten kommen nicht mehr an, also auch pausieren
    window.addEventListener('blur', () => this.state === 'ride' && this.setPaused(true));
    // Rechtsklick beim Fahren: kein Browser-Menü über dem laufenden Spiel
    window.addEventListener('contextmenu', (e) => this.state === 'ride' && e.preventDefault());
    // Ton freischalten: iOS und Android zählen bei Fingern erst das Loslassen als Geste (touchend, click), nicht das Auflegen
    const unlock = () => this.audio.unlock();
    for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(ev, unlock);
    window.addEventListener('keydown', (e) => {
      // wer Tasten benutzt, bekommt Tasten-Hinweise (auch nach einem Tipp auf den Touchscreen des Laptops)
      if (this.isTouch && PLAY_KEYS.test(e.key)) this.setTouch(false);
      if ((e.key === 'Escape' || e.key === 'p' || e.key === 'P') && this.state === 'ride' && !this.fading && !this.finished) this.setPaused(!this.paused);
      if (this.endShown && !e.repeat) this.endKey(e);
      // (eine gehaltene Taste startet nichts: wer auf dem Ergebnis "Menu" mit der Leertaste drückt und sie hält, will ins Menü)
      if (!e.repeat && (e.key === 'Enter' || e.key === ' ') && this.state === 'menu' && this.ready && !this.menu.busy && !this.daily.open && !this.ads.adBusy && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        this.startRide();
      }
    });
    $('touch-layer').addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') this.setTouch(true);
    });

    window.addEventListener('resize', () => {
      this.resize();
      this.syncBanners();
    });
    this.resize();
    this.expose();
  }

  /** Hinweise und Bedien-Elemente für Finger oder für Tastatur zeigen */
  private setTouch(on: boolean) {
    if (on === this.isTouch) return;
    this.isTouch = on;
    document.body.classList.toggle('touch', on);
  }

  /** Grafik sparsam (Handy, Tablet) oder voll (Rechner) */
  private setGfx(low: boolean) {
    if (low === this.lowGfx) return;
    this.lowGfx = low;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, low ? 1.5 : 2));
    this.sun.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048);
    this.sun.shadow.map?.dispose();
    this.sun.shadow.map = null;
    this.blur.enabled = !low;
    this.quality = low ? 1 : 2;
    this.resize();
  }

  private toggleSound() {
    this.save.muted = !this.save.muted;
    this.audio.setMuted(this.save.muted);
    this.syncSound();
    this.persist();
    this.audio.click();
  }

  /** Lautsprecher im Menü: alles (Geräusche + Musik) aus oder wieder an */
  private toggleAllAudio() {
    const allOff = this.save.muted && !!this.save.musicOff;
    this.save.muted = !allOff;
    this.save.musicOff = !allOff;
    this.audio.setMuted(this.save.muted);
    this.audio.setMusicOff(this.save.musicOff);
    this.syncSound();
    this.persist();
    this.audio.click();
  }

  private syncSound() {
    const allOff = this.save.muted && !!this.save.musicOff;
    $('soundBtn').setAttribute('aria-checked', String(!this.save.muted));
    $('musicBtn').setAttribute('aria-checked', String(!this.save.musicOff));
    $('menuSound').classList.toggle('off', allOff);
    $('menuSound').setAttribute('aria-label', allOff ? 'Sound on' : 'Sound off');
  }

  /**
   * Video angefragt oder läuft: bis es vorbei ist (adFinished oder adError), lässt sich nichts anklicken
   * oder per Taste auslösen. Sonst könnte unter der Werbung schon der nächste Lauf starten.
   * Startet ein Video erst, nachdem die Anfrage schon als gescheitert galt (Ads.adGuard), kann schon wieder
   * gefahren werden: dann hält die Fahrt an, und nach dem Video wartet das Pausenmenü.
   */
  private adLock(on: boolean) {
    document.body.classList.toggle('ad-wait', on);
    for (const id of ['menu', 'runEnd', 'panel', 'crate', 'daily', 'pause']) $(id).inert = on;
    this.syncBanners();
    if (on) return this.setPaused(true);
    if (this.paused) ($('resumeBtn') as HTMLButtonElement).focus({ preventScroll: true });
    else if (this.endShown && !this.fading) ($('runAgainBtn') as HTMLButtonElement).focus({ preventScroll: true });
  }

  /** kurze Meldung unten in der Mitte */
  notice(text: string) {
    const n = $('notice');
    n.textContent = text;
    n.classList.remove('on');
    void n.offsetWidth;
    n.classList.add('on');
  }

  private thumb: { scene: THREE.Scene; cam: THREE.PerspectiveCamera; rig: RiderRig; rt: THREE.WebGLRenderTarget } | null = null;

  /** Outfit-Vorschau: die echte Figur, schräg von vorn, mit durchsichtigem Hintergrund. */
  private outfitThumb(o: OutfitSkin, size: number): string | null {
    try {
      const S = size * 2;
      if (!this.thumb) {
        const scene = new THREE.Scene();
        scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x8a96bd, 1.5));
        const key = new THREE.DirectionalLight(0xffffff, 2.6);
        key.position.set(-2, 3, 2.5);
        scene.add(key);
        const rig = new RiderRig();
        rig.update(1, { mode: 'stand', grab: null, grabW: 0, charge: 0, lean: 0, speed: 0 });
        rig.root.rotation.y = 0.35;
        scene.add(rig.root);
        const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
        cam.position.set(-3.4, 0.85, 1.9);
        cam.lookAt(0, 0.22, 0);
        const rt = new THREE.WebGLRenderTarget(S, S);
        rt.texture.colorSpace = THREE.SRGBColorSpace;
        this.thumb = { scene, cam, rig, rt };
      }
      const t = this.thumb;
      if (t.rt.width !== S) t.rt.setSize(S, S);
      t.rig.setOutfit(o);
      const r = this.renderer;
      const prevTarget = r.getRenderTarget();
      const prevColor = r.getClearColor(new THREE.Color());
      const prevAlpha = r.getClearAlpha();
      r.setRenderTarget(t.rt);
      r.setClearColor(0x000000, 0);
      r.clear();
      r.render(t.scene, t.cam);
      const buf = new Uint8Array(S * S * 4);
      r.readRenderTargetPixels(t.rt, 0, 0, S, S, buf);
      r.setRenderTarget(prevTarget);
      r.setClearColor(prevColor, prevAlpha);
      const big = document.createElement('canvas');
      big.width = big.height = S;
      const img = big.getContext('2d')!.createImageData(S, S);
      for (let y = 0; y < S; y++) img.data.set(buf.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4);
      big.getContext('2d')!.putImageData(img, 0, 0);
      const cv = document.createElement('canvas');
      cv.width = cv.height = size;
      const ctx = cv.getContext('2d')!;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(big, 0, 0, size, size);
      return cv.toDataURL();
    } catch {
      return null;
    }
  }

  private applyPalette(i: number) {
    const p = PALETTES[i];
    this.palette = i;
    this.sky.setPalette(p);
    this.view.setTheme(p);
    this.hemi.color.setHex(p.hemiSky);
    this.hemi.groundColor.setHex(p.hemiGround);
    this.hemi.intensity = p.hemiI;
    this.sun.color.setHex(p.sun);
    this.sun.intensity = p.sunI;
    const fog = this.scene.fog as THREE.Fog;
    fog.color.setHex(p.fog);
    fog.near = p.fogNear;
    fog.far = p.fogFar;
    (this.scene.background as THREE.Color).setHex(p.horizon);
  }

  /** Eine Tagesstrecke für alle Spieler; die Welt (Farben) wechselt nur optisch */
  private dailySeed(_world: number) {
    // Vorschau-Build mit Testspielern: immer die Strecke, auf der sie aufgenommen wurden
    this.courseKey = DEMO_GHOSTS ? DEMO_COURSE : `${dayKey(Date.now())}:0`;
    let h = 0x811c9dc5;
    for (let i = 0; i < this.courseKey.length; i++) h = Math.imul(h ^ this.courseKey.charCodeAt(i), 0x01000193) >>> 0;
    return h & 0x7fffffff;
  }

  /** Ghosts für die aktuelle Tagesstrecke: der eigene letzte Lauf hier und die besten anderen */
  private async loadGhosts() {
    const key = this.courseKey;
    const tracks: GhostTrack[] = [];
    const own = ownGhosts()[key];
    if (own) tracks.push({ name: 'You', score: own.s, me: true, data: own.d });
    // im allerersten Lauf fährt niemand mit (siehe frame): dann auch nichts laden und nichts bauen
    const others = this.save.ghostsOff || this.save.runs === 0 ? [] : this.lb.ghostsNow(key);
    this.ghosts.set(others ? [...tracks, ...others.map((o) => ({ ...o, me: false }))] : tracks);
    this.hud.setGhostDots(this.ghosts.dots);
    if (others) return;
    const got = DEMO_GHOSTS ? await demoGhosts() : await this.lb.ghosts(key);
    if (key !== this.courseKey || !got.length || this.save.ghostsOff) return;
    this.ghosts.set([...tracks, ...got.map((o) => ({ ...o, me: false }))]);
    this.hud.setGhostDots(this.ghosts.dots);
  }

  async boot() {
    // Bis der Spielstand mit dem Konto abgeglichen ist, nimmt das Menü nichts an: ein Kauf in dieser Zeit
    // landete sonst im Stand dessen, der hier zuletzt gespielt hat (Play wartet ohnehin auf "ready")
    $('menu').inert = true;
    let user: string | null = null;
    try {
      await this.ads.init();
      this.ads.loadingStart();
      // Gerät laut Plattform (CrazyGames verlangt das statt einer Touch-Erkennung): Handy und Tablet = Finger und sparsame Grafik
      const dev = this.ads.device;
      if (dev) {
        this.setTouch(dev !== 'desktop');
        this.setGfx(dev !== 'desktop');
      }
      user = await this.ads.userName();
      this.user = user;
      // Spielstand am CrazyGames-Konto: wer auf einem anderen Gerät weiter ist, spielt hier dort weiter
      const store = this.ads.data;
      if (store) {
        const s = linkCloud(this.save, store, user);
        if (s) this.adoptSave(s);
        this.persist();
      }
    } finally {
      $('menu').inert = false;
    }
    // Level, das eine Mission mitten in einem nie beendeten Lauf gebracht hat (Tab geschlossen): jetzt nachzahlen
    this.payLevels();
    this.funnel = new Funnel(this.save.runs > 0);
    // CrazyGames-Name für die Bestenliste (Gäste: "Rider" + Ziffern)
    this.lb.setUser(user, () => this.ads.userToken());
    this.ads.onAuth((name) => {
      this.lb.setUser(name);
      this.lbPanel.refresh();
      // Die Plattform tauscht jetzt ihren Speicher gegen den des Kontos aus. Bis zum neuen Abgleich geht nichts
      // dorthin: sonst überschriebe das nächste Speichern den Stand des Kontos mit dem des Gastes.
      this.user = name;
      this.auth = performance.now();
      pauseCloud();
      setTimeout(() => this.relinkIdle(), AUTH_WAIT + 200);
    });
    try {
      await Promise.race([
        Promise.all([document.fonts.load("400 40px 'Lilita One'"), document.fonts.load("900 20px 'Nunito'"), document.fonts.load("800 20px 'Nunito'")]),
        new Promise((r) => setTimeout(r, 2500)),
      ]);
    } catch {
      /* Schrift fehlt: Ersatzschrift */
    }
    clearThumbs();
    this.view.refreshSigns();
    this.applyLoadout();
    // Welt um den Start fertig bauen
    let guard = 0;
    while (!this.view.ready(this.rider.pos.z) && guard++ < 80) this.view.update(this.rider.pos.z, 6);
    this.renderer.compile(this.scene, this.camRig.cam);
    this.ready = true;
    this.ads.loadingStop();
    this.menu.setReady(true);
    // allererster Start: kein Menü, gleich an den Start; ein Tipp oder eine Taste fährt los
    if (this.save.runs === 0 && (this.save.tutAir & 7) !== 7) this.introGate();
    else this.menu.show(true);
    this.syncBanners();
  }

  /**
   * An- oder Abmeldung mitten im Spiel: Spielstand neu mit der Plattform abgleichen (gleiche Regeln wie beim Laden).
   * Nur in ruhigen Momenten: im Menü ohne offenes Fenster oder hinter der Blende, nie während einer Fahrt.
   */
  private relink() {
    const store = this.ads.data;
    if (!store || this.asking) return;
    const moved = cloudMoved();
    if (this.auth === null) {
      if (!moved) return;
      // Speicher getauscht, aber (noch) keine Anmeldung gemeldet: erst fragen, wer jetzt spielt
      pauseCloud();
      this.asking = true;
      void this.ads.userName().then((name) => {
        this.user = name;
        this.auth = -Infinity;
        this.asking = false;
        this.relinkIdle();
      });
      return;
    }
    // die Plattform lädt den Stand des Kontos erst nach (bis zu 10 s): vorher sähe der Abgleich noch den alten
    if (!moved && performance.now() - this.auth < AUTH_WAIT) return;
    this.auth = null;
    // der bisherige Stand bleibt unter seinem bisherigen Namen auf dem Gerät liegen
    this.persist();
    const s = linkCloud(this.save, store, this.user);
    if (s) {
      this.adoptSave(s);
      this.payLevels();
    }
    this.persist();
  }

  private relinkIdle() {
    if (this.state === 'menu' && this.ready && !this.fading && !this.menu.busy && !this.daily.open && !this.ads.adBusy) this.relink();
  }

  /**
   * Mit einem anderen Spielstand weitermachen (Stand aus dem Konto: beim Laden vor dem ersten Bild, oder nach einer
   * Anmeldung mitten im Spiel). Das Objekt bleibt dasselbe, weil Menü und Fenster daran hängen.
   */
  private adoptSave(s: SaveData) {
    const cur = this.save as unknown as Record<string, unknown>;
    for (const k of Object.keys(cur)) delete cur[k];
    Object.assign(this.save, s);
    if (this.save.musicOff === undefined) this.save.musicOff = !!this.save.muted;
    this.initLvlPaid();
    refillMissions(this.save);
    // (über die Setter: nach einer Anmeldung mitten im Spiel läuft der Ton schon)
    this.audio.setMusicOff(!!this.save.musicOff);
    this.audio.setMuted(this.save.muted);
    this.syncSound();
    $('ghostsBtn').setAttribute('aria-checked', String(!this.save.ghostsOff));
    // Welt und Streckenlänge hängen an der Zahl der Läufe
    this.applyPalette(this.save.runs % PALETTES.length);
    if (this.course.finish !== courseLength(this.save.runs, this.save.runLen)) this.rebuildCourse();
    else this.loadGhosts();
    this.applyLoadout();
    this.menu.refresh();
    this.dailyChip();
  }

  /** Erststart: schon in der Fahr-Ansicht am Start, eingefroren, bis getippt oder eine Taste gedrückt wird. */
  private introGate() {
    const el = $('introTap');
    this.startRide(true);
    el.classList.remove('hidden');
    // am Tor gibt es nichts zu pausieren
    $('pauseBtn').classList.add('hidden');
    const go = (e: Event) => {
      if (e instanceof KeyboardEvent && (e.key === 'Escape' || e.key === 'Tab' || e.key === 'p' || e.key === 'P')) return;
      if (this.paused) return;
      window.removeEventListener('pointerdown', go, true);
      window.removeEventListener('keydown', go, true);
      el.classList.add('hidden');
      $('pauseBtn').classList.remove('hidden');
      this.audio.unlock();
      this.introHold = false;
      this.dropIn();
    };
    window.addEventListener('pointerdown', go, true);
    window.addEventListener('keydown', go, true);
  }

  // ---------------------------------------------------------------- Werbung

  /** Banner nur im Menü und auf dem Ergebnis-Bildschirm, nie während der Fahrt. */
  syncBanners() {
    const w = window.innerWidth, h = window.innerHeight;
    // Solange ein Video angefragt ist oder läuft, gibt es kein Banner: das SDK lehnt die Anfrage ab (danach bliebe
    // der Platz eine Minute leer) und räumt beim Start des Videos alle Banner selbst weg. Der Platz bleibt reserviert,
    // damit nichts verrutscht; nach dem Video fragt adLock neu an.
    if (this.ads.adBusy) {
      this.ads.clearBanner('menuAd');
      this.ads.clearBanner('endAd');
      return;
    }
    const menuOn = this.ready && this.state === 'menu' && !this.menu.busy && !this.fading;
    let mSize: BannerSize | null = null;
    if (menuOn && this.ads.canBanner('menuAd')) {
      if (w >= 1000 && h >= 620) mSize = { w: 300, h: 250 };
      else if (h < 520 && w >= 760) mSize = { w: 320, h: 50 };
      else if (w >= 340 && h >= 600) mSize = { w: 320, h: 50 };
    }
    document.body.classList.toggle('ad-menu', !!mSize);
    this.ads.banner('menuAd', mSize);
    const endOn = this.endShown && this.state === 'ride' && !this.fading;
    let eSize: BannerSize | null = null;
    if (endOn && this.ads.canBanner('endAd')) {
      if (w >= 800 && h >= 720 && this.endFits(90)) eSize = { w: 728, h: 90 };
      else if (w >= 340 && h >= 660 && this.endFits(50)) eSize = { w: 320, h: 50 };
    }
    document.body.classList.toggle('ad-end', !!eSize);
    this.ads.banner('endAd', eSize);
  }

  /** Passt ein Banner dieser Höhe ganz unter die Ergebnis-Karte? Angeschnittene Banner lehnt das SDK ab ("notVisible"). */
  private endFits(bh: number) {
    const box = $('runEnd');
    const cs = getComputedStyle(box);
    const card = box.querySelector('.e-card') as HTMLElement;
    return card.offsetHeight + parseFloat(cs.rowGap) + bh + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) <= window.innerHeight;
  }

  private freeCrateLeft() {
    return Math.max(0, FREE_CRATE_GAP - (Date.now() - this.save.freeCrateAt));
  }

  /** Gratis-Kiste per Belohnungs-Video (mit Wartezeit, damit es nicht zu oft kommt) */
  private async freeCrate() {
    if (this.ads.adBusy) return;
    if (!this.ads.canReward || this.freeCrateLeft() > 0) {
      this.audio.deny();
      return;
    }
    this.audio.click();
    this.ads.clearBanner('menuAd');
    const ok = await this.ads.rewarded(() => {
      // Video lief erst nach der Wartezeit durch: die Kiste wartet im Kisten-Fach (das Menü kann schon zu sein)
      this.save.freeCrateAt = Date.now();
      this.save.gifts.push(CRATES[0].id);
      this.persist();
      this.menu.refresh();
      this.updateFreeCrate();
      this.notice('Video reward: a free crate waits in the menu');
    });
    this.syncBanners();
    if (!ok) return;
    this.save.freeCrateAt = Date.now();
    this.persist();
    this.menu.openFree(CRATES[0]);
    this.updateFreeCrate();
  }

  private updateFreeCrate() {
    const btn = $('freeCrateBtn') as HTMLButtonElement;
    btn.classList.toggle('hidden', !this.ads.canReward);
    const left = this.freeCrateLeft();
    const label = btn.querySelector('span')!;
    if (left > 0) {
      const sec = Math.ceil(left / 1000);
      label.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
      btn.title = 'Next free crate soon';
      btn.disabled = true;
    } else {
      label.textContent = 'Free';
      btn.title = 'Watch an ad for a free crate';
      btn.disabled = false;
    }
    btn.setAttribute('aria-label', btn.title);
  }

  /** Ergebnis verdoppeln per Belohnungs-Video */
  private async doubleRun() {
    if (this.doubled || !this.endShown || this.fading || this.ads.adBusy) return;
    const btn = $('doubleBtn') as HTMLButtonElement;
    btn.disabled = true;
    this.stopAuto();
    this.audio.click();
    this.ads.clearBanner('endAd');
    const total = this.run.pts + this.run.goalPts;
    const run = this.save.runs;
    const pay = () => {
      this.save.points += total;
      this.persist();
      this.audio.buy();
      // Video lief erst nach der Wartezeit durch und die Karte dieses Laufs ist schon weg: kurz melden
      if (!this.endShown || this.save.runs !== run || this.doubled) return this.notice(`Video reward: +${fmt(total)} flakes`);
      this.doubled = true;
      btn.disabled = true;
      btn.classList.remove('hidden');
      btn.classList.add('used');
      btn.querySelector('span')!.textContent = 'Doubled!';
      btn.querySelector('use')?.setAttribute('href', '#i-check');
      this.countUp($('runTotal'), total, total * 2, 0.9);
    };
    const ok = await this.ads.rewarded(pay);
    this.syncBanners();
    if (!ok) {
      btn.disabled = false;
      btn.classList.toggle('hidden', !this.ads.canReward);
      return;
    }
    pay();
  }

  /**
   * "Ride again": zwischen zwei Läufen darf eine Video-Pause kommen (das SDK begrenzt die Häufigkeit).
   * auto = der Countdown ist abgelaufen: dann nie mit Werbung, ein Video kommt nur nach Klick oder Taste.
   */
  private async rideAgain(auto = false) {
    if (this.fading || !this.endShown || this.ads.adBusy) return;
    this.stopAuto();
    this.audio.click();
    this.ads.clearBanner('endAd');
    // wer gerade ein Belohnungs-Video gesehen hat, bekommt nicht gleich noch eine Pause
    if (this.doubled) this.adAtRun = this.sessionRuns;
    // die ersten Läufe ohne Video-Pause: erst einmal ins Spiel finden lassen; danach höchstens jeden 2. Lauf.
    // Gezählt wird nur ein Video, das wirklich lief (kein Video frei oder SDK-Wartezeit: beim nächsten Mal wieder fragen)
    if (!auto && this.save.runs >= 6 && this.sessionRuns >= 2 && this.sessionRuns - this.adAtRun >= 2) {
      if (await this.ads.midgame()) this.adAtRun = this.sessionRuns;
    }
    this.backToTop(true);
  }

  // ---------------------------------------------------------------- Ausrüstung

  private applyLoadout() {
    const s = this.save;
    this.rider.phys.setBoard(BOARDS[s.board]);
    this.rider.tricks.setSpinStat(BOARDS[s.board].spin);
    const b = skinById(s.eqBoard) as BoardSkin | undefined;
    const o = skinById(s.eqOutfit) as OutfitSkin | undefined;
    const t = skinById(s.eqTrail) as TrailSkin | undefined;
    if (b) this.rider.rig.setBoard(b);
    if (o) this.rider.rig.setOutfit(o);
    if (t) this.trailCols = t.colors;
    this.trail.setColors(this.fireT > 0 ? FIRE_TRAIL : this.trailCols);
  }

  private buyBoard(i: number) {
    const b = BOARDS[i];
    if (i !== this.save.board + 1 || this.save.points < b.price) return false;
    this.save.points -= b.price;
    this.save.board = i;
    this.audio.buy();
    this.applyLoadout();
    this.persist();
    this.menu.refresh();
    return true;
  }

  private equipSkin(s: Skin) {
    if (!this.save.owned.includes(s.id)) return;
    if (s.kind === 'board') this.save.eqBoard = s.id;
    if (s.kind === 'outfit') this.save.eqOutfit = s.id;
    if (s.kind === 'trail') this.save.eqTrail = s.id;
    this.applyLoadout();
    this.persist();
  }

  /** n Kisten bezahlen (10er zahlt 9) und ziehen. Doppelte geben Punkte zurück. free: per Video geschenkt */
  private openCrates(c: Crate, n: number, free = false): CrateResult[] | null {
    const pay = CRATE_MULTI.find((m) => m.n === n)?.pay ?? n;
    const price = free ? 0 : c.price * pay;
    if (this.save.points < price) return null;
    this.save.points -= price;
    const total = Object.values(c.weights).reduce((a, b) => a + b, 0);
    const out: CrateResult[] = [];
    for (let k = 0; k < n; k++) {
      let r = Math.random() * total;
      let rar: Rarity = 'uncommon';
      for (const x of RARITIES) {
        if (c.weights[x.id] <= 0) continue;
        r -= c.weights[x.id];
        if (r <= 0) {
          rar = x.id;
          break;
        }
      }
      const pool = SKINS.filter((s) => s.rarity === rar && !STARTER.includes(s.id));
      const skin = pool[Math.floor(Math.random() * pool.length)];
      const dupe = this.save.owned.includes(skin.id);
      if (dupe) this.save.points += DUPLICATE_REFUND[skin.rarity];
      else this.save.owned.push(skin.id);
      out.push({ skin, dupe });
    }
    this.log({ ev: 'crate', id: c.id, n, free, got: out.map((o) => o.skin.rarity) });
    this.persist();
    return out;
  }

  private persist() {
    save(this.save);
  }

  /** Neue Strecke (neuer Zufall, aktuelle Länge) und Fahrer an den Start */
  /** Tagesstrecke: Countdown über Play; nach Mitternacht (UTC) im Menü neue Strecke bauen */
  private dayTick() {
    const now = Date.now();
    if (!DEMO_GHOSTS && this.state === 'menu' && this.courseKey && !this.courseKey.startsWith(dayKey(now))) this.rebuildCourse();
    const d = new Date(now);
    const left = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1) - now;
    const m = Math.max(1, Math.ceil(left / 60000));
    const t = m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
    $('menuDay').innerHTML = `New map in: <b>${t}</b>`;
    this.dailyChip();
    this.relinkIdle();
  }

  /** Hinweis über Play: Tagesbonus abholbereit (antippen), sonst was morgen wartet. Am ersten Spieltag nur die Ankündigung. */
  private dailyChip() {
    const el = $('dailyChip') as HTMLButtonElement;
    const d = dailyState(this.save);
    const first = this.save.firstDay === d.today;
    const ready = d.ready && !first;
    const html = ready
      ? '<svg aria-hidden="true"><use href="#i-gift"/></svg>Daily bonus: <b>Claim</b>'
      : d.ready
        ? 'Come back tomorrow: <b>daily bonus</b>'
        : `Tomorrow: <b>${rewardText(DAILY[dailyIndex(d.streak + 1)])}</b>`;
    if (el.dataset.h === html) return;
    el.dataset.h = html;
    el.innerHTML = html;
    el.disabled = !ready;
    // flache Fenster haben nur Platz für eine Zeile: dort zeigt die Zeile entweder den Bonus oder die neue Strecke
    el.parentElement!.classList.toggle('claim', ready);
  }

  /**
   * Was bietet die heutige Strecke bis zum Ziel (Halfpipe, XXL-Kicker, längstes Rail, größter Kicker), und wo steht
   * der Einstiegs-Kicker? Die Strecke entsteht stückweise beim Fahren, deshalb einmal eine zweite, gleiche Strecke
   * bis zum Ziel durchrechnen (nur die Anordnung).
   */
  private courseCaps() {
    const c = this.course;
    if (this.caps && this.caps.seed === c.seed && this.caps.finish === c.finish) return this.caps;
    const probe = new Course(c.seed, c.finish);
    probe.ensure(c.finish);
    const signs = probe.sections.flatMap((s) => s.signs).filter((g) => g.z < c.finish);
    // der mittlere Kicker gleich nach dem Start: das erste Element der Strecke
    const first = probe.sections[0].features[0];
    // Lauf-Ziele für Grind-Länge und Flugzeit richten sich nach dem längsten Rail und dem größten Kicker vor dem Ziel
    const rail = Math.max(0, ...probe.sections.flatMap((s) => s.rails).filter((r) => r.pts[0].z + r.total < c.finish).map((r) => r.total));
    const air = Math.max(0, ...probe.sections.flatMap((s) => s.features).map((f) => (f instanceof Kicker && !f.mini && f.s1 < c.finish ? AIR_OF[f.size] ?? 0 : 0)));
    this.caps = { seed: c.seed, finish: c.finish, pipe: signs.some((g) => g.kind === 'pipe'), xxl: signs.some((g) => g.label === 'XXL'), rail, air, entry: first instanceof Kicker ? first.uc : 0 };
    return this.caps;
  }
  private caps: (CourseCaps & { seed: number; finish: number; entry: number }) | null = null;

  private rebuildCourse() {
    this.course = new Course(this.dailySeed(this.palette), courseLength(this.save.runs, this.save.runLen));
    this.view.reset(this.course);
    this.loadGhosts();
    this.placeAtStart();
    let guard = 0;
    while (!this.view.ready(this.rider.pos.z) && guard++ < 80) this.view.update(this.rider.pos.z, 6);
  }

  /** Upgrade "Longer runs": nächste Stufe kaufen, Strecke gleich neu bauen */
  private buyRunLen() {
    const lvl = this.save.runLen;
    const price = RUN_PRICES[lvl];
    if (price === undefined || this.save.points < price || this.state !== 'menu') return false;
    this.save.points -= price;
    this.save.runLen = lvl + 1;
    this.audio.buy();
    this.rebuildCourse();
    this.persist();
    this.menu.refresh();
    return true;
  }

  // ---------------------------------------------------------------- Level, Missionen, Tagesbonus

  /** Belohnung gutschreiben: Punkte sofort, Kisten kommen in die Geschenk-Warteschlange */
  private grant(r: Reward, times = 1) {
    if (r.kind === 'points') this.save.points += r.n * times;
    else for (let i = 0; i < times; i++) this.save.gifts.push(r.id);
  }

  /**
   * Level-Belohnungen, die noch ausstehen: jedes Level genau einmal. Der Spielstand merkt sich das höchste bezahlte
   * Level (lvlPaid), denn Missionen geben ihre XP sofort und speichern sie: wer danach mitten im Lauf den Tab schließt
   * (oder wessen Handy ihn im Hintergrund verwirft), hätte das Level, aber nie die Belohnung dazu.
   */
  private owedLevels() {
    const ups: { level: number; reward: Reward }[] = [];
    const to = levelOf(this.save.xp).level;
    for (let L = this.save.lvlPaid + 1; L <= to; L++) {
      const rw = levelReward(L);
      this.grant(rw);
      ups.push({ level: L, reward: rw });
    }
    this.save.lvlPaid = Math.max(this.save.lvlPaid, to);
    return ups;
  }

  /** Spielstände von vor 6.2 kennen das Feld nicht: dort gilt alles bis zum heutigen Level als bezahlt */
  private initLvlPaid() {
    if (!(this.save.lvlPaid >= 0)) this.save.lvlPaid = levelOf(this.save.xp).level;
  }

  /** Ausstehende Level-Belohnungen ohne Ergebnis-Bildschirm zahlen (abgebrochener Lauf, oder beim Laden) */
  private payLevels() {
    const ups = this.owedLevels();
    if (!ups.length) return;
    this.persist();
    const last = ups[ups.length - 1];
    this.notice(`Level ${last.level}: ${rewardText(last.reward)}`);
  }

  /** Missions-Fortschritt; fertige Missionen zeigen einen Hinweis */
  private mission(k: MissionKind, v = 1) {
    const done = bumpMission(this.save, k, v);
    for (const m of done) {
      this.runMissions.push(m);
      if (!this.endShown) this.hud.missionDone(missionText(m), missionReward(m));
      this.audio.goal();
      this.log({ ev: 'mission', k: m.k, target: m.target });
    }
    if (done.length) this.persist();
  }

  /** Menü ist frei: erst Tagesbonus, dann wartende Geschenk-Kisten */
  private menuIdle() {
    if (this.state !== 'menu' || this.fading || !this.ready || this.menu.busy || this.daily.open) return;
    const d = dailyState(this.save);
    // 5.5: Tagesbonus erst ab dem zweiten Spieltag (am ersten Tag nur fahren)
    if (d.ready && this.rodeOn === d.today && this.save.firstDay !== d.today) {
      this.daily.show(d.streak, this.ads.canReward);
      this.syncBanners();
    }
    // Geschenk-Kisten öffnen sich nicht mehr von selbst: sie warten im Kisten-Fach
  }

  /** Geschenk-Kiste aus dem Kisten-Fach öffnen */
  openGift(id: string) {
    const i = this.save.gifts.indexOf(id);
    const c = CRATES.find((x) => x.id === id);
    // während eine Kiste dreht, nimmt das Menü keine zweite an: dann darf auch kein Geschenk verbraucht werden
    if (i < 0 || !c || this.menu.rolling) return;
    this.save.gifts.splice(i, 1);
    this.persist();
    this.menu.openFree(c, 'Your gift: ');
  }

  private async claimDaily(double: boolean) {
    const d = dailyState(this.save);
    if (!d.ready) return this.daily.hide();
    if (double) {
      this.ads.clearBanner('menuAd');
      const ok = await this.ads.rewarded(() => {
        // Video lief erst nach der Wartezeit durch: doppelt abholen, oder die zweite Hälfte nachreichen
        if (dailyState(this.save).ready) return void this.claimDaily(false).then(() => this.lateDaily());
        this.lateDaily();
      });
      if (!ok) {
        this.daily.adFailed(this.ads.canReward);
        this.syncBanners();
        return;
      }
    }
    this.save.dailyDay = d.today;
    this.save.dailyStreak = d.streak;
    const r = DAILY[dailyIndex(d.streak)];
    this.grant(r, double ? 2 : 1);
    this.persist();
    this.audio.buy();
    this.log({ ev: 'daily', streak: d.streak, double });
    this.daily.hide();
    this.dailyChip();
    this.menu.refresh();
    this.syncBanners();
    setTimeout(() => this.menuIdle(), 250);
  }

  /** zweite Hälfte des Tagesbonus für ein Video, das erst nach der Wartezeit durchlief */
  private lateDaily() {
    const r = DAILY[dailyIndex(this.save.dailyStreak)];
    this.grant(r, 1);
    this.persist();
    this.menu.refresh();
    this.notice(`Video reward: ${r.kind === 'points' ? '+' : ''}${rewardText(r)}`);
  }

  // ---------------------------------------------------------------- Ablauf

  private placeAtStart() {
    this.rider.phys.setCourse(this.course);
    // allererster Lauf: genau vor dem Einstiegs-Kicker starten, damit der erste Sprung (und das Trick-Tutorial)
    // nach wenigen Sekunden sicher kommt, auch wenn noch niemand lenkt
    this.rider.phys.placeAt(this.save.runs === 0 ? this.courseCaps().entry : 0, -12, 0);
    this.rider.phys.frozen = true;
    this.rider.update(0.016, { steer: 0, pop: false, brake: false }, 'menu');
    this.camRig.setCourse(this.course);
    this.trail.clear();
  }

  startRide(hold = false) {
    if (!this.ready || this.state === 'ride' || this.ads.adBusy) return;
    if (!hold) this.audio.unlock();
    this.introHold = hold;
    this.state = 'ride';
    this.audio.setMusic('ride');
    this.menu.show(false);
    this.syncBanners();
    this.hud.show(true);
    document.body.classList.add('riding');
    this.input.enabled = true;
    this.input.reset();
    this.rider.phys.frozen = false;
    this.camRig.snap();
    if (!hold) this.dropIn();
    this.hud.worldCall(PALETTES[this.palette].name);
    this.ghostT = 0;
    this.ghostRec.reset();
    this.hud.setGhostDots(this.ghosts.dots);
    // neuer Lauf: Statistik und drei Ziele
    this.run = { pts: 0, goalPts: 0, bestTrick: '', bestTrickPts: 0, bestCombo: 0, topSpeed: 0, bails: 0, t: 0, flakes: 0, tricks: 0 };
    this.combo = { pts: 0, n: 0, timer: 0, names: new Map<string, number>() };
    this.hype = 0;
    this.endFire();
    this.finished = false;
    this.finishT = 0;
    this.endShown = false;
    this.doubled = false;
    this.swipeBuf = [];
    this.popReq = false;
    this.popBuf = -9;
    this.lateBails = 0;
    this.acted = false;
    this.goals = new RunGoals(goalTier(this.save.goalsDone), Math.random, { ...this.courseCaps(), kmh: this.rider.phys.cruise * 3.6 });
    this.xpAtStart = this.save.xp;
    this.runMissions = [];
    this.goals.onDone = (g) => this.onGoal(g);
    this.hud.setScore(0, false, true);
    this.hud.setProgress(0);
    this.hud.setLive('');
    // allererster Lauf: erst lenken, dann der erste Trick; die Ziele kommen nach der ersten Combo
    this.goalsShown = this.save.runs > 0;
    if (this.goalsShown) this.hud.showGoals(this.goals.list);
  }

  /** Drop-in: gleich mit Schwung los */
  private dropIn() {
    const ph = this.rider.phys;
    ph.push(ph.cruise * 0.8);
    this.audio.whoosh();
    this.funnel?.hit('play');
    this.ads.gameplay(true);
    if (!this.tut.steer && this.save.runs < 1) {
      this.tut.steer = true;
      // nur das Lenken: die Tricks zeigt gleich das Luft-Tutorial am ersten Kicker
      this.hud.showHint(this.isTouch ? 'Drag left or right to steer' : '<kbd>←</kbd> <kbd>→</kbd> steer', 3.5);
    } else if (isGolden(this.save.runs + 1)) {
      this.hud.showHint('<b>Golden run!</b> Double flakes this run', 3.5);
      document.body.classList.add('golden');
    } else if (this.save.runs === 1 || this.save.runs === 2) {
      // Lauf 2 und 3: doppelte XP ankündigen
      this.hud.showHint('2× XP this run!', 3);
    } else if (this.save.todayDay === localDay() && this.save.todayRuns === RUN_GOAL - 1) {
      this.hud.showHint(`Finish this run for <b>+${fmt(TODAY_BONUS)}</b> flakes!`, 3.5);
    }
  }

  setPaused(on: boolean) {
    // am Start-Tor (Erststart) gibt es nichts zu pausieren: sonst bliebe "Drop in!" über Menü oder Neustart stehen
    // (auch nicht hinter der Blende: dort ist die Fahrt schon vorbei, die Pause-Karte bliebe über dem Menü stehen)
    if (on === this.paused || (on && (this.state !== 'ride' || this.finished || this.introHold || this.fading))) return;
    // unter einer Werbung geht es nicht weiter (Tasten erreichen das Spiel auch dann)
    if (!on && this.ads.adBusy) return;
    if (on) Hud.fillGoals($('pauseGoals'), this.goals.list);
    this.paused = on;
    $('pause').classList.toggle('hidden', !on);
    this.input.enabled = !on && this.state === 'ride';
    this.input.reset();
    this.audio.click();
    this.audio.setPaused(on);
    this.ads.gameplay(!on);
    if (on) ($('resumeBtn') as HTMLButtonElement).focus({ preventScroll: true });
  }

  backToTop(again = false) {
    if (this.state !== 'ride' || this.fading) return;
    this.fading = true;
    if (!this.finished) {
      this.bankCombo();
      this.payLevels();
    }
    this.ads.gameplay(false);
    this.audio.whoosh();
    $('fade').classList.add('on');
    this.input.enabled = false;
    this.endShown = false;
    this.stopAuto();
    if (!again) this.chain = 0;
    this.syncBanners();
    setTimeout(() => {
      this.relink();
      // jeder Lauf in der nächsten Welt
      this.applyPalette((this.palette + 1) % PALETTES.length);
      this.rebuildCourse();
      refillMissions(this.save);
      this.persist();
      this.state = 'menu';
      this.endFire();
      this.finished = false;
      $('runEnd').classList.add('hidden');
      this.hud.show(false);
      document.body.classList.remove('riding', 'golden');
      this.camRig.snap();
      $('fade').classList.remove('on');
      this.fading = false;
      // "Ride again": gleich los, sonst ins Menü
      if (again && !this.ads.adBusy) this.startRide();
      else {
        this.menu.show(true);
        this.syncBanners();
      }
    }, 380);
  }

  private wireRider() {
    const ph = this.rider.phys;
    ph.treeQuery = (x, z) => this.view.treesNear(x, z, this.treeBuf);
    ph.onLaunch = (l) => this.onLaunch(l);
    ph.onLand = (l) => this.onLand(l);
    ph.onOllie = () => {
      this.audio.pop();
      this.spray.emit(ph.pos, new THREE.Vector3(0, 1.5, 0), 3, 8, 0.8);
    };
    ph.onGrindStart = (r) => {
      this.log({ ev: 'grind', name: r.name });
      this.rider.onGrind(r.name);
      this.grindPts = 0;
      this.audio.grindStart();
      this.combo.timer = COMBO_T;
    };
    ph.onGrindEnd = () => {
      const r = this.rider.phys;
      const name = this.rider.phys.rail?.name ?? this.lastRailName;
      const pts = grindPts(r.grindT);
      this.goals.grind(r.grindLen);
      this.hud.refreshGoals(this.goals.list);
      if (this.state === 'ride' && !this.finished) this.mission('grinds');
      this.addTrick(name, pts, { small: true });
    };
    ph.onSlam = () => {
      this.audio.bonk();
      this.doBail('Hit the side');
    };
    ph.onBonk = () => {
      this.log({ ev: 'bonk' });
      this.audio.bonk();
      if (ph.speed > 7 && ph.bailT <= 0) {
        this.doBail('Tree!');
        return;
      }
      this.camRig.shake = 0.6;
      this.rider.rig.wobble = 0.6;
    };
  }
  private treeBuf: { x: number; z: number; r: number }[] = [];
  private stuckT = 0;

  /** Fahrer an eine freie Stelle etwas weiter unten setzen. */
  private unstick() {
    const ph = this.rider.phys, c = this.course;
    const z = ph.pos.z + 12;
    const u0 = Math.max(-HALF_W + 4, Math.min(HALF_W - 4, ph.pos.x - c.cx(z)));
    let best = u0;
    for (let i = 0; i < 40; i++) {
      const u = u0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2;
      if (Math.abs(u) > HALF_W - 4) continue;
      const x = c.cx(z) + u;
      if (Math.abs(c.ground(x, z) - c.groundBase(x, z)) < 0.05 && Math.abs(c.ground(x, z + 6) - c.groundBase(x, z + 6)) < 0.05) {
        best = u;
        break;
      }
    }
    const x = c.cx(z) + best;
    ph.placeAt(x, z, Math.atan2(c.cx(z + 6) - c.cx(z), 6));
    ph.push(ph.cruise * 0.7);
    this.log({ ev: 'unstick' });
  }
  private lastRailName = '50-50';

  private log(e: Record<string, unknown>) {
    const w = window as unknown as { __events?: Record<string, unknown>[]; __where?: () => unknown };
    w.__events?.push({ t: +this.t.toFixed(2), z: +this.rider.pos.z.toFixed(1), at: w.__where?.(), ...e });
  }

  // ---------------------------------------------------------------- Wischen und Tricks

  private handleSwipe(s: Swipe) {
    const ph = this.rider.phys, tr = this.rider.tricks;
    if (ph.bailT > 0) return;
    if (ph.mode === 'air' && tr.plan) {
      const got = tr.input(s);
      // zu knapp vor dem Boden: "hoch" ist dann als Sprung gleich nach der Landung gemeint
      if (!got && s === 'up' && tr.left < 0.3) this.popBuf = this.t;
      if (!got) return;
      this.audio.swish(s, tr.moves);
      this.hud.setLive(tr.liveName());
      if (s !== 'down') this.camRig.punch = Math.max(this.camRig.punch, 0.35);
      if (!this.save.swiped) {
        this.save.swiped = 1;
        this.persist();
      }
      if (this.tutSlow) this.tutStep(s);
      return;
    }
    if (ph.mode === 'grind') {
      if (s === 'up') this.popReq = true;
      return;
    }
    // auf der Schanze (oder eben über die Kante, noch am Boden): merken und beim Absprung ausführen
    if (ph.atKicker) {
      if (this.swipeBuf.length < 3) this.swipeBuf.push({ s, t: this.t });
      return;
    }
    if (s === 'up') this.popReq = true;
  }

  private onLaunch(l: Launch) {
    this.log({ ev: 'launch', kind: l.kind, T: +l.T.toFixed(2), big: l.big, speed: +this.rider.phys.speed.toFixed(1) });
    if (this.rider.phys.rail) this.lastRailName = this.rider.phys.rail.name;
    this.rider.onLaunched(Math.random);
    this.rider.tricks.start(l, Math.random);
    this.lastSize = l.size;
    this.input.air = true;
    // auf der Schanze gewischt: gilt jetzt
    const buf = this.swipeBuf;
    this.swipeBuf = [];
    for (const b of buf) if (this.t - b.t < 0.6) this.handleSwipe(b.s);
    if (this.state === 'ride' && !this.finished) {
      this.goals.launch(l.kind);
      if (l.kind === 'pipe') {
        this.hud.refreshGoals(this.goals.list);
        this.save.pipeAirs++;
        this.mission('pipeAirs');
      }
    }
    this.audio.launch(l.big || l.T > 1.4);
    if (l.T > 1.7) this.slow = 1;
    // Luft-Tutorial: beim ersten großen Sprung (und den nächsten, bis alles gezeigt ist)
    // nicht im Sturz: der Abpraller von einem Baum zählt als Flug, Wischen geht dann aber nicht
    if ((this.save.tutAir & 7) !== 7 && l.T > 0.9 && l.kind !== 'ollie' && this.state === 'ride' && !this.finished && this.rider.phys.bailT <= 0) this.tutStart();
  }

  /** nächster offener Tutorial-Schritt (1 Spin, 2 Flip, 4 Grab) oder 0 */
  private tutNext() {
    for (const k of [1, 2, 4]) if (!(this.save.tutAir & k)) return k;
    return 0;
  }

  private tutStart() {
    // nach den ersten Läufen gibt es keine Zeitlupe mehr, nur noch die Tricks selbst
    if (this.save.runs >= 3) {
      this.save.tutAir = 7;
      return;
    }
    this.tutSlow = true;
    this.tutHold = 0;
    this.tutWait = 0;
    this.hud.hideHint();
    this.tutShow();
    $('tutAir').classList.add('on');
  }

  private tutShow() {
    const k = this.tutNext();
    for (const li of Array.from($('tutAir').querySelectorAll<HTMLElement>('li'))) {
      const b = Number(li.dataset.k);
      li.classList.toggle('done', !!(this.save.tutAir & b));
      li.classList.toggle('now', b === k);
    }
    const t = this.isTouch;
    const say: Record<number, string> = {
      1: t ? 'Swipe <b>left or right</b> to spin' : 'Press <kbd>←</kbd> or <kbd>→</kbd> to spin',
      2: t ? 'Swipe <b>up</b> to flip' : 'Press <kbd>↑</kbd> to flip',
      4: t ? 'Swipe <b>down</b> to grab' : 'Press <kbd>↓</kbd> to grab',
      0: 'Land it!',
    };
    $('tutSay').innerHTML = say[k];
    $('tutAir').classList.toggle('fin', k === 0);
  }

  /** Wischer im Tutorial: passt er zum Schritt, ist der Schritt erledigt */
  private tutStep(s: Swipe) {
    const k = this.tutNext();
    const ok = (k === 1 && (s === 'left' || s === 'right')) || (k === 2 && s === 'up') || (k === 4 && s === 'down');
    if (!ok) return;
    this.save.tutAir |= k;
    this.persist();
    this.audio.perfect();
    this.tutHold = 0.55;
    this.tutWait = 0;
    this.tutSkips = 0;
    this.tutShow();
    if (!this.tutNext()) this.tutEnd(1.1);
  }

  /** Wischer kam nicht: weiterfahren; nach zwei verpassten Sprüngen nur noch ein kurzer Hinweis */
  private tutSkip() {
    this.tutEnd();
    // wer noch gar nichts gedrückt hat, schaut erst zu: zwei solche Sprünge zählen nicht als verpasst
    if (!this.acted && ++this.tutIdle <= 2) return;
    if (++this.tutSkips < 2) return;
    this.save.tutAir = 7;
    this.persist();
    this.hud.showHint(this.isTouch ? 'Tip: <b>swipe</b> in the air for tricks' : 'Tip: <kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> in the air for tricks', 3.5);
  }

  /** Tutorial-Zeitlupe beenden; Hinweis nach delay Sekunden ausblenden */
  private tutEnd(delay = 0) {
    this.tutSlow = false;
    this.tutHold = 0;
    const el = $('tutAir');
    if (delay > 0) setTimeout(() => !this.tutSlow && el.classList.remove('on'), delay * 1000);
    else el.classList.remove('on');
  }

  private onLand(l: Landing) {
    const tr = this.rider.tricks;
    const res = tr.plan ? tr.finish(l.impact, l.onLandingZone) : null;
    this.input.air = false;
    this.input.landed();
    this.hud.setLive('');
    if (this.tutSlow) this.tutEnd();
    else if ($('tutAir').classList.contains('fin')) this.tutEnd(0.4);
    // Board quer oder Salto nicht fertig: Sturz (quer nur, wenn man selbst gedreht hat)
    const le = this.rider.landingError();
    const err = Math.max(le.tilt, tr.usedSpin ? le.yaw : 0);
    if (res && !res.bail && err > 0.95) {
      res.bail = true;
      res.bailReason = 'Landed sideways';
      res.points = 0;
    }
    this.log({ ev: 'land', impact: +l.impact.toFixed(1), zone: l.onLandingZone, trick: res?.name, pts: res?.points, bail: res?.bail ? res.bailReason : undefined, sketchy: res?.sketchy, perfect: res?.perfect, err: +err.toFixed(2) });
    if (res?.bail) {
      this.doBail(res.bailReason);
      // zweimal im Lauf nicht fertig gedreht: einmal sagen, woran es liegt
      if (/not finished/.test(res.bailReason) && ++this.lateBails === 2) this.hud.showHint(this.isTouch ? 'Tip: swipe as soon as you take off, not just before landing' : 'Tip: start spins and flips as soon as you take off', 4);
      return;
    }
    if (this.t - this.popBuf < 0.3 && this.state === 'ride' && !this.finished) this.popReq = true;
    this.popBuf = -9;
    this.rider.onLanded(this.rider.isSwitchLanding());
    const strength = Math.min(1, l.impact / 14);
    this.audio.land(strength);
    const p = this.rider.pos;
    const ph = this.rider.phys;
    this.spray.emit(p, new THREE.Vector3(ph.vel.x * 0.25, 2 + strength * 3, ph.vel.z * 0.25), 4 + strength * 4, 10 + Math.round(strength * 26), 1 + strength * 0.6);
    if (l.impact > 9) this.camRig.shake = Math.min(1.2, l.impact / 14);
    this.camRig.land(strength);
    this.slow = 0;
    if (!res) return;
    if (this.state === 'ride' && !this.finished) {
      this.goals.land({ degrees: res.degrees, air: tr.t, kind: res.name, xxl: this.lastSize === 'XXL', perfect: res.perfect && !res.sketchy });
      if (res.perfect && !res.sketchy) this.hud.refreshGoals(this.goals.list);
      if (res.degrees >= 720) this.mission('spins');
      if (res.flips > 0) this.mission('flips');
      if (res.perfect && !res.sketchy) this.mission('perfect');
    }
    if (res.sketchy) {
      this.rider.rig.wobble = l.impact > IMPACT_HARD ? 1.2 : 0.9;
      ph.vel.multiplyScalar(l.impact > IMPACT_HARD ? 0.82 : 0.9);
      this.audio.bail();
      if (res.points > 0) this.addTrick(res.name, res.points, { sketchy: true });
      return;
    }
    if (res.small) return;
    const trick = res.degrees > 0 || res.flips > 0 || res.grabbed;
    this.addTrick(res.name, res.points, { perfect: res.perfect, big: res.degrees >= 720 || res.flips >= 2 || tr.launch?.big === true, small: !trick });
    // saubere Landung: Schub nach vorn, Blitz, Konfetti-Schnee
    if (res.perfect) {
      if (this.fireT <= 0) this.addHype(trick ? 0.06 : 0.02);
      ph.boost(trick ? 6 : 3, trick ? 1.6 : 0.9);
      this.audio.perfect();
      if (trick) this.audio.boost();
      this.camRig.punch = 1;
      this.flash = trick ? 1 : 0.5;
      this.spray.emit(p, new THREE.Vector3(ph.vel.x * 0.15, 4, ph.vel.z * 0.15), 6, trick ? 26 : 10, 0.8, 0x7cc4ff, 0.8);
      if (res.points > 600) this.rider.rig.celebrate = 0.55;
    }
  }

  private addTrick(name: string, pts: number, o: { perfect?: boolean; big?: boolean; sketchy?: boolean; small?: boolean } = {}) {
    // die Auswertung steht schon: nichts mehr gutschreiben, was dort nicht mehr auftaucht
    if (this.endShown) return;
    // Wiederholung in derselben Combo: halbe, dann viertel Punkte
    const key = name.replace(/^Sketchy /, '');
    const rep = this.combo.names.get(key) ?? 0;
    this.combo.names.set(key, rep + 1);
    const repeat = rep > 0;
    const fire = this.fireT > 0;
    pts = Math.round((pts * REPEAT[Math.min(rep, REPEAT.length - 1)] * (fire ? FIRE_MULT : 1)) / 10) * 10;
    this.combo.pts += pts;
    // Multiplikator nur für neue, saubere Tricks
    if (!o.sketchy && !repeat) this.combo.n = Math.min(COMBO_MAX, this.combo.n + 1);
    else this.combo.n = Math.max(1, this.combo.n);
    this.combo.timer = COMBO_T;
    this.save.totalTricks++;
    this.run.tricks++;
    if (pts > this.run.bestTrickPts) {
      this.run.bestTrickPts = pts;
      this.run.bestTrick = o.sketchy ? 'Sketchy ' + name : name;
    }
    const mult = this.comboMult();
    this.goals.mult(mult);
    this.audio.trick(this.combo.n);
    if (mult >= 2) this.audio.kick(mult);
    this.hud.trick(o.sketchy ? 'Sketchy ' + name : name, `+${fmt(pts)}`, { perfect: o.perfect, big: o.big, sketchy: o.sketchy, small: o.small, mult, repeat, fire });
    // Tipp nach dem ersten Trick: auch auf flachem Schnee springen
    if (!this.tut.ollie && this.save.runs < 3 && this.run.tricks >= 2 && this.run.t > 12 && !this.tutSlow) {
      this.tut.ollie = true;
      this.hud.showHint(this.isTouch ? 'Swipe up to jump anywhere. Land different tricks back to back for a big combo!' : '<kbd>↑</kbd> jumps anywhere. Land different tricks back to back for a big combo!', 4.5);
    }
    // volle Combo: sofort sichern und feiern
    if (this.combo.n >= COMBO_MAX) this.bankCombo(true);
    // Landung erst hinter der Ziellinie: gleich sichern, damit der Trick noch in der Auswertung steht
    else if (this.finished) this.bankCombo();
  }

  private addHype(v: number) {
    if (this.state !== 'ride' || this.finished) return;
    this.hype = Math.min(1, this.hype + v);
    if (this.hype >= 1) this.startFire();
  }

  /** ON FIRE: ein paar Sekunden mehr Punkte (FIRE_MULT), Flammen-Spur, alles glüht */
  private startFire() {
    this.hype = 0;
    this.fireT = FIRE_T;
    document.body.classList.add('on-fire');
    this.trail.setColors(FIRE_TRAIL);
    this.hud.fire(true);
    this.audio.fire();
    this.camRig.punch = 1;
    this.flash = 1;
    this.log({ ev: 'fire' });
    this.mission('fire');
  }

  private endFire() {
    if (this.fireT <= 0 && !document.body.classList.contains('on-fire')) return;
    this.fireT = 0;
    document.body.classList.remove('on-fire');
    this.trail.setColors(this.trailCols);
    this.hud.fire(false);
  }

  /** Combo-Multiplikator: ×1, ×1.3, ×1.6 … bis ×3 */
  comboMult(n = this.combo.n) {
    return Math.round(Math.max(1, Math.min(MULT_MAX, 1 + (n - 1) * MULT_STEP)) * 10) / 10;
  }

  private doBail(reason: string) {
    this.rider.bail();
    this.input.air = false;
    this.input.landed();
    this.hud.setLive('');
    if (!this.finished) {
      this.goals.bail();
      this.run.bails++;
    }
    // halbe Combo bleibt: ein Sturz kostet etwas, wirft aber nicht alles weg
    const full = this.combo.pts * this.comboMult();
    if (full > 0) {
      this.combo.pts *= 0.5;
      this.bankCombo();
    }
    this.hud.bail(reason, full);
    this.combo.pts = 0;
    this.combo.n = 0;
    this.combo.names.clear();
    if (this.fireT > 0) this.endFire();
    this.hype *= 0.5;
    this.audio.bail();
    this.camRig.shake = 1;
    const ph = this.rider.phys;
    this.spray.emit(ph.pos, new THREE.Vector3(ph.vel.x * 0.3, 3, ph.vel.z * 0.3), 5, 30, 1.4);
    this.log({ ev: 'bail', reason });
  }

  private bankCombo(max = false) {
    if (this.combo.pts <= 0) return;
    const gain = Math.round(this.combo.pts * this.comboMult());
    if (max) this.hud.maxCombo(gain);
    this.log({ ev: 'bank', gain, n: this.combo.n });
    this.save.points += gain;
    this.save.best = Math.max(this.save.best, gain);
    this.run.pts += gain;
    this.run.bestCombo = Math.max(this.run.bestCombo, gain);
    this.goals.bank(gain, this.run.pts);
    if (this.state === 'ride') this.mission('combo', gain);
    this.combo.pts = 0;
    this.combo.n = 0;
    this.combo.names.clear();
    this.hud.bank(gain);
    if (!this.goalsShown && this.state === 'ride' && !this.finished) {
      this.goalsShown = true;
      this.hud.showGoals(this.goals.list);
    }
    if (this.fireT <= 0 && !this.finished) this.addHype(gain / HYPE_FILL);
    this.hud.setScore(this.run.pts + this.run.goalPts);
    this.audio.bank(gain);
    this.persist();
    if (!this.tut.crate && this.save.points >= CRATES[0].price && this.save.tutorial < 3) {
      this.tut.crate = true;
      this.save.tutorial = 3;
      this.hud.showHint('Enough flakes for a crate! Open one after this run.', 4);
    }
  }

  // ---------------------------------------------------------------- Bild

  frame(dtRaw: number) {
    const dtReal = this.paused || this.introHold ? 0 : Math.min(dtRaw, 0.05);
    const ph = this.rider.phys;
    // Zeitlupe am höchsten Punkt großer Sprünge; im Tutorial fast Stillstand, bis gewischt wird
    let target = 1;
    if (ph.mode === 'air') {
      const p = ph.airT / Math.max(0.1, ph.airTotal);
      if (this.tutSlow && p > 0.12) {
        // warten auf den Wischer fast im Stillstand, nach einem Schritt kurz zuschauen
        if (this.tutHold > 0) {
          this.tutHold -= dtReal;
          target = 0.4;
        } else {
          target = 0.05;
          // nicht ewig warten: nach 2 s geht es normal weiter
          this.tutWait += dtReal;
          if (this.tutWait > 2) this.tutSkip();
        }
        // zu knapp vor dem Boden: weiter beim nächsten Sprung
        if (this.tutSlow && this.rider.tricks.left < 0.5) this.tutEnd();
      } else if (this.slow > 0 && p > 0.3 && p < 0.6) target = 0.6;
    }
    this.timeScale += (target - this.timeScale) * Math.min(1, dtReal * 10);
    const dt = dtReal * this.timeScale;
    this.t += dt;

    // Eingabe: Wischer zuerst (Tricks, Ollie), dann Lenken
    if (this.state === 'ride' && !this.finished && !this.paused) {
      this.input.air = ph.mode === 'air';
      // auf der Schanze zählen schnelle seitliche Wischer schon als Drehung (für den Absprung)
      this.input.ramp = ph.atKicker;
      const swipes = this.input.takeSwipes();
      if (swipes.length || Math.abs(this.input.steer) >= 0.05) this.acted = true;
      for (const s of swipes) this.handleSwipe(s);
      this.rider.tricks.holdGrab(this.input.grabHeld);
    }
    let steer = this.input.steer;
    if (this.state === 'ride' && !this.finished && Math.abs(steer) < 0.05) steer = this.laneAssist();
    const inp = this.finished ? { steer: 0, pop: false, brake: true } : { steer, pop: this.popReq, brake: false };
    this.popReq = false;
    this.rider.update(dt, inp, this.state === 'ride' ? 'ride' : 'menu');
    const pos = this.rider.pos;
    this.view.update(pos.z, 2, dtReal);

    if (this.state === 'ride') {
      if (!this.finished && !this.introHold) {
        this.ghostT += dt;
        const ph = this.rider.phys;
        this.ghostRec.sample(this.ghostT, this.rider.rig.root, ph.bailT > 0.3 ? 'bail' : ph.mode === 'air' ? 'air' : ph.mode === 'grind' ? 'grind' : 'ride');
      }
      // allererster Lauf und "Drop in"-Pause: keine Ghosts, damit Neulinge nur sich selbst sehen
      if (this.finished || this.introHold || this.save.runs === 0) this.ghosts.hide();
      else {
        this.ghosts.update(this.ghostT, dt, this.camRig.cam.position);
        const fin = this.course.finish;
        this.hud.moveGhostDots(this.ghosts.positions().map((z) => z / fin));
      }
      this.rideFrame(dt, dtReal);
    } else {
      this.ghosts.hide();
      this.menuTick -= dtReal;
      if (this.menuTick <= 0 && this.ready) {
        this.menuTick = 0.5;
        this.updateFreeCrate();
      }
    }

    // Kamera, Licht, Himmel
    const fall = Math.atan2(this.course.cx(pos.z + 10) - this.course.cx(pos.z), 10);
    const pipeTag = ph.tag?.kind === 'pipe' || ph.tag?.kind === 'coping' || (ph.mode === 'air' && this.rider.tricks.plan?.kind === 'pipe');
    this.camRig.update({ pos, vel: ph.vel, mode: ph.mode, speed: ph.speed, fallYaw: fall, hub: this.state === 'menu', dt: dtReal, pipe: !!pipeTag, turn: ph.mode === 'ground' ? ph.turnRate * ph.speed : 0, airTotal: ph.airTotal });
    this.sun.target.position.copy(pos);
    this.sun.position.copy(pos).addScaledVector(SUN_DIR, 70);
    this.sky.update(dtReal, this.camRig.cam.position);
    this.spray.update(dt, pos);
    this.trail.update(pos);
    this.streaks.update(dtReal, this.state === 'ride' ? ph.speed + (ph.boosting ? 8 : 0) : 0);
    this.hud.update(dtReal);
    this.flash = Math.max(0, this.flash - dtReal * 3);
    const blurK = this.state === 'ride' ? Math.max(0, Math.min(1, (ph.speed - 15) / 14)) * 0.85 + (1 - this.timeScale) * 0.4 + (ph.boosting ? 0.3 : 0) : 0;
    if (!(window as unknown as { __noRender?: boolean }).__noRender) this.blur.render(this.scene, this.camRig.cam, blurK, this.flash * 0.25);
    this.trackFps(dtRaw);
  }

  /**
   * Spurhilfe ohne Finger/Taste: der Fahrer folgt sanft der Piste und hält Abstand zum Waldrand.
   * Sobald man selbst lenkt, ist sie aus.
   */
  private laneAssist() {
    const ph = this.rider.phys;
    if (ph.mode !== 'ground' || ph.bailT > 0 || ph.speed < 4) return 0;
    const kind = ph.tag?.kind;
    if (kind === 'pipe' || kind === 'coping' || kind === 'ramp') return 0;
    const c = this.course;
    const z = ph.pos.z, u = ph.pos.x - c.cx(z);
    const lim = HALF_W - 12;
    const wantU = Math.max(-lim, Math.min(lim, u));
    const look = 24;
    const want = Math.atan2(c.cx(z + look) + wantU - ph.pos.x, look);
    let d = want - Math.atan2(ph.vel.x, ph.vel.z);
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    const st = Math.max(-0.6, Math.min(0.6, -d * 2.2));
    return Math.abs(st) < 0.06 ? 0 : st;
  }

  private rideFrame(dt: number, dtReal: number) {
    if (!this.finished) this.funnel?.tick(dtReal);
    const ph = this.rider.phys;
    const pos = ph.pos;
    // Spur und Spray
    const grounded = ph.mode === 'ground';
    this.trail.add(pos, this.rider.side, grounded);
    if (grounded) {
      const carve = Math.abs(ph.turnRate) * ph.speed;
      const rate = Math.max(0, carve - 8) * 0.9;
      const n = Math.floor(rate * dt + Math.random());
      if (n > 0 && ph.speed > 5) {
        const side = Math.sign(ph.turnRate) || 1;
        const v = new THREE.Vector3().copy(this.rider.side).multiplyScalar(side * 3.5).addScaledVector(ph.vel, 0.25);
        v.y += 1.8;
        const at = pos.clone().addScaledVector(this.rider.side, -side * 0.25);
        this.spray.emit(at, v, 2.4, Math.min(n, 4), 0.9);
      }
    } else if (ph.mode === 'grind') {
      if (Math.random() < 0.5) this.spray.emit(pos, new THREE.Vector3(0, 1.2, 0).addScaledVector(ph.vel, -0.1), 2.5, 1, 0.5, 0xbfe6ff, 0.4);
    }

    // Schneeflocken einsammeln
    this.flakeT += dtReal;
    if (!this.finished) this.collectFlakes();

    // Lauf: Zeit, Tempo, Fortschritt, Ziellinie
    if (!this.finished) {
      this.run.t += dtReal;
      const kmh = ph.speed * 3.6;
      if (ph.mode !== 'air' && kmh > this.run.topSpeed) {
        this.run.topSpeed = kmh;
        this.goals.speed(kmh);
      }
      this.hud.setProgress(pos.z / this.course.finish);
      // nicht mehr hinter der Blende (Restart oder Menu kurz vor dem Ziel): der Lauf ist dann abgebrochen und zählt nicht
      if (pos.z >= this.course.finish && !this.fading) this.crossFinish();
    } else {
      this.finishT += dtReal;
      if (this.finishT > 0.8 && !this.endShown && !this.fading) this.showRunEnd();
      // automatisch weiterfahren, solange niemand den Endbildschirm anfasst
      if (this.endShown && !this.fading && this.autoT >= 0 && !document.hidden && !this.adOpen()) {
        this.autoT -= dtReal;
        $('runAgainBtn').style.setProperty('--auto', String(Math.min(1, 1 - this.autoT / AUTO_AGAIN)));
        if (this.autoT <= 0) {
          this.stopAuto();
          this.rideAgain(true);
        }
      }
    }

    // Sicherheitsnetz: wer irgendwo festhängt, wird ein Stück weiter unten wieder abgesetzt
    if (grounded && ph.speed < 1.2 && !this.finished && ph.bailT <= 0) this.stuckT += dtReal;
    else this.stuckT = 0;
    if (this.stuckT > 2) {
      this.stuckT = 0;
      this.unstick();
    }

    // Combo-Zeit läuft nur am Boden ab
    if (this.combo.pts > 0) {
      if (grounded) this.combo.timer -= dtReal;
      if (this.combo.timer <= 0) this.bankCombo();
    }
    // ON FIRE läuft ab; Funken am Board
    if (this.fireT > 0) {
      this.fireT -= dtReal;
      if (this.fireT <= 0) this.endFire();
      else if (Math.random() < 0.7) {
        const fp = this.rider.pos;
        this.spray.emit(fp, new THREE.Vector3(ph.vel.x * 0.1, 1.6, ph.vel.z * 0.1), 0.6, 2, 0.55, Math.random() < 0.5 ? 0xff8a1f : 0xffd21f, 0.45);
      }
    }
    this.hud.setHype(this.fireT > 0 ? this.fireT / FIRE_T : this.hype, this.fireT > 0);
    const grindLive = ph.mode === 'grind' ? grindPts(ph.grindT) : 0;
    const tierUp = this.hud.setCombo(this.combo.pts + grindLive, this.comboMult(this.combo.n + (grindLive ? 1 : 0)), this.combo.timer / COMBO_T);
    if (tierUp) this.audio.comboTier(tierUp);
    this.hud.setSpeed(ph.speed, ph.boosting);
    if (ph.mode === 'air') this.hud.setLive(this.rider.tricks.liveName());
    this.audio.ride(ph.speed, ph.turnRate, grounded, ph.mode === 'grind', 1 - this.timeScale);

    // Hinweis in der ersten Halfpipe
    if (!this.tut.pipe && ph.tag?.kind === 'pipe' && (ph.tag.pf ?? 0) > 0.5 && this.save.pipeAirs < 3) {
      this.tut.pipe = true;
      this.hud.showHint(this.isTouch ? 'Halfpipe! Steer up a wall to fly out.' : 'Halfpipe! Steer up a wall with <kbd>←</kbd> <kbd>→</kbd> to fly out.', 4);
    }
  }

  private collectFlakes() {
    const ph = this.rider.phys, p = ph.pos;
    const cx = p.x, cy = p.y + 0.9, cz = p.z;
    for (const sec of this.course.sections) {
      if (sec.s0 > cz + 3) break;
      if (sec.reach < cz - 3) continue;
      for (const f of sec.flakes) {
        if (f.got || Math.abs(f.z - cz) > 2.4) continue;
        const dx = f.x - cx, dy = f.y - cy, dz = f.z - cz;
        if (dx * dx + dy * dy * 0.6 + dz * dz > 2.2 * 2.2) continue;
        f.got = true;
        this.flakeChain = this.flakeT < 1.3 ? this.flakeChain + 1 : 0;
        this.flakeT = 0;
        this.run.flakes++;
        const v = Math.round((5 + Math.min(10, this.flakeChain)) * (this.fireT > 0 ? FIRE_MULT : 1));
        this.run.pts += v;
        this.save.points += v;
        this.hud.setScore(this.run.pts + this.run.goalPts);
        this.audio.flake(this.flakeChain);
        this.spray.emit(new THREE.Vector3(f.x, f.y, f.z), new THREE.Vector3(ph.vel.x * 0.4, 1.5, ph.vel.z * 0.4), 2.2, 7, 0.55, 0x7cc4ff, 0.5);
        this.goals.flake();
        this.mission('flakes');
        this.hud.refreshGoals(this.goals.list);
      }
    }
  }

  private onGoal(g: Goal) {
    this.save.points += g.reward;
    this.save.goalsDone++;
    this.run.goalPts += g.reward;
    this.mission('goals');
    this.hud.goalDone(g);
    this.hud.setScore(this.run.pts + this.run.goalPts, true);
    this.audio.goal();
    this.log({ ev: 'goal', kind: g.kind, reward: g.reward });
    this.persist();
  }

  /** Über die Ziellinie: Combo sichern, abbremsen, kurz danach die Auswertung. */
  private crossFinish() {
    this.finished = true;
    this.finishT = 0;
    this.bankCombo();
    this.endFire();
    this.goals.finish();
    this.save.runs++;
    // Station der Belohnungs-Straße gleich hier gutschreiben: der Laufzähler wird jetzt gespeichert,
    // die Auswertung kommt erst 0,8 s später (wer dazwischen schließt, bekäme die Station sonst nie)
    this.station = rookieAt(this.save.runs);
    if (this.station) this.grant(this.station.r);
    for (const n of [1, 2, 3, 5, 7, 10]) if (this.save.runs >= n) this.funnel?.hit('run' + n);
    this.rodeOn = localDay();
    this.mission('runs');
    this.mission('runScore', this.run.pts + this.run.goalPts);
    this.input.enabled = false;
    this.input.reset();
    this.hud.hideHint();
    this.hud.setLive('');
    this.audio.finish();
    this.hud.trick('Finish!', '', { big: true });
    this.tutEnd();
    this.camRig.punch = 0.8;
    this.ads.gameplay(false);
    const ph = this.rider.phys;
    for (let i = 0; i < 3; i++) this.spray.emit(ph.pos.clone().add(new THREE.Vector3((i - 1) * 2, 1.5, 4)), new THREE.Vector3(0, 5, ph.vel.z * 0.3), 6, 24, 0.9, [0xffd21f, 0xff2e88, 0x21d4fd][i], 1.1);
    this.log({ ev: 'finish', t: +this.run.t.toFixed(1), pts: this.run.pts, goals: this.goals.list.filter((g) => g.done).length });
    this.persist();
  }

  private showRunEnd() {
    this.endShown = true;
    const r = this.run;
    const total = r.pts + r.goalPts;
    const prevBest = this.save.bestRun;
    const best = total > prevBest && this.save.runs > 1;
    this.save.bestRun = Math.max(prevBest, total);
    // XP und Level-Belohnungen
    const goalsDone = this.goals.list.filter((g) => g.done).length;
    // Lauf 2 und 3 geben doppelte XP: schneller zum nächsten Level, Grund für noch eine Abfahrt
    const xpBoost = this.save.runs === 2 || this.save.runs === 3;
    const gain = runXp(total, goalsDone) * (xpBoost ? 2 : 1);
    const before = levelOf(this.xpAtStart);
    this.save.xp += gain;
    const after = levelOf(this.save.xp);
    const ups = this.owedLevels();
    // Tagesziel: 5 Abfahrten am Tag = 2.000 Flocken (Grund für noch ein paar Läufe und fürs Wiederkommen)
    const today = localDay();
    if (this.save.todayDay !== today) {
      this.save.todayDay = today;
      this.save.todayRuns = 0;
    }
    const runsToday = ++this.save.todayRuns;
    const todayGift = runsToday === RUN_GOAL;
    if (todayGift) this.save.points += TODAY_BONUS;
    // Golden Run und Serie: Bonus-Flocken aufs Konto (der Wert für die Bestenliste bleibt gleich)
    const sessionRun = ++this.sessionRuns;
    const golden = isGolden(this.save.runs);
    void sessionRun;
    const streak = streakBonus(++this.chain);
    const goldBonus = golden ? total : 0;
    const streakPts = Math.round(total * streak);
    this.save.points += goldBonus + streakPts;
    // Belohnungs-Straße: die Station dieses Laufs ist seit der Ziellinie gutgeschrieben (crossFinish)
    const rookie = this.station;
    this.station = null;
    this.persist();
    // 5.5: Ergebnis-Bildschirm aufgeräumt, eine Belohnungszeile. Sie nennt aber alles, was dieser Lauf gebracht hat:
    // vorher stand dort nur das Wichtigste, Golden-Bonus oder Level-Belohnung kamen dann ohne ein Wort aufs Konto.
    const won: [string, string, Reward][] = [];
    if (rookie) won.push(['rookie', `Run ${this.save.runs}`, rookie.r]);
    if (ups.length) won.push(['', `Level ${ups[ups.length - 1].level}`, ups[ups.length - 1].reward]);
    if (goldBonus > 0) won.push(['gold', 'Golden run', { kind: 'points', n: goldBonus }]);
    let reward: [string, string, string] | null = null;
    if (won.length) {
      // mehrere Level auf einmal: alle Belohnungen zählen mit
      const all = [...won.map((w) => w[2]), ...ups.slice(0, -1).map((u) => u.reward)];
      const flakes = all.reduce((a, r) => a + (r.kind === 'points' ? r.n : 0), 0);
      const crates = all.filter((r) => r.kind === 'crate').map((r) => rewardText(r));
      const text = (crates.length ? '' : '+') + [...crates, ...(flakes > 0 ? [`${fmt(flakes)} flakes`] : [])].join(' + ') + (crates.length && won.length === 1 ? ' · open it in Crates' : '');
      const title = won.length > 2 ? `${won[0][1]} + ${won.length - 1} more` : won.map((w) => w[1]).join(' + ');
      reward = [goldBonus > 0 ? 'gold' : won[0][0], title, text];
    } else if (todayGift) reward = ['today got', `${RUN_GOAL} runs today`, `+${fmt(TODAY_BONUS)} flakes`];
    this.showXp(before, after, this.save.xp - this.xpAtStart, ups, xpBoost, reward);
    // zweite Zeile: immer das nächste Ziel. Erst das Tagesziel, danach die nächste Station der Belohnungs-Straße.
    const next = rookieNext(this.save.runs);
    const row = (cls: string, head: string, text: string) => {
      const li = document.createElement('li');
      li.className = cls;
      li.innerHTML = `<b></b><span></span>`;
      li.querySelector('b')!.textContent = head;
      li.querySelector('span')!.textContent = text;
      $('runToday').replaceChildren(li);
    };
    if (runsToday < RUN_GOAL) row('today', `Today ${runsToday}/${RUN_GOAL}`, `${RUN_GOAL - runsToday} more: +${fmt(TODAY_BONUS)} flakes`);
    else if (todayGift && reward && reward[0] !== 'today got') row('today got', `${RUN_GOAL} runs today`, `+${fmt(TODAY_BONUS)} flakes`);
    else if (next.run - this.save.runs > 1) row('today', `Run ${next.run}`, `${next.run - this.save.runs} more: ${rewardText(next.r)}`);
    else $('runToday').replaceChildren();
    $('runRookie').classList.add('hidden');
    if (rookie) {
      this.audio.goal();
      this.log({ ev: 'rookie', run: rookie.run });
    }
    if (todayGift) this.log({ ev: 'todayGoal' });
    this.showMissions();
    // alle drei Zeilen belegt (Belohnung, nächstes Ziel, Mission): auf kleinen Bildschirmen rückt die Karte enger zusammen;
    // ebenso mit zwei der drei ("two": die beiden teilen sich dort eine Zeile)
    const rows = ['runUps', 'runToday', 'runMissions'].filter((id) => $(id).childElementCount > 0).length;
    $('runEnd').classList.toggle('full', rows === 3);
    $('runEnd').classList.toggle('two', rows === 2);
    // knapp verpasst: eigener Rekord und der nächste Platz heute
    const near = $('runNear');
    near.innerHTML = '';
    // knapp am eigenen Rekord vorbei: groß und motivierend, aber nur wenn es wirklich knapp ist
    if (!best && prevBest > 0 && total < prevBest && total > 0 && prevBest - total <= prevBest * 0.35) this.nearLine(`Only <b>${fmt(prevBest - total)}</b> to beat your best!`);
    // erster Spieltag: einmal je Sitzung sagen, dass morgen etwas wartet (den Tagesbonus gibt es ab dem zweiten Tag)
    else if (!this.toldDaily && this.save.runs >= 3 && this.save.firstDay === today && this.save.dailyDay === '') {
      this.toldDaily = true;
      this.nearLine('Come back tomorrow: <b>daily bonus</b> and a new park');
    }
    this.rankWait();
    const rankSeq = this.rankSeq;
    // Ziel für den nächsten Lauf: immer eine konkrete Zahl, die knapp über dem Erreichten liegt
    const goal = this.save.bestRun > total ? this.save.bestRun : Math.ceil((total * 1.15 + 1) / 500) * 500;
    const goldNext = isGolden(this.save.runs + 1);
    if (next.run === this.save.runs + 1) this.goalLine(`Finish run ${next.run}: <b>${next.r.kind === 'points' ? '+' : ''}${rewardText(next.r)}</b>`);
    else this.goalLine(`Next run: beat <b>${fmt(goal)}</b>${goldNext ? ' · <b class="gold">Golden run</b>' : ''}`);
    const ghost = this.ghostRec.encode();
    if (ghost) saveOwnGhost(this.courseKey, total, ghost);
    this.lb.submit(total, r.t, { course: this.courseKey, ghost }).then(async () => {
      // die Tafel im Menü lädt neu, sobald das Menü wieder erscheint (menu.onShow): hier nur der Rang für die Karte
      const v = await this.lb.view('day');
      // Karte dieses Laufs schon weg, oder die Rang-Zeile hat das Warten aufgegeben: nichts mehr nachschieben
      if (!this.endShown || rankSeq !== this.rankSeq || !$('runRank').classList.contains('wait')) return;
      if (!v.online) {
        $('runRank').classList.add('hidden');
        return this.syncBanners();
      }
      this.showRank(v);
    });
    $('runTitle').textContent = best ? 'New best!' : 'Finish!';
    $('runTitle').classList.toggle('best', best);
    this.hud.show(false);
    const tr = $('runTrick');
    tr.textContent = '';
    if (r.bestTrick) {
      tr.append('Best trick ');
      const b = document.createElement('b');
      b.textContent = r.bestTrick;
      tr.append(b);
    }
    $('runGoals').innerHTML = '';
    const dbl = $('doubleBtn') as HTMLButtonElement;
    dbl.classList.toggle('hidden', !this.ads.canReward || total <= 0);
    dbl.classList.remove('used');
    dbl.disabled = false;
    dbl.querySelector('span')!.textContent = 'Double it';
    dbl.querySelector('use')?.setAttribute('href', '#i-tv');
    $('doubleAmt').textContent = fmt(total * 2);
    const again = $('runAgainBtn') as HTMLButtonElement;
    again.disabled = false;
    // Serie: nächster Lauf direkt hinterher gibt mehr Flocken (höchstens ×1,5)
    const nextMult = 1 + streakBonus(this.chain + 1);
    again.innerHTML = `Ride again<small>+${Math.round((nextMult - 1) * 100)}% flakes</small>`;
    if (streakPts > 0) this.streakLine(`${this.chain} runs in a row: <b>+${fmt(streakPts)}</b> flakes`);
    // von selbst weiter nur, wenn in diesem Lauf wirklich jemand gefahren ist: ein offen gelassener Tab
    // (die Spurhilfe bringt den Fahrer auch ohne Eingabe ins Ziel) bleibt auf dem Ergebnis stehen
    this.autoT = this.acted ? AUTO_AGAIN : -1;
    this.endAt = performance.now();
    this.endDown = false;
    again.style.setProperty('--auto', '0');
    again.classList.toggle('auto', this.acted);
    $('runEnd').classList.remove('hidden');
    this.countUp($('runTotal'), 0, total, Math.min(1.4, 0.5 + total / 20000));
    $('runNext').innerHTML = '';
    if (best) this.ads.happytime();
    this.syncBanners();
    ($('runAgainBtn') as HTMLButtonElement).focus({ preventScroll: true });
  }

  /**
   * Tasten auf dem Ergebnis-Bildschirm: R, Enter und Leertaste fahren weiter. Fahrtasten brechen den
   * Countdown nicht ab (wer im Ziel noch lenkt, will nicht "anschauen"), alle anderen Tasten schon.
   */
  private endKey(e: KeyboardEvent) {
    const k = e.key;
    // Pause-Karte oder Werbung liegt darüber: Tasten gehören nicht dem Ergebnis
    if (this.adOpen()) return;
    if (k === 'r' || k === 'R') {
      if (this.state === 'ride' && !this.fading) this.rideAgain();
      return;
    }
    if (k === ' ' || k === 'Enter') {
      // auf einem anderen Knopf (Menu, Double it) gilt der Knopf; Enter auf "Ride again" klickt der Browser selbst.
      // Kurz nach dem Zieleinlauf noch nicht: die Leertaste ist auch die Sprungtaste.
      const btn = e.target instanceof HTMLButtonElement ? e.target : null;
      const free = !btn || (k === ' ' && btn.id === 'runAgainBtn');
      if (performance.now() - this.endAt <= END_KEY_WAIT * 1000) return;
      if (free) this.rideAgain();
      // Leertaste auf "Menu" oder "Double it": die Eingabe schluckt sie für das Spiel (Input, preventDefault),
      // der Browser drückt den Knopf dann nicht mehr selbst
      else if (k === ' ' && !e.repeat) btn!.click();
      return;
    }
    if (PLAY_KEYS.test(k) || k === 'Shift' || k === 'Control' || k === 'Alt' || k === 'Meta') return;
    this.stopAuto();
  }

  private streakLine(html: string) {
    const el = document.createElement('span');
    el.className = 'streak';
    el.innerHTML = html;
    $('runNear').prepend(el);
  }

  /** Countdown fürs automatische Weiterfahren abbrechen */
  private stopAuto() {
    this.autoT = -1;
    $('runAgainBtn').classList.remove('auto');
  }

  /** läuft gerade eine Werbung oder ein anderes Fenster über dem Endbildschirm? */
  private adOpen() {
    return this.paused || this.ads.adBusy || ['crate', 'panel', 'daily'].some((id) => !$(id).classList.contains('hidden'));
  }

  private goalLine(html: string) {
    const el = document.createElement('span');
    el.className = 'goal';
    el.innerHTML = html;
    $('runNear').appendChild(el);
  }

  /** Rang-Zeile schon zeigen, während die Bestenliste antwortet (ohne Server gibt es keine) */
  private rankWait() {
    const el = $('runRank');
    el.classList.toggle('hidden', !this.lb.online);
    el.classList.add('wait');
    el.classList.remove('first');
    el.innerHTML = '<span class="rk-pos"><small>#</small>?</span><span class="rk-txt"><em>Today</em><span>Checking your rank…</span></span>';
    // kommt keine Antwort (Server hängt), verschwindet die Zeile wieder
    const seq = ++this.rankSeq;
    setTimeout(() => {
      if (seq !== this.rankSeq || !el.classList.contains('wait')) return;
      el.classList.add('hidden');
      el.classList.remove('wait');
      this.syncBanners();
    }, 8000);
  }
  private rankSeq = 0;

  /** Platz in der Tages-Bestenliste, groß, mit dem Abstand zum nächsten Platz */
  private showRank(v: LbView) {
    const el = $('runRank');
    el.classList.remove('wait');
    const idx = v.rows.findIndex((x) => x.me);
    const rank = idx >= 0 ? idx + 1 : v.me?.rank ?? 0;
    const mine = idx >= 0 ? v.rows[idx].score : v.me?.score ?? 0;
    if (!rank) {
      el.classList.add('hidden');
      return this.syncBanners();
    }
    let sub: string;
    if (rank === 1) sub = v.rows.length > 1 ? `<b>${fmt(mine - v.rows[1].score)}</b> ahead of #2` : 'Top of the hill!';
    else if (rank <= 10) sub = `<b>${fmt(v.rows[rank - 2].score - mine + 1)}</b> to pass #${rank - 1}`;
    else if (v.rows.length >= 10) sub = `<b>${fmt(v.rows[9].score - mine + 1)}</b> to reach the top 10`;
    else sub = 'Ride again to climb!';
    el.innerHTML = `<span class="rk-pos"><small>#</small>${rank}</span><span class="rk-txt"><em>${rank === 1 ? 'You lead today!' : 'Today'}</em><span>${sub}</span></span>`;
    el.classList.toggle('first', rank === 1);
    el.classList.remove('hidden');
    // die Karte ist jetzt so hoch, wie sie bleibt: passt das Banner darunter noch ganz ins Bild?
    this.syncBanners();
  }

  private nearLine(html: string) {
    const el = document.createElement('span');
    el.innerHTML = html;
    $('runNear').appendChild(el);
  }

  /** XP-Leiste auf dem Ergebnis-Bildschirm, mit Level-Aufstieg und Belohnung */
  private showXp(before: { level: number; into: number; need: number }, after: { level: number; into: number; need: number }, gain: number, ups: { level: number; reward: Reward }[], boost = false, reward: [string, string, string] | null = null) {
    const el = $('runXp');
    const lvl = el.querySelector('.x-lvl') as HTMLElement;
    const fill = el.querySelector('.x-bar em') as HTMLElement;
    el.querySelector('.x-gain')!.textContent = `+${fmt(gain)} XP${boost ? ' ×2' : ''}`;
    el.classList.toggle('boost', boost);
    el.classList.remove('up');
    lvl.textContent = String(before.level);
    fill.style.transition = 'none';
    fill.style.transform = `scaleX(${before.into / before.need})`;
    const ups$ = $('runUps');
    ups$.innerHTML = '';
    // die Zeile steht von Anfang an da (bei einem Level-Aufstieg noch unsichtbar), damit später nichts verrutscht
    let line: HTMLElement | null = null;
    if (reward) {
      line = document.createElement('li');
      line.className = reward[0];
      line.innerHTML = `<b></b><span></span>`;
      line.querySelector('b')!.textContent = reward[1];
      line.querySelector('span')!.textContent = reward[2];
      line.classList.toggle('wait', ups.length > 0);
      ups$.appendChild(line);
    }
    const addReward = () => line?.classList.remove('wait');
    const toEnd = () => {
      fill.style.transition = '';
      fill.style.transform = `scaleX(${after.into / after.need})`;
    };
    setTimeout(() => {
      if (ups.length) {
        fill.style.transition = '';
        fill.style.transform = 'scaleX(1)';
        setTimeout(() => {
          lvl.textContent = String(after.level);
          el.classList.add('up');
          this.audio.goal();
          fill.style.transition = 'none';
          fill.style.transform = 'scaleX(0)';
          void fill.offsetWidth;
          toEnd();
          addReward();
        }, 650);
      } else toEnd();
    }, 450);
  }

  /** Missionen, die in diesem Lauf fertig wurden */
  private showMissions() {
    const el = $('runMissions');
    el.innerHTML = '';
    const ms = this.runMissions;
    if (!ms.length) return;
    const li = document.createElement('li');
    li.innerHTML = `<b>✓ Mission${ms.length > 1 ? 's' : ''}</b><span></span><em>+${fmt(ms.reduce((a, m) => a + missionReward(m), 0))}</em>`;
    li.querySelector('span')!.textContent = ms.length > 1 ? `${ms.length} done` : missionText(ms[0]);
    el.appendChild(li);
  }

  private countUp(el: HTMLElement, from: number, to: number, secs: number) {
    const t0 = performance.now();
    let lastTick = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / (secs * 1000));
      const e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (now - lastTick > 55 && k < 1) {
        lastTick = now;
        this.audio.count(k);
      }
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  private trackFps(dt: number) {
    if (this.state !== 'ride') return;
    this.fpsAcc.t += dt;
    this.fpsAcc.n++;
    if (this.fpsAcc.t > 4) {
      const fps = this.fpsAcc.n / this.fpsAcc.t;
      this.fpsAcc = { t: 0, n: 0 };
      if (fps < 42 && this.quality > 0) {
        this.quality--;
        if (this.quality === 1) this.blur.enabled = false;
        if (this.quality === 0) {
          this.renderer.setPixelRatio(1);
          this.sun.shadow.mapSize.set(1024, 1024);
          this.sun.shadow.map?.dispose();
          this.sun.shadow.map = null;
          this.resize();
        }
      }
    }
  }

  private resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h);
    const cam = this.camRig.cam;
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    const s = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.blur.setSize(s.x, s.y);
  }

  private expose() {
    // für automatische Tests: nur im Entwicklungs-Server oder in eigens gebauten Test-Builds
    if (!import.meta.env.DEV && import.meta.env.VITE_EXPOSE !== '1') return;
    (window as unknown as { __game: Game }).__game = this;
  }
}

export { CRATES, RARITIES };

// ---------------------------------------------------------------- eigene Ghosts (lokal, nur heutige Strecken)

const GHOST_KEY = 'shred-park-ghosts' + ((import.meta.env.VITE_SAVE_SUFFIX as string | undefined) || '');

/** nur im Vorschau-Build: 10 aufgezeichnete Testspieler statt echter Ghosts vom Server */
const DEMO_GHOSTS = !!import.meta.env.VITE_DEMO_GHOSTS;
const DEMO_COURSE = '2026-12-15:0';
let demoCache: { name: string; score: number; data: string }[] | null = null;
async function demoGhosts() {
  if (demoCache) return demoCache;
  try {
    const res = await fetch('./demo-ghosts.json');
    demoCache = res.ok ? await res.json() : [];
  } catch {
    demoCache = [];
  }
  return demoCache!;
}

function ownGhosts(): Record<string, { s: number; d: string }> {
  try {
    const d = JSON.parse(localStorage.getItem(GHOST_KEY) || '{}');
    return d && typeof d === 'object' ? d : {};
  } catch {
    return {};
  }
}

/** letzten eigenen Lauf auf dieser Tagesstrecke merken (ältere Tage fallen weg) */
function saveOwnGhost(key: string, score: number, data: string) {
  const day = key.slice(0, 10);
  const all = ownGhosts();
  const keep: Record<string, { s: number; d: string }> = {};
  for (const [k, v] of Object.entries(all)) if (k.startsWith(day)) keep[k] = v;
  keep[key] = { s: score, d: data };
  try {
    localStorage.setItem(GHOST_KEY, JSON.stringify(keep));
  } catch {
    /* Speicher voll oder privat: dann eben ohne */
  }
}
