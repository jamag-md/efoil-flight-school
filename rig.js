/* eFoil scene rig: shared drawing + animation library.
   World units are metres. Board-local frame: origin at deck centre, +x toward the nose (right), +y up.
   Scene draws a side-on cross-section through the waterline. */
window.EF = window.EF || {};
(function (EF) {
  const NS = 'http://www.w3.org/2000/svg';
  const D2R = Math.PI / 180;
  EF.sections = EF.sections || {};
  EF.scenes = [];
  EF.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  EF.el = el;
  EF.html = function (tag, cls, parent, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  EF.lerp = lerp; EF.clamp = clamp;
  EF.ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const f1 = n => Math.round(n * 1000) / 1000;

  /* ---------- Body model ---------- */
  const SEG = { shin: 0.46, thigh: 0.46, torso: 0.56, neck: 0.22, upper: 0.3, fore: 0.28, foot: 0.2 };
  EF.SEG = SEG;
  const JOINTS = ['fF', 'kF', 'fB', 'kB', 'hip', 'sh', 'hd', 'elF', 'haF', 'elB', 'haB'];
  EF.JOINTS = JOINTS;

  // two-bone IK: returns knee position bending toward +x (knees point at the nose)
  function ik(a, h, l1, l2, dir) {
    const dx = h[0] - a[0], dy = h[1] - a[1];
    let d = Math.hypot(dx, dy);
    const max = l1 + l2 - 1e-4;
    if (d > max) d = max;
    const ca = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
    const ang = Math.atan2(dy, dx) + (dir || -1) * Math.acos(clamp(ca, -1, 1));
    return [a[0] + Math.cos(ang) * l1, a[1] + Math.sin(ang) * l1];
  }

  /* Standing pose builder (all angles in degrees).
     fF, fB: ankle x positions on deck. hipX: hip x. bend: 0..1 how much the legs fold (0 = straight).
     lean: torso angle forward from vertical. head: extra head tilt forward. look: unused (kept for authors).
     armF / armB: [shoulder angle from straight-down, + forward ; elbow bend]. */
  EF.stand = function (o) {
    o = Object.assign({ fF: 0.18, fB: -0.36, hipX: -0.1, bend: 0.25, lean: 12, head: 0, armF: [35, 25], armB: [10, 35], hipDrop: 0 }, o || {});
    const ankY = 0.08;
    const fF = [o.fF, ankY], fB = [o.fB, ankY];
    const legLen = SEG.shin + SEG.thigh;
    // hip height from bend: 0 => nearly straight legs, 1 => deep squat
    const midX = (o.fF + o.fB) / 2;
    const spread = Math.abs(o.fF - o.fB) / 2;
    const reach = Math.sqrt(Math.max(0.01, legLen * legLen - spread * spread)) * 0.995;
    const hipY = ankY + lerp(reach, reach * 0.48, clamp(o.bend, 0, 1)) - o.hipDrop;
    const hip = [o.hipX != null ? o.hipX : midX, hipY];
    const kF = ik(fF, hip, SEG.shin, SEG.thigh, -1);
    const kB = ik(fB, hip, SEG.shin, SEG.thigh, -1);
    // knees should point to the nose: choose solution with larger x
    const kF2 = ik(fF, hip, SEG.shin, SEG.thigh, 1), kB2 = ik(fB, hip, SEG.shin, SEG.thigh, 1);
    const kneeF = kF2[0] > kF[0] ? kF2 : kF, kneeB = kB2[0] > kB[0] ? kB2 : kB;
    const la = o.lean * D2R;
    const sh = [hip[0] + Math.sin(la) * SEG.torso, hip[1] + Math.cos(la) * SEG.torso];
    const ha = (o.lean + o.head) * D2R;
    const hd = [sh[0] + Math.sin(ha) * SEG.neck, sh[1] + Math.cos(ha) * SEG.neck];
    function arm(a) {
      const s = a[0] * D2R, e = (a[0] + a[1]) * D2R;
      const elb = [sh[0] + Math.sin(s) * SEG.upper, sh[1] - Math.cos(s) * SEG.upper];
      const hand = [elb[0] + Math.sin(e) * SEG.fore, elb[1] - Math.cos(e) * SEG.fore];
      return [elb, hand];
    }
    const [elF, haF] = arm(o.armF), [elB, haB] = arm(o.armB);
    return { fF, kF: kneeF, fB, kB: kneeB, hip, sh, hd, elF, haF, elB, haB };
  };

  // Hand-authored poses for the early phases (board-local metres)
  EF.POSES = {
    prone: { fF: [-0.86, 0.12], kF: [-0.46, 0.1], fB: [-0.9, 0.16], kB: [-0.5, 0.12], hip: [-0.06, 0.17], sh: [0.48, 0.2], hd: [0.69, 0.28], elF: [0.52, 0.05], haF: [0.74, 0.04], elB: [0.44, 0.04], haB: [0.62, 0.04] },
    kneel: { fF: [-0.66, 0.07], kF: [-0.22, 0.06], fB: [-0.7, 0.07], kB: [-0.26, 0.06], hip: [-0.24, 0.5], sh: [0.14, 0.88], hd: [0.3, 1.02], elF: [0.28, 0.6], haF: [0.36, 0.34], elB: [0.2, 0.6], haB: [0.32, 0.36] },
    kneelLow: { fF: [-0.68, 0.07], kF: [-0.22, 0.06], fB: [-0.72, 0.07], kB: [-0.26, 0.06], hip: [-0.36, 0.38], sh: [0.14, 0.66], hd: [0.33, 0.76], elF: [0.3, 0.38], haF: [0.42, 0.1], elB: [0.22, 0.36], haB: [0.34, 0.12] },
    // one foot planted between the hands, back knee still down
    lunge: { fF: [0.12, 0.08], kF: [0.36, 0.44], fB: [-0.72, 0.07], kB: [-0.3, 0.06], hip: [-0.18, 0.48], sh: [0.24, 0.8], hd: [0.42, 0.92], elF: [0.38, 0.52], haF: [0.44, 0.26], elB: [0.28, 0.52], haB: [0.24, 0.28] },
    crouch: null, ride: null, rideFront: null, rideBack: null, stiff: null, bentWaist: null
  };
  const P = EF.POSES;
  P.crouch = EF.stand({ bend: 0.85, lean: 38, head: -14, hipX: -0.14, armF: [55, 20], armB: [25, 30] });
  P.ride = EF.stand({ bend: 0.3, lean: 10, head: -4 });
  P.rideFront = EF.stand({ bend: 0.36, lean: 16, hipX: -0.03, head: -8, armF: [45, 20] });
  P.rideBack = EF.stand({ bend: 0.3, lean: 4, hipX: -0.19, head: 0, armF: [30, 30] });
  P.stiff = EF.stand({ bend: 0.02, lean: 0, head: 10, armF: [20, 10], armB: [5, 10] });
  P.bentWaist = EF.stand({ bend: 0.12, lean: 48, head: -30, hipX: -0.22, armF: [70, 10], armB: [40, 20] });

  EF.lerpPose = function (a, b, t) {
    const o = {};
    for (const k of JOINTS) o[k] = [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t)];
    return o;
  };
  // approximate centre of mass of the rider (board-local)
  EF.com = function (p) {
    const w = { hip: 0.42, sh: 0.22, hd: 0.08, kF: 0.07, kB: 0.07, fF: 0.03, fB: 0.03, haF: 0.04, haB: 0.04 };
    let x = 0, y = 0, s = 0;
    for (const k in w) { x += p[k][0] * w[k]; y += p[k][1] * w[k]; s += w[k]; }
    return [x / s, y / s];
  };
  // inner angle at a joint in degrees (180 = straight)
  EF.jointAngle = function (p, a, j, b) {
    const v1 = [p[a][0] - p[j][0], p[a][1] - p[j][1]], v2 = [p[b][0] - p[j][0], p[b][1] - p[j][1]];
    const c = (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2));
    return Math.acos(clamp(c, -1, 1)) / D2R;
  };

  /* ---------- State ---------- */
  EF.defaultState = function () {
    return {
      x: 0,            // board offset (m) from scene centre
      h: -0.07,        // board bottom height above waterline (m). ~-0.07 floating, 0.15–0.6 flying
      pitch: 0,        // deg, nose up +
      speed: 0,        // m/s, drives water scroll and spray
      throttle: 0,     // 0..1 shown on HUD and controller glow
      pose: P.prone,
      ghost: null,     // optional comparison pose drawn dashed in coral
      vectors: null,   // {lift, weight, thrust, drag} magnitudes ~0..1.5
      marks: null,     // joint names to ring: ['kF','hip']
      angles: null,    // [['fB','kB','hip'], ...] show inner joint angles
      notes: null,     // [{at:'hip' | [x,y] (board-local) | {wx,wy} (world m), text, dx, dy, tone:'good'|'bad'|'info'}]
      plumb: false,    // dashed line from rider centre of mass down to the deck
      foil: {}         // overrides: mastLen, mastX, chord, thick, stabChord, stabAngle, wingAngle
    };
  };
  EF.FOIL = { mastLen: 0.75, mastX: -0.1, chord: 0.2, thick: 0.034, stabChord: 0.11, stabAngle: -2, wingAngle: 2, fuseFront: 0.24, fuseBack: 0.6 };

  EF.lerpState = function (a, b, t) {
    const o = Object.assign({}, b);
    for (const k of ['x', 'h', 'pitch', 'speed', 'throttle']) o[k] = lerp(a[k] ?? 0, b[k] ?? 0, t);
    o.pose = EF.lerpPose(a.pose || P.prone, b.pose || P.prone, t);
    if (a.ghost && b.ghost) o.ghost = EF.lerpPose(a.ghost, b.ghost, t); else o.ghost = t < 0.5 ? a.ghost : b.ghost;
    if (a.vectors || b.vectors) {
      const va = a.vectors || {}, vb = b.vectors || {};
      o.vectors = {};
      for (const k of ['lift', 'weight', 'thrust', 'drag']) o.vectors[k] = lerp(va[k] || 0, vb[k] || 0, t);
    }
    const fa = Object.assign({}, EF.FOIL, a.foil), fb = Object.assign({}, EF.FOIL, b.foil);
    o.foil = {};
    for (const k in EF.FOIL) o.foil[k] = lerp(fa[k], fb[k], t);
    for (const k of ['marks', 'angles', 'notes', 'plumb']) o[k] = t < 0.5 ? a[k] : b[k];
    return o;
  };
  // fill missing fields so keyframes can be terse
  EF.full = s => Object.assign(EF.defaultState(), s);

  /* ---------- Scene ---------- */
  let uid = 0;
  class Scene {
    constructor(host, opts) {
      opts = Object.assign({ w: 900, h: 520, waterY: 300, px: 120, cx: null, hud: true, label: '' }, opts || {});
      this.o = opts;
      this.W = opts.w; this.H = opts.h; this.WY = opts.waterY; this.PX = opts.px;
      this.cx = opts.cx != null ? opts.cx : opts.w / 2;
      this.id = 'ef' + (++uid);
      const svg = this.svg = el('svg', { viewBox: `0 0 ${this.W} ${this.H}`, class: 'scene', role: 'img', 'aria-label': opts.label || 'eFoil rider side view', preserveAspectRatio: 'xMidYMid meet' }, host);
      const id = this.id;
      const defs = el('defs', null, svg);
      defs.innerHTML = `
        <linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sky-top)"/><stop offset="1" stop-color="var(--sky-low)"/></linearGradient>
        <linearGradient id="${id}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sea-top)"/><stop offset="1" stop-color="var(--sea-deep)"/></linearGradient>
        <linearGradient id="${id}board" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--board-hi)"/><stop offset="1" stop-color="var(--board)"/></linearGradient>
        <marker id="${id}ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>`;
      this.gSky = el('rect', { x: -20, y: -20, width: this.W + 40, height: this.WY + 20, fill: `url(#${id}sky)` }, svg);
      this.gSea = el('rect', { x: -20, y: this.WY, width: this.W + 40, height: this.H - this.WY + 20, fill: `url(#${id}sea)` }, svg);
      this.gRip = el('g', { class: 'ripples' }, svg);
      this.ripples = [];
      let s = 7 + uid;
      const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < 26; i++) {
        const y = this.WY + 14 + rnd() * (this.H - this.WY - 20);
        const len = 10 + rnd() * 34;
        const r = { x: rnd() * this.W, y, len, depth: (y - this.WY) / (this.H - this.WY), n: el('line', { y1: y, y2: y, class: 'rip' }, this.gRip) };
        this.ripples.push(r);
      }
      this.gWake = el('g', { class: 'wake' }, svg);
      this.gGhost = el('g', { class: 'ghost' }, svg);
      this.gBoard = el('g', null, svg);
      this.drawBoard();
      this.gRider = el('g', { class: 'rider' }, this.gBoard);
      this.rider = {};
      for (const k of ['legB', 'armB', 'legF', 'torso', 'armF']) this.rider[k] = el('path', { class: 'limb ' + k }, this.gRider);
      this.rider.head = el('circle', { r: 0.105, class: 'head' }, this.gRider);
      this.rider.helmet = el('path', { class: 'helmet' }, this.gRider);
      this.rider.remote = el('rect', { width: 0.07, height: 0.13, rx: 0.02, class: 'remote' }, this.gRider);
      this.gFront = el('rect', { x: -20, y: this.WY, width: this.W + 40, height: this.H - this.WY + 20, class: 'sea-front' }, svg);
      this.surf = el('path', { class: 'surface' }, svg);
      this.gSpray = el('g', { class: 'spray' }, svg);
      this.gMarks = el('g', { class: 'marks' }, svg);
      this.gVec = el('g', { class: 'vectors' }, svg);
      this.gNotes = el('g', { class: 'notes' }, svg);
      if (opts.hud) {
        this.hud = el('g', { class: 'hud', transform: `translate(${this.W - 170},20)` }, svg);
        el('rect', { width: 150, height: 66, rx: 10, class: 'hud-bg' }, this.hud);
        this.hudSpeed = el('text', { x: 14, y: 36, class: 'hud-num' }, this.hud);
        el('text', { x: 14, y: 54, class: 'hud-lbl' }, this.hud).textContent = 'km/h';
        el('text', { x: 84, y: 22, class: 'hud-lbl' }, this.hud).textContent = 'Throttle';
        el('rect', { x: 84, y: 32, width: 52, height: 10, rx: 5, class: 'hud-track' }, this.hud);
        this.hudThr = el('rect', { x: 84, y: 32, width: 0, height: 10, rx: 5, class: 'hud-fill' }, this.hud);
      }
      if (opts.top) this.buildTop(host);
      this.phase = 0; this.offset = 0; this.last = null;
      this.state = EF.full({});
      EF.scenes.push(this);
    }
    /* Top view strip under the side view: board from above, where the feet (or knees, hands, chest) sit,
       the mast, and the rider's centre of gravity, with a short readout. */
    buildTop(host) {
      const TS = 250, W = 900, H = 180, CX = 30 + 0.84 * TS, CY = 90;
      this.T = { TS, W, H, CX, CY, x: v => CX + v * TS, z: v => CY - v * TS };
      const T = this.T, f = v => f1(v);
      const svg = this.topSvg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'topview', role: 'img', 'aria-label': 'Top view of the board showing foot position and centre of gravity' }, host);
      const bx = T.x, bz = T.z;
      el('path', { class: 'tv-board', d: `M${f(bx(-0.8))} ${f(bz(0.27))} C${f(bx(0.1))} ${f(bz(0.32))} ${f(bx(0.55))} ${f(bz(0.29))} ${f(bx(0.84))} ${f(bz(0))} C${f(bx(0.55))} ${f(bz(-0.29))} ${f(bx(0.1))} ${f(bz(-0.32))} ${f(bx(-0.8))} ${f(bz(-0.27))} Q${f(bx(-0.85))} ${f(bz(0))} ${f(bx(-0.8))} ${f(bz(0.27))} Z` }, svg);
      el('rect', { class: 'tv-pad', x: f(bx(-0.76)), y: f(bz(0.21)), width: f(1.18 * TS), height: f(0.42 * TS), rx: 14 }, svg);
      this.tvMast = el('g', null, svg);
      this.tvBody = el('g', null, svg);
      this.tvCog = el('g', null, svg);
      const R = 470;
      el('text', { x: R, y: 38, class: 'tv-h' }, svg).textContent = 'Top view';
      const row = (y, sym) => {
        const g = el('g', null, svg);
        if (sym === 'cog') this.cogSym(g, R + 12, y - 9, 11);
        else el('rect', { x: R + 6, y: y - 21, width: 12, height: 24, rx: 3, class: 'tv-mastbox' }, g);
        return el('text', { x: R + 34, y, class: 'tv-t' }, svg);
      };
      this.tvCogTxt = row(88, 'cog');
      this.tvSplitTxt = el('text', { x: R + 34, y: 132, class: 'tv-t tv-split' }, svg);
      row(168, 'mast').textContent = 'Mast';
    }
    cogSym(g, x, y, r) {
      el('circle', { cx: f1(x), cy: f1(y), r, class: 'tv-cog' }, g);
      el('path', { d: `M${f1(x)} ${f1(y)} L${f1(x)} ${f1(y - r)} A${r} ${r} 0 0 1 ${f1(x + r)} ${f1(y)} Z M${f1(x)} ${f1(y)} L${f1(x)} ${f1(y + r)} A${r} ${r} 0 0 1 ${f1(x - r)} ${f1(y)} Z`, class: 'tv-cogq' }, g);
    }
    drawTop(F) {
      const T = this.T, st = this.state, p = st.pose, bx = T.x, bz = T.z, TS = T.TS;
      const gm = this.tvMast, gb = this.tvBody, gc = this.tvCog;
      gm.innerHTML = ''; gb.innerHTML = ''; gc.innerHTML = '';
      // mast plate and the line it sits on
      const mx = bx(F.mastX);
      el('line', { x1: f1(mx), x2: f1(mx), y1: f1(bz(0.3)), y2: f1(bz(-0.3)), class: 'tv-mastline' }, gm);
      el('rect', { x: f1(mx - 6), y: f1(T.CY - 12), width: 12, height: 24, rx: 3, class: 'tv-mastbox' }, gm);
      // body contact with the deck
      const low = (k, lim) => p[k][1] < lim;
      const cap = (a, b, z, w) => el('line', { x1: f1(bx(a[0])), y1: f1(bz(z)), x2: f1(bx(b[0])), y2: f1(bz(z)), class: 'tv-contact', 'stroke-width': f1(w * TS) }, gb);
      const foot = (a, ang) => {
        const c = [bx(a[0] + 0.05), T.CY];
        el('rect', { x: f1(c[0] - 0.13 * TS), y: f1(c[1] - 0.05 * TS), width: f1(0.26 * TS), height: f1(0.1 * TS), rx: f1(0.05 * TS), class: 'tv-foot', transform: `rotate(${ang} ${f1(c[0])} ${f1(c[1])})` }, gb);
      };
      const standF = low('fF', 0.13) && !low('kF', 0.22), standB = low('fB', 0.13) && !low('kB', 0.22);
      if (low('hip', 0.24) && low('sh', 0.3)) cap(p.hip, p.sh, 0, 0.3);
      if (low('hd', 0.34)) el('circle', { cx: f1(bx(p.hd[0])), cy: T.CY, r: f1(0.1 * TS), class: 'tv-contact-fill' }, gb);
      [['F', 0.09, standF, 55], ['B', -0.09, standB, 82]].forEach(([s, z, stand, ang]) => {
        const f = p['f' + s], k = p['k' + s];
        if (stand) foot(f, ang);
        else {
          if (low('k' + s, 0.22) && f[1] < 0.22) cap(k, f, z, 0.11);
          if (low('hip', 0.24) && low('k' + s, 0.22)) cap(p.hip, k, z, 0.13);
        }
        const e = p['el' + s], h = p['ha' + s];
        if (h[1] < 0.15) {
          if (e[1] < 0.15) cap(e, h, z > 0 ? 0.22 : -0.22, 0.07);
          el('circle', { cx: f1(bx(h[0])), cy: f1(bz(z > 0 ? 0.24 : -0.24)), r: f1(0.045 * TS), class: 'tv-contact-fill' }, gb);
        }
      });
      // centre of gravity projected onto the deck
      const c = EF.com(p)[0], cxp = bx(c);
      const d = c - F.mastX, cm = Math.round(Math.abs(d) * 100);
      if (cm >= 2) el('line', { x1: f1(mx), x2: f1(cxp), y1: f1(T.CY + 0.2 * TS), y2: f1(T.CY + 0.2 * TS), class: 'tv-gap' }, gc);
      el('line', { x1: f1(cxp), x2: f1(cxp), y1: f1(T.CY - 12), y2: f1(T.CY + 0.2 * TS), class: 'tv-gapv' }, gc);
      this.cogSym(gc, cxp, T.CY, 12);
      this.tvCogTxt.textContent = cm < 2 ? 'CoG right over the mast' : `CoG ${cm} cm ${d > 0 ? 'ahead of' : 'behind'} mast`;
      let split = '';
      if (standF && standB) {
        const fr = clamp((c - p.fB[0]) / (p.fF[0] - p.fB[0]), 0, 1);
        const pf = Math.round(fr * 20) * 5;
        split = `Front ${pf}% \u00b7 Back ${100 - pf}%`;
      } else if (low('hip', 0.24)) split = 'Lying on the deck';
      else if (standF || standB) split = 'One foot planted';
      else split = 'On the knees';
      this.tvSplitTxt.textContent = split;
    }
    drawBoard() {
      const g = this.gBoard, id = this.id;
      this.gFoil = el('g', { class: 'foil' }, g);
      this.mast = el('rect', { class: 'mast' }, this.gFoil);
      this.fuse = el('path', { class: 'fuse' }, this.gFoil);
      this.wing = el('path', { class: 'wing' }, this.gFoil);
      this.stab = el('path', { class: 'wing stab' }, this.gFoil);
      this.pod = el('ellipse', { class: 'pod' }, this.gFoil);
      this.prop = el('ellipse', { class: 'prop' }, this.gFoil);
      // board hull: tail at -0.82, nose at 0.82, deck y=0, bottom y=-0.13
      el('path', { d: 'M-0.82 0 L0.56 0 Q0.78 -0.01 0.84 -0.07 Q0.8 -0.12 0.62 -0.13 L-0.82 -0.13 Z', fill: `url(#${id}board)`, class: 'hull' }, g);
      el('path', { d: 'M-0.78 0.004 L0.44 0.004', class: 'pad' }, g);
      el('path', { d: 'M-0.3 -0.04 L0.3 -0.04', class: 'hatch' }, g);
    }
    // board-local -> svg px
    toPx(lx, ly, st) {
      st = st || this.state;
      const PX = this.PX, a = -st.pitch * D2R;
      const sx = lx * PX, sy = -ly * PX;
      const ox = this.cx + st.x * PX, oy = this.WY - (st.h + 0.13) * PX;
      return [ox + sx * Math.cos(a) - sy * Math.sin(a), oy + sx * Math.sin(a) + sy * Math.cos(a)];
    }
    world(wx, wy) { return [this.cx + wx * this.PX, this.WY - wy * this.PX]; }
    limb(pts) { return 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L'); }
    set(st) {
      st = this.state = EF.full(st);
      const F = Object.assign({}, EF.FOIL, st.foil);
      const p = st.pose;
      const PX = this.PX;
      this.gBoard.setAttribute('transform', `translate(${f1(this.cx + st.x * PX)} ${f1(this.WY - (st.h + 0.13) * PX)}) rotate(${f1(-st.pitch)}) scale(${PX} ${-PX})`);
      // foil
      const top = -0.13, bot = top - F.mastLen, mx = F.mastX;
      this.mast.setAttribute('x', mx - 0.018); this.mast.setAttribute('y', bot); this.mast.setAttribute('width', 0.036); this.mast.setAttribute('height', F.mastLen);
      this.fuse.setAttribute('d', `M${mx + F.fuseFront} ${bot} L${mx - F.fuseBack} ${bot}`);
      this.wing.setAttribute('d', airfoil(mx + F.fuseFront - 0.02, bot, F.chord, F.thick, F.wingAngle));
      this.stab.setAttribute('d', airfoil(mx - F.fuseBack + F.stabChord * 0.55, bot, F.stabChord, 0.016, F.stabAngle));
      const podY = top - F.mastLen * 0.55;
      this.pod.setAttribute('cx', mx + 0.02); this.pod.setAttribute('cy', podY); this.pod.setAttribute('rx', 0.14); this.pod.setAttribute('ry', 0.035);
      this.prop.setAttribute('cx', mx - 0.13); this.prop.setAttribute('cy', podY); this.prop.setAttribute('rx', 0.012); this.prop.setAttribute('ry', 0.075);
      this.prop.style.opacity = st.throttle > 0.02 ? 0.55 : 1;
      // rider
      const toe = (a, k) => [a[0] + SEG.foot * 0.8, a[1] - 0.06];
      const R = this.rider;
      R.legB.setAttribute('d', this.limb([toe(p.fB), p.fB, p.kB, p.hip]));
      R.legF.setAttribute('d', this.limb([toe(p.fF), p.fF, p.kF, p.hip]));
      R.torso.setAttribute('d', this.limb([p.hip, p.sh]));
      R.armB.setAttribute('d', this.limb([p.sh, p.elB, p.haB]));
      R.armF.setAttribute('d', this.limb([p.sh, p.elF, p.haF]));
      R.head.setAttribute('cx', f1(p.hd[0])); R.head.setAttribute('cy', f1(p.hd[1]));
      const hx = p.hd[0], hy = p.hd[1];
      R.helmet.setAttribute('d', `M${f1(hx - 0.115)} ${f1(hy)} A0.115 0.115 0 0 0 ${f1(hx + 0.115)} ${f1(hy)} Z`);
      R.helmet.setAttribute('d', `M${f1(hx - 0.118)} ${f1(hy - 0.01)} A0.118 0.118 0 0 1 ${f1(hx + 0.118)} ${f1(hy - 0.01)} Z`);
      R.remote.setAttribute('x', f1(p.haB[0] - 0.035)); R.remote.setAttribute('y', f1(p.haB[1] - 0.065));
      R.remote.classList.toggle('on', st.throttle > 0.02);
      // ghost
      this.gGhost.innerHTML = '';
      if (st.ghost) {
        const g = el('g', { transform: this.gBoard.getAttribute('transform') }, this.gGhost);
        const q = st.ghost;
        for (const pts of [[toe(q.fB), q.fB, q.kB, q.hip], [toe(q.fF), q.fF, q.kF, q.hip], [q.hip, q.sh], [q.sh, q.elF, q.haF]]) el('path', { d: this.limb(pts), class: 'ghost-limb' }, g);
        el('circle', { cx: q.hd[0], cy: q.hd[1], r: 0.105, class: 'ghost-limb' }, g);
      }
      // HUD
      if (this.hud) {
        this.hudSpeed.textContent = Math.round(st.speed * 3.6);
        this.hudThr.setAttribute('width', f1(52 * clamp(st.throttle, 0, 1)));
      }
      this.drawSurface();
      this.drawSpray(F, podY);
      this.drawOverlays();
      if (this.topSvg) this.drawTop(F);
    }
    drawSurface() {
      const W = this.W, WY = this.WY, sp = this.state.speed;
      let d = `M-20 ${WY}`;
      const amp = 2.2 + Math.min(sp, 8) * 0.25;
      for (let x = -20; x <= W + 20; x += 20) d += ` L${x} ${f1(WY + Math.sin(x / 46 + this.phase) * amp + Math.sin(x / 17 - this.phase * 1.7) * 0.8)}`;
      this.surf.setAttribute('d', d);
    }
    drawSpray(F, podY) {
      const st = this.state, g = this.gSpray, wk = this.gWake;
      g.innerHTML = ''; wk.innerHTML = '';
      const sp = st.speed;
      if (sp < 0.4) return;
      const WY = this.WY;
      const deckWorld = st.h + 0.13;
      // board in the water: bow wave and stern wash
      if (st.h < 0.04) {
        const bow = this.toPx(0.62, -0.12), tail = this.toPx(-0.82, -0.12);
        const k = Math.min(1, sp / 5);
        el('path', { d: `M${f1(bow[0] - 20)} ${WY} Q${f1(bow[0] + 8)} ${f1(WY - 20 * k)} ${f1(bow[0] + 26)} ${WY}`, class: 'foam' }, g);
        el('path', { d: `M${f1(tail[0] + 6)} ${WY} Q${f1(tail[0] - 30)} ${f1(WY - 10 * k)} ${f1(tail[0] - 90 * k - 10)} ${WY + 2}`, class: 'foam' }, g);
      }
      // mast slicing the surface
      const mTop = this.toPx(F.mastX, -0.13), mBot = this.toPx(F.mastX, -0.13 - F.mastLen);
      if (mTop[1] < WY && mBot[1] > WY) {
        const t = (WY - mTop[1]) / (mBot[1] - mTop[1]);
        const x = lerp(mTop[0], mBot[0], t);
        const k = Math.min(1, sp / 7);
        el('path', { d: `M${f1(x + 4)} ${WY} Q${f1(x - 10)} ${f1(WY - 22 * k)} ${f1(x - 40 * k - 8)} ${f1(WY - 4)}`, class: 'foam' }, g);
        el('path', { d: `M${f1(x - 2)} ${WY} L${f1(x - 120 * k)} ${WY + 1}`, class: 'foam thin' }, g);
      }
      // prop wash bubbles behind the motor pod
      if (st.throttle > 0.05) {
        const pp = this.toPx(F.mastX - 0.14, podY);
        for (let i = 0; i < 9; i++) {
          const ph = ((this.offset * 0.9 + i * 23) % 200);
          const x = pp[0] - ph * (0.6 + st.throttle * 0.6), y = pp[1] + Math.sin(i * 2.1 + ph / 20) * (3 + ph / 18);
          if (y > WY + 4) el('circle', { cx: f1(x), cy: f1(y), r: f1(1.2 + (i % 3) * 0.8), class: 'bubble', opacity: f1(1 - ph / 200) }, wk);
        }
      }
      // wing breaching the surface: ventilation bubbles
      const wp = this.toPx(F.mastX + F.fuseFront, -0.13 - F.mastLen);
      if (wp[1] < WY + 14) {
        for (let i = 0; i < 6; i++) el('circle', { cx: f1(wp[0] - 10 - i * 9), cy: f1(WY + 4 + (i % 2) * 6), r: 3, class: 'bubble big' }, g);
      }
    }
    drawOverlays() {
      const st = this.state, p = st.pose;
      const gm = this.gMarks, gv = this.gVec, gn = this.gNotes;
      gm.innerHTML = ''; gv.innerHTML = ''; gn.innerHTML = '';
      if (st.plumb) {
        const c = EF.com(p), a = this.toPx(c[0], c[1]), b = this.toPx(c[0], 0);
        el('line', { x1: f1(a[0]), y1: f1(a[1]), x2: f1(b[0]), y2: f1(b[1]), class: 'plumb' }, gm);
        el('circle', { cx: f1(a[0]), cy: f1(a[1]), r: 6, class: 'com' }, gm);
      }
      if (st.marks) for (const k of st.marks) {
        const q = this.toPx(p[k][0], p[k][1]);
        el('circle', { cx: f1(q[0]), cy: f1(q[1]), r: 11, class: 'mark' }, gm);
      }
      if (st.angles) for (const [a, j, b] of st.angles) {
        const ang = EF.jointAngle(p, a, j, b);
        const q = this.toPx(p[j][0], p[j][1]);
        const t = el('text', { x: f1(q[0] + 14), y: f1(q[1] + 5), class: 'angle' }, gm);
        t.textContent = Math.round(ang) + '°';
      }
      if (st.vectors) {
        const v = st.vectors, F = Object.assign({}, EF.FOIL, st.foil), L = 80;
        const bot = -0.13 - F.mastLen;
        const arrow = (from, dx, dy, cls, label, lx, ly) => {
          if (Math.hypot(dx, dy) < 4) return;
          el('line', { x1: f1(from[0]), y1: f1(from[1]), x2: f1(from[0] + dx), y2: f1(from[1] + dy), class: 'vec ' + cls, 'marker-end': `url(#${this.id}ah)` }, gv);
          const t = el('text', { x: f1(from[0] + dx + (lx || 0)), y: f1(from[1] + dy + (ly || 0)), class: 'vec-lbl ' + cls }, gv);
          t.textContent = label;
        };
        const a = -st.pitch * D2R;
        const up = [Math.sin(a), -Math.cos(a)]; // board-normal in px space
        const wing = this.toPx(F.mastX + F.fuseFront - 0.1, bot);
        if (v.lift) arrow(wing, up[0] * L * v.lift, up[1] * L * v.lift, 'lift', 'Lift', 6, 4);
        const c = EF.com(p), cp = this.toPx(c[0], c[1]);
        if (v.weight) arrow(cp, 0, L * v.weight, 'weight', 'Weight', -66, -4);
        const prop = this.toPx(F.mastX - 0.13, -0.13 - F.mastLen * 0.55);
        // thrust starts ahead of the wing's leading edge and drag behind the stabilizer, so neither crosses the lift arrow
        const thr = this.toPx(F.mastX + F.fuseFront - 0.02 + F.chord / 2 + 0.06, -0.13 - F.mastLen * 0.55);
        if (v.thrust) arrow(thr, L * v.thrust * Math.cos(a), L * v.thrust * Math.sin(a), 'thrust', 'Thrust', 6, -8);
        const drg = this.toPx(F.mastX - F.fuseBack - 0.04, bot);
        if (v.drag) arrow(drg, -L * v.drag, 0, 'drag', 'Drag', -36, 18);
      }
      if (st.notes) for (const n of st.notes) {
        let q;
        if (typeof n.at === 'string') q = this.toPx(p[n.at][0], p[n.at][1]);
        else if (Array.isArray(n.at)) q = this.toPx(n.at[0], n.at[1]);
        else q = this.world(n.at.wx, n.at.wy);
        const dx = n.dx != null ? n.dx : 70, dy = n.dy != null ? n.dy : -40;
        const tx = clamp(q[0] + dx, 8, this.W - 8), ty = clamp(q[1] + dy, 20, this.H - 10);
        const lead = el('line', { x1: f1(q[0]), y1: f1(q[1]), x2: f1(tx), y2: f1(ty + 4), class: 'leader ' + (n.tone || 'info') }, gn);
        el('circle', { cx: f1(q[0]), cy: f1(q[1]), r: 3.5, class: 'dot ' + (n.tone || 'info') }, gn);
        const lines = String(n.text).split('\n');
        const anchor = dx < 0 ? 'end' : 'start';
        const t = el('text', { x: f1(tx + (dx < 0 ? -6 : 6)), y: f1(ty), class: 'note ' + (n.tone || 'info'), 'text-anchor': anchor }, gn);
        lines.forEach((ln, i) => { const s = el('tspan', { x: f1(tx + (dx < 0 ? -6 : 6)), dy: i ? '1.15em' : 0 }, t); s.textContent = ln; });
        this.fitNote(t, lead, tx, ty);
      }
    }
    // keep a note label fully inside the scene (labels get bigger on phones, so measure the real text)
    fitNote(t, lead, tx, ty) {
      let b;
      try { b = t.getBBox(); } catch (e) { return; }
      if (!b || !b.width) return;
      const m = 8;
      let sx = 0, sy = 0;
      if (b.x < m) sx = m - b.x; else if (b.x + b.width > this.W - m) sx = this.W - m - b.x - b.width;
      if (b.y < m) sy = m - b.y; else if (b.y + b.height > this.H - m) sy = this.H - m - b.y - b.height;
      if (!sx && !sy) return;
      t.setAttribute('transform', `translate(${f1(sx)} ${f1(sy)})`);
      // re-aim the leader at the nearest edge of the moved label
      lead.setAttribute('x2', f1(clamp(tx, b.x + sx, b.x + sx + b.width)));
      lead.setAttribute('y2', f1(clamp(ty + 4 + sy, b.y + sy, b.y + sy + b.height)));
    }
    // advance ambient motion (water, ripples, bubbles)
    tick(dt) {
      const sp = this.state.speed;
      this.phase += dt * (1.2 + sp * 0.35);
      this.offset += dt * 60;
      for (const r of this.ripples) {
        r.x -= dt * sp * this.PX * (0.5 + r.depth * 0.5);
        r.x -= dt * 6;
        if (r.x + r.len < -10) r.x += this.W + r.len + 20;
        const stretch = 1 + Math.min(sp, 8) * 0.35;
        r.n.setAttribute('x1', f1(r.x)); r.n.setAttribute('x2', f1(r.x + r.len * stretch));
      }
      this.drawSurface();
      const F = Object.assign({}, EF.FOIL, this.state.foil);
      this.drawSpray(F, -0.13 - F.mastLen * 0.55);
    }
  }
  EF.Scene = Scene;

  // airfoil cross-section path centred on chord midpoint (cx, cy), nose toward +x, angle in deg (nose-up +)
  function airfoil(cx, cy, chord, thick, angle) {
    const n = 14, top = [], botm = [];
    for (let i = 0; i <= n; i++) {
      const x = i / n;
      const t = 5 * thick * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4) / 0.1 * 0.1;
      const camber = 0.04 * chord * (1 - (2 * x - 1) ** 2) * 0.6;
      top.push([x, camber / chord + t / chord]); botm.push([x, camber / chord - t / chord * 0.7]);
    }
    const a = angle * D2R, ca = Math.cos(a), sa = Math.sin(a);
    const P = ([x, y]) => {
      const lx = (0.5 - x) * chord, ly = y * chord; // x=0 is leading edge at +chord/2
      return f1(cx + lx * ca - ly * sa) + ' ' + f1(cy + lx * sa + ly * ca);
    };
    return 'M' + top.map(P).join(' L') + ' L' + botm.reverse().map(P).join(' L') + ' Z';
  }
  EF.airfoil = airfoil;

  // label sizes change when the web font arrives and at the phone breakpoint: redraw static scenes then
  const relayout = () => { for (const sc of EF.scenes) sc.set(sc.state); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  if (window.matchMedia) { const mq = window.matchMedia('(max-width:600px)'); (mq.addEventListener ? mq.addEventListener('change', relayout) : mq.addListener(relayout)); }

  /* ---------- Shared ticker: one rAF for all visible scenes ---------- */
  const live = new Set();
  let last = null;
  function loop(ts) {
    const dt = last == null ? 0 : Math.min(0.05, (ts - last) / 1000);
    last = ts;
    for (const fn of live) fn(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  EF.onFrame = fn => { live.add(fn); return () => live.delete(fn); };

  // visibility helper
  EF.whenVisible = function (node, cb) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    const io = new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), { threshold: 0.05 });
    io.observe(node);
  };

  /* ---------- Player: keyframed lesson with step list + scrubber ----------
     keys: [{t: seconds, s: partial state, step?: {title, text}}]  (t ascending; first t = 0)
     Steps are taken from keys that have `step`. The step is "active" from its key until the next step key. */
  EF.Player = function (host, scene, keys, opts) {
    opts = Object.assign({ loop: true, rate: 1, stepsHost: null, ordered: true }, opts || {});
    keys = keys.map(k => Object.assign({}, k, { s: EF.full(k.s) }));
    const dur = keys[keys.length - 1].t;
    let t = 0, playing = !EF.reduced, visible = false;
    const bar = EF.html('div', 'player', host);
    const btn = EF.html('button', 'play', bar);
    btn.type = 'button';
    const range = EF.html('input', 'scrub', bar);
    range.type = 'range'; range.min = 0; range.max = 1000; range.step = 1; range.value = 0;
    range.setAttribute('aria-label', 'Animation position');
    const time = EF.html('span', 'time', bar);
    const stepKeys = keys.filter(k => k.step);
    let list = null, items = [];
    if (opts.stepsHost) {
      list = EF.html(opts.ordered ? 'ol' : 'ul', 'steps', opts.stepsHost);
      items = stepKeys.map((k, i) => {
        const li = EF.html('li', '', list);
        const b = EF.html('button', 'step', li);
        b.type = 'button';
        EF.html('span', 'step-title', b, k.step.title);
        EF.html('span', 'step-text', b, k.step.text);
        b.addEventListener('click', () => { t = k.t + 0.001; setPlaying(false); render(); });
        return li;
      });
    }
    function setPlaying(v) {
      playing = v;
      btn.textContent = playing ? 'Pause' : 'Play';
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    }
    setPlaying(playing);
    btn.addEventListener('click', () => { if (!playing && t >= dur - 0.01 && !opts.loop) t = 0; setPlaying(!playing); });
    range.addEventListener('input', () => { t = range.value / 1000 * dur; setPlaying(false); render(); });
    function stateAt(tt) {
      let i = 0;
      while (i < keys.length - 2 && keys[i + 1].t <= tt) i++;
      const a = keys[i], b = keys[i + 1] || a;
      const span = b.t - a.t;
      const u = span > 0 ? EF.ease(clamp((tt - a.t) / span, 0, 1)) : 0;
      return EF.lerpState(a.s, b.s, u);
    }
    let activeIdx = -1;
    function render() {
      scene.set(stateAt(t));
      range.value = Math.round(t / dur * 1000);
      time.textContent = t.toFixed(1) + ' s';
      let idx = -1;
      stepKeys.forEach((k, i) => { if (t >= k.t) idx = i; });
      if (idx !== activeIdx) {
        activeIdx = idx;
        items.forEach((li, i) => li.classList.toggle('on', i === idx));
        if (opts.onStep) opts.onStep(idx);
      }
    }
    EF.whenVisible(scene.svg, v => { visible = v; });
    EF.onFrame(dt => {
      if (!visible) return;
      if (playing) {
        t += dt * opts.rate;
        if (t >= dur) { if (opts.loop) t = 0; else { t = dur; setPlaying(false); } }
        render();
      }
      if (!EF.reduced) scene.tick(dt);
    });
    render();
    return { seek(tt) { t = tt; render(); }, play() { setPlaying(true); }, pause() { setPlaying(false); }, get t() { return t; }, dur };
  };

  /* Static scene that only animates water (for comparisons / interactive scenes) */
  EF.ambient = function (scene) {
    let visible = false;
    EF.whenVisible(scene.svg, v => { visible = v; });
    EF.onFrame(dt => { if (visible && !EF.reduced) scene.tick(dt); });
  };
})(window.EF);
