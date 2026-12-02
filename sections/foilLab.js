/* Chapter 5: Foil shape lab. Interactive wing designer + flight test of the chosen wing. */
(function (EF) {
  EF.sections.foilLab = function (root) {
    const P = EF.POSES, H = EF.html, S = EF.el, clamp = EF.clamp;
    const RHO = 1025, G = 9.81, SC = 4.8; // water density kg/m\u00b3, gravity, planform px per cm
    const fmt = n => Math.round(n).toLocaleString('en');

    const css = document.createElement('style');
    css.textContent = `
#foil-lab .fl-tip{margin-bottom:22px}
#foil-lab .fl-lab{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:clamp(18px,2.5vw,32px);align-items:start}
#foil-lab .fl-draw,#foil-lab .fl-panel,#foil-lab .fl-meter{background:var(--panel);border-radius:16px;box-shadow:0 0 0 1px var(--line)}
#foil-lab .fl-draw{padding:12px}
#foil-lab .fl-draw svg{display:block;width:100%;height:auto}
#foil-lab .fl-views{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:8px}
#foil-lab .fl-views figure{margin:0;background:var(--bg);border-radius:12px;box-shadow:0 0 0 1px var(--line);padding:6px 8px 8px}
#foil-lab figcaption,#foil-lab .fl-small{font-size:14px;color:var(--muted)}
#foil-lab .fl-presets{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
#foil-lab .fl-presets button{min-height:44px;padding:8px 14px;border-radius:999px;border:1px solid var(--line);background:var(--bg);font-weight:600;font-size:15px;cursor:pointer}
#foil-lab .fl-presets button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
#foil-lab .fl-row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:10px}
#foil-lab .fl-row label{font-weight:600;font-size:15px}
#foil-lab .fl-row output{font-variant-numeric:tabular-nums;font-weight:700;font-size:15px}
#foil-lab .fl-row input{grid-column:1/-1;width:100%;height:44px;margin:0}
#foil-lab .fl-row.rider{margin-top:8px;padding-top:10px;border-top:1px solid var(--line)}
#foil-lab .fl-figs{margin-top:28px}
#foil-lab .fl-meters{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-top:28px}
#foil-lab .fl-meter{padding:14px 16px}
#foil-lab .fl-meter b{display:flex;justify-content:space-between;gap:8px;font-size:15.5px}
#foil-lab .fl-meter b span{font-variant-numeric:tabular-nums;color:var(--muted);font-weight:600}
#foil-lab .fl-track{height:10px;border-radius:5px;background:var(--line);margin:8px 0;overflow:hidden}
#foil-lab .fl-fill{height:100%;border-radius:5px;background:var(--lift);transition:width .35s ease}
#foil-lab .fl-meter p{font-size:14px;color:var(--muted);line-height:1.45}
#foil-lab .fl-stage{margin-top:clamp(36px,5vw,64px)}
#foil-lab .fl-stage>h3{margin-bottom:6px}
#foil-lab .fl-stage>p{color:var(--muted);max-width:62ch;margin-bottom:18px}
#foil-lab .fl-x{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
#foil-lab .fl-panel{padding:12px 14px 16px}
#foil-lab .fl-panel svg{display:block;width:100%;height:auto;background:var(--bg);border-radius:10px;margin-bottom:10px}
#foil-lab .fl-panel h4{margin:0 0 4px;font-size:16px}
#foil-lab .fl-panel p{font-size:14.5px;color:var(--muted);line-height:1.5}
#foil-lab .fl-panel p+p{margin-top:6px}
#foil-lab .fl-panel p strong{color:var(--ink)}
#foil-lab .w-fill{fill:var(--ink);opacity:.88}
#foil-lab .w-alt{fill:none;stroke:var(--drag);stroke-width:2;stroke-dasharray:5 4}
#foil-lab .w-line{stroke:var(--muted);fill:none}
#foil-lab .w-qc{stroke:var(--lift);stroke-width:2.5;stroke-dasharray:7 5;fill:none}
#foil-lab .w-dim{stroke:var(--ink);stroke-width:1.5;fill:none}
#foil-lab .w-txt{fill:var(--ink);font-weight:700}
#foil-lab .w-mut{fill:var(--muted);font-weight:600}
#foil-lab .w-inv{fill:var(--bg);font-weight:700}
#foil-lab .w-lift{fill:var(--lift-ink);font-weight:700}
@media(max-width:900px){#foil-lab .fl-lab{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){#foil-lab .fl-views{grid-template-columns:minmax(0,1fr)}#foil-lab .fl-plan text{font-size:25px}}`;
    root.appendChild(css);

    const wrap = H('div', 'wrap', root);
    wrap.innerHTML = `
      <div class="chapter-head">
        <div><span class="num">Chapter 5</span><h2 id="foil-lab-h">Foil shape lab</h2></div>
        <p class="lede">The front wing decides how early you fly, how fast you go and how the board turns. Change its size and shape below and watch the drawing, the numbers and the test flight respond.</p>
      </div>
      <p class="tip fl-tip">The figures come from a simplified physics model meant for comparing shapes, not from any manufacturer's data. Real wings with the same numbers can still ride differently.</p>
      <div class="fl-lab">
        <div class="fl-draw">
          <svg class="fl-plan" viewBox="0 0 600 530" role="img" aria-label="Top view of the front wing and stabilizer, drawn to scale"></svg>
          <div class="fl-views">
            <figure><svg class="fl-front" viewBox="0 0 300 120" role="img" aria-label="Front view showing anhedral"></svg><figcaption>Front view, looking from the nose</figcaption></figure>
            <figure><svg class="fl-sec" viewBox="0 0 300 120" role="img" aria-label="Cross-section of the wing at the root"></svg><figcaption>Section at the root, enlarged. Water flows right to left</figcaption></figure>
          </div>
        </div>
        <div class="fl-ctrl">
          <div class="fl-presets" role="group" aria-label="Wing presets"></div>
          <div class="fl-sliders"></div>
        </div>
      </div>
      <div class="facts fl-figs"></div>
      <div class="fl-meters"></div>
      <div class="fl-stage">
        <h3>Test flight with your wing</h3>
        <p>The same rider takes off, cruises and coasts on the wing you designed. The speedometer, the size of the wing section and the speeds in the steps all follow your settings.</p>
        <div class="stage"><div class="screen"></div><div class="steps-host"></div></div>
      </div>
      <div class="sub"><h3>What each shape choice does</h3><p>Every wing is a compromise. These are the main levers and how they feel under your feet.</p><div class="fl-x"></div></div>
      <div class="sub"><h3>Which wing for you</h3><p>Start big and thick, then go smaller and slimmer as your skills grow. Many eFoil brands ship or offer a larger, thicker wing for learning for exactly this reason.</p><div class="fl-x fl-path"></div></div>`;

    /* ---------- state + controls ---------- */
    const PRESETS = {
      'Beginner cruiser': { span: 108, area: 2000, thick: 14, sweep: 4, anh: 1, stab: 320 },
      'All-rounder': { span: 102, area: 1400, thick: 12, sweep: 8, anh: 2, stab: 260 },
      'High-aspect carver': { span: 105, area: 1100, thick: 9, sweep: 16, anh: 3, stab: 200 },
      'Speed wing': { span: 80, area: 800, thick: 9, sweep: 12, anh: 1, stab: 170 }
    };
    const v = Object.assign({ weight: 80 }, PRESETS['Beginner cruiser']);
    const SL = [
      ['span', 'Wingspan', 60, 110, 1, ' cm'], ['area', 'Projected area', 700, 2500, 10, ' cm\u00b2'],
      ['thick', 'Thickness', 8, 16, 0.5, ' % of chord'], ['sweep', 'Sweep', 0, 25, 1, '\u00b0'],
      ['anh', 'Anhedral', 0, 6, 0.5, '\u00b0'], ['stab', 'Stabilizer area', 150, 400, 5, ' cm\u00b2'],
      ['weight', 'Rider weight', 50, 110, 1, ' kg']
    ];
    const inputs = {}, outs = {};
    const sh = wrap.querySelector('.fl-sliders');
    for (const [k, lab, mn, mx, st, unit] of SL) {
      const row = H('div', 'fl-row' + (k === 'weight' ? ' rider' : ''), sh);
      const id = 'fl-' + k;
      const l = H('label', '', row, lab); l.htmlFor = id;
      const o = H('output', '', row); o.htmlFor = id;
      const i = H('input', '', row);
      Object.assign(i, { type: 'range', id, min: mn, max: mx, step: st, value: v[k] });
      i.addEventListener('input', () => { v[k] = +i.value; if (k !== 'weight') markPreset(null); update(); });
      inputs[k] = i; outs[k] = [o, unit];
    }
    const presetBtns = {};
    const ph = wrap.querySelector('.fl-presets');
    for (const name in PRESETS) {
      const b = H('button', '', ph, name); b.type = 'button';
      b.addEventListener('click', () => { Object.assign(v, PRESETS[name]); for (const k in PRESETS[name]) inputs[k].value = v[k]; markPreset(name); update(); });
      presetBtns[name] = b;
    }
    function markPreset(name) { for (const n in presetBtns) presetBtns[n].setAttribute('aria-pressed', n === name ? 'true' : 'false'); }
    markPreset('Beginner cruiser');

    /* ---------- simplified model ---------- */
    // planform chord shape along the half span: tapered with a rounded tip; f(0)=1
    const shapeF = e => (1 - 0.5 * e) * Math.sqrt(Math.max(0, 1 - e ** 4));
    let meanF = 0; for (let i = 0; i < 200; i++) meanF += shapeF((i + 0.5) / 200) / 200;
    function model() {
      const Sm = v.area / 1e4, b = v.span / 100;
      const AR = b * b / Sm;
      const CL = (0.6 + 0.25 * (v.thick - 8) / 8) * (1 - 0.004 * v.sweep);
      const m = v.weight + 25;
      const vto = Math.sqrt(2 * m * G / (RHO * Sm * CL));
      const k = clamp(1.5 + 0.03 * (AR - 6) + 0.015 * (12 - v.thick), 1.35, 1.8);
      const lo = vto * 1.2, hi = Math.max(lo + 0.6, Math.min(vto * k, 45 / 3.6));
      const n = {
        area: (v.area - 700) / 1800, ar: clamp((AR - 4) / 8, 0, 1), th: (v.thick - 8) / 8, sw: v.sweep / 25,
        an: v.anh / 6, stab: (v.stab - 150) / 250, ratio: clamp((v.stab / v.area - 0.1) / 0.2, 0, 1), span: (v.span - 60) / 50
      };
      const sArea = Math.sqrt(4.5 * v.stab);
      return {
        AR, CL, m, vto, lo, hi, cruise: (lo + hi) / 2, n, mc: v.area / v.span,
        cr: v.area / (v.span * meanF), stabSpan: sArea, stabCr: v.stab / (sArea * meanF)
      };
    }
    const kmh = ms => Math.round(ms * 3.6);

    /* ---------- drawings ---------- */
    function half(span, cr, sweep, cx, y0, sc) {
      // returns closed path of a full planform; y0 = root leading edge in px, aft = +y
      const N = 36, tan = Math.tan(sweep * Math.PI / 180), le = [], te = [];
      for (let i = 0; i <= N; i++) {
        const e = i / N, c = cr * shapeF(e), q = e * span / 2 * tan + cr / 4;
        le.push([e * span / 2 * sc, y0 + (q - c / 4) * sc]); te.push([e * span / 2 * sc, y0 + (q + 3 * c / 4) * sc]);
      }
      const R = p => (cx + p[0]).toFixed(1) + ' ' + p[1].toFixed(1), L = p => (cx - p[0]).toFixed(1) + ' ' + p[1].toFixed(1);
      return 'M' + le.map(R).join(' L') + ' L' + te.slice().reverse().map(R).join(' L') + ' L' + te.map(L).join(' L') + ' L' + le.slice().reverse().map(L).join(' L') + 'Z';
    }
    const plan = wrap.querySelector('.fl-plan'), front = wrap.querySelector('.fl-front'), sec = wrap.querySelector('.fl-sec');
    function txt(svg, x, y, s, cls, size, anchor) { const t = S('text', { x, y, class: cls, 'font-size': size, 'text-anchor': anchor || 'middle' }, svg); t.textContent = s; return t; }
    function drawPlan(M) {
      plan.innerHTML = '';
      const cx = 300, y0 = 62, wingQC = y0 + M.cr / 4 * SC, tailQC = wingQC + 62 * SC;
      const mastY = wingQC + 20 * SC, sTan = Math.tan(8 * Math.PI / 180);
      // fuselage, pod, prop, mast
      S('line', { x1: cx, y1: y0 - 10, x2: cx, y2: tailQC + M.stabCr * SC, class: 'w-line', 'stroke-width': 7, 'stroke-linecap': 'round' }, plan);
      S('rect', { x: cx - 3.5 * SC, y: mastY - 14 * SC, width: 7 * SC, height: 26 * SC, rx: 3.5 * SC, class: 'w-line', 'stroke-width': 2 }, plan);
      S('line', { x1: cx - 9 * SC, y1: mastY + 13.5 * SC, x2: cx + 9 * SC, y2: mastY + 13.5 * SC, class: 'w-line', 'stroke-width': 4 }, plan);
      S('ellipse', { cx, cy: mastY, rx: 1.8 * SC, ry: 6 * SC, class: 'w-fill' }, plan);
      S('path', { d: half(v.span, M.cr, v.sweep, cx, y0, SC), class: 'w-fill' }, plan);
      S('path', { d: half(M.stabSpan, M.stabCr, 8, cx, tailQC - M.stabCr / 4 * SC, SC), class: 'w-fill' }, plan);
      // quarter-chord sweep line
      const tip = v.span / 2 * SC, back = v.span / 2 * Math.tan(v.sweep * Math.PI / 180) * SC;
      S('path', { d: `M${cx - tip} ${wingQC + back} L${cx} ${wingQC} L${cx + tip} ${wingQC + back}`, class: 'w-qc' }, plan);
      // span dimension
      S('path', { d: `M${cx - tip} 30 L${cx + tip} 30 M${cx - tip} 22 V38 M${cx + tip} 22 V38`, class: 'w-dim' }, plan);
      txt(plan, cx, 22, 'Span ' + v.span + ' cm', 'w-txt', 21);
      const eL = 0.42, cL = M.cr * shapeF(eL), midL = y0 + (eL * v.span / 2 * Math.tan(v.sweep * Math.PI / 180) + M.cr / 4 + cL / 4) * SC;
      txt(plan, cx - tip * eL, midL + 7, fmt(v.area) + ' cm\u00b2', 'w-inv', 20);
      txt(plan, cx + tip * 0.62, wingQC + back * 0.75 + M.cr * 0.5 * SC + 36, 'Sweep ' + v.sweep + '\u00b0', 'w-lift', 19);
      const sx = cx + M.stabSpan / 2 * SC + 12, sy = tailQC + M.stabCr * 0.2 * SC - 6 + M.stabSpan / 2 * sTan * SC;
      const st = txt(plan, sx, sy, 'Stabilizer', 'w-mut', 19, 'start');
      S('tspan', { x: sx, dy: '1.15em' }, st).textContent = fmt(v.stab) + ' cm\u00b2';
      // keep the mast label clear of the wing's trailing edge (big chord on short span) and above the stabilizer
      let teMax = y0 + M.cr * SC;
      for (let px = 16; px <= 200; px += 8) {
        const e = px / SC / (v.span / 2);
        if (e >= 1) break;
        const c = M.cr * shapeF(e);
        teMax = Math.max(teMax, y0 + (e * v.span / 2 * Math.tan(v.sweep * Math.PI / 180) + M.cr / 4 + 3 * c / 4) * SC);
      }
      const mastLblY = clamp(mastY + 13.5 * SC + 26, teMax + 30, tailQC - M.stabCr / 4 * SC - 10);
      txt(plan, cx - 16, mastLblY, 'Mast and motor', 'w-mut', 19, 'end');
      // scale bar 20 cm
      S('path', { d: `M24 506 H${24 + 20 * SC} M24 498 V514 M${24 + 10 * SC} 502 V510 M${24 + 20 * SC} 498 V514`, class: 'w-dim' }, plan);
      txt(plan, 24 + 20 * SC + 10, 512, '20 cm', 'w-txt', 19, 'start');
      txt(plan, 576, 512, 'Top view, to scale', 'w-mut', 19, 'end');
      // front view
      front.innerHTML = '';
      const fs = 2.4, fy = 72, tipDrop = v.span / 2 * Math.sin(v.anh * Math.PI / 180) * fs, hw = v.span / 2 * fs;
      S('line', { x1: 150, y1: 6, x2: 150, y2: fy, class: 'w-line', 'stroke-width': 5 }, front);
      S('line', { x1: 150 - hw, y1: fy, x2: 150 + hw, y2: fy, class: 'w-dim', 'stroke-dasharray': '4 4', opacity: 0.5 }, front);
      S('path', { d: `M${150 - hw} ${fy + tipDrop} L150 ${fy} L${150 + hw} ${fy + tipDrop}`, class: 'w-line', 'stroke-width': 3 + v.thick * 0.25, style: 'stroke:var(--ink)', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, front);
      S('circle', { cx: 150, cy: fy, r: 6, class: 'w-fill' }, front);
      txt(front, 150 + hw * 0.6, fy + tipDrop + 30, 'Anhedral ' + v.anh + '\u00b0', 'w-lift', 19);
      // section
      sec.innerHTML = '';
      const g = S('g', { transform: 'translate(150 66) scale(240 -240)' }, sec);
      S('path', { d: EF.airfoil(0, 0, 1, v.thick / 100 / 0.85, 0), class: 'w-fill' }, g);
      const tA = v.thick / 100 / 0.85, top = 0.0202 + 0.5 * tA, bot = 0.0202 - 0.35 * tA, dx = 150 + 0.2 * 240;
      S('path', { d: `M${dx} ${66 - top * 240 - 4} V${66 - top * 240 - 18} M${dx} ${66 - bot * 240 + 4} V${66 - bot * 240 + 18}`, class: 'w-dim' }, sec);
      txt(sec, dx + 8, 66 - top * 240 - 12, v.thick + ' % thick', 'w-lift', 19, 'start');
      txt(sec, 150, 112, 'Root chord about ' + Math.round(M.cr) + ' cm', 'w-mut', 18);
    }

    /* ---------- figures + meters ---------- */
    const figs = wrap.querySelector('.fl-figs');
    const FIG = [['ar', 'Aspect ratio: span\u00b2 \u00f7 area'], ['mc', 'Mean chord: area \u00f7 span'], ['to', 'Estimated take-off speed with board and rider'], ['cr', 'Estimated comfortable cruise range']];
    const figEls = {};
    for (const [k, t] of FIG) { const d = H('div', '', figs); figEls[k] = H('strong', '', d); H('span', '', d, t); }
    const METERS = [
      ['lift', 'Low-speed lift and early take-off'], ['speed', 'Top speed and efficiency'], ['turn', 'Turning agility'],
      ['pitch', 'Pitch stability'], ['roll', 'Roll steadiness and forgiveness'], ['glide', 'Glide when coasting, throttle off']
    ];
    const mEls = {};
    const mh = wrap.querySelector('.fl-meters');
    for (const [k, t] of METERS) {
      const d = H('div', 'fl-meter', mh), b = H('b', '', d, t), val = H('span', '', b);
      const tr = H('div', 'fl-track', d), fill = H('div', 'fl-fill', tr);
      tr.setAttribute('role', 'meter'); tr.setAttribute('aria-label', t); tr.setAttribute('aria-valuemin', 0); tr.setAttribute('aria-valuemax', 100);
      mEls[k] = { val, fill, tr, p: H('p', '', d) };
    }
    function meters(M) {
      const n = M.n, to = kmh(M.vto), hiK = kmh(M.hi);
      const areaW = n.area > 0.55 ? 'Large' : n.area < 0.25 ? 'Small' : 'Medium';
      return {
        lift: [(26 - M.vto * 3.6) / 16, `${areaW} area${n.th > 0.55 ? ' and a thick section' : n.th < 0.25 ? ' and a thin section' : ''}: flies from about ${to} km/h at your weight.`],
        speed: [0.45 * (1 - n.area) + 0.35 * n.ar + 0.2 * (1 - n.th) - 0.05 * n.stab, `Comfortable up to about ${hiK} km/h. ` + (n.area > 0.55 ? 'All that area builds drag as you speed up.' : n.th > 0.6 ? 'The thick section adds drag at speed.' : n.ar > 0.6 ? 'A long, slim wing slips through with little drag.' : n.area < 0.25 && n.th < 0.4 ? 'Small, thin wing keeps drag low.' : 'Moderate area and thickness keep drag in check.')],
        turn: [0.35 * (1 - n.ar) + 0.25 * (1 - n.span) + 0.2 * (1 - n.area) + 0.2 * n.an, (n.ar > 0.65 ? 'Long, slim span rolls in slowly and prefers wide, drawn-out carves.' : n.span > 0.75 && n.area > 0.5 ? 'Wide span and lots of area: steady, but slow to roll into a turn.' : n.ar < 0.35 && n.span < 0.6 ? 'Short span pivots quickly into tight turns.' : 'Medium span turns well without feeling twitchy.') + (v.anh >= 3 ? ' Anhedral helps it tip in.' : '')],
        pitch: [0.3 * n.stab + 0.15 * n.ratio + 0.3 * n.sw + 0.25 * n.area, n.sw > 0.5 ? 'Sweep spreads lift fore and aft, which calms pitch.' : n.stab > 0.6 ? 'A big stabilizer holds the nose steady.' : n.stab < 0.25 ? 'Small stabilizer: the nose reacts quickly to foot pressure.' : 'Moderate sweep and stabilizer: steady but responsive.'],
        roll: [0.35 * (1 - n.an) + 0.35 * n.area + 0.2 * n.th + 0.1 * (1 - n.ar), n.an > 0.6 ? 'Strong anhedral makes it loose: it rolls easily and needs active balance.' : n.area > 0.55 ? 'Lots of area and little anhedral: it sits flat and forgives a lean.' : n.th > 0.6 ? 'Thick section stalls gently if you slow down.' : n.area < 0.3 || n.th < 0.3 ? 'Smaller, thinner wing: less margin when you get slow or lean.' : 'Moderate area and anhedral: steady, with some margin when you get slow.'],
        glide: [0.6 * n.ar + 0.25 * n.area + 0.15 * (1 - n.th) - 0.1 * n.stab, n.ar > 0.6 ? 'Low tip losses: it coasts a long way after you release the throttle.' : n.ar < 0.3 ? 'Low aspect ratio loses more energy at the tips, so it slows and settles sooner after you release the throttle.' : 'Coasts a moderate distance with the throttle off.']
      };
    }

    /* ---------- flight test (Player) ----------
       Keyframe speed is a phase value: 0..1 = stop..take-off speed, 1..2 = take-off..cruise. The adapter maps it to m/s. */
    const screen = wrap.querySelector('.screen');
    const scene = new EF.Scene(screen, { w: 900, h: 520, waterY: 300, px: 125, cx: 430, label: 'Rider flying the wing you designed' });
    let M = model();
    const fill = s => String(s).replace('{to}', kmh(M.vto)).replace('{cr}', kmh(M.cruise)).replace('{lo}', kmh(M.lo)).replace('{hi}', kmh(M.hi));
    const view = {
      svg: scene.svg, tick: dt => scene.tick(dt),
      set(st) {
        const p = st.speed;
        st.speed = p <= 1 ? p * M.vto : M.vto + (p - 1) * (M.cruise - M.vto);
        st.foil = Object.assign({}, st.foil, { chord: M.cr / 100, thick: v.thick / 100 * M.cr / 100 / 0.85, stabChord: M.stabCr / 100 });
        if (st.notes) st.notes = st.notes.map(n => Object.assign({}, n, { text: fill(n.text) }));
        scene.set(st);
      }
    };
    const WING = [0.12, -0.88];
    // knees bent, weight centred over the mast while the board is still in the water
    const ready = EF.stand({ bend: 0.55, lean: 22, head: -8, hipX: -0.12, armF: [45, 25] });
    const low = { pose: ready, h: -0.06, pitch: 1, throttle: 0.35, vectors: { lift: 0.3, weight: 0.9, thrust: 0.6, drag: 0.5 }, notes: [{ at: WING, text: 'Not enough lift yet', dx: 60, dy: 60, tone: 'bad' }] };
    const lift = { pose: P.rideBack, h: 0.03, pitch: 4, throttle: 0.5, speed: 1, vectors: { lift: 0.9, weight: 0.9, thrust: 0.6, drag: 0.45 }, notes: [{ at: WING, text: 'Lift equals weight\nat about {to} km/h', dx: 60, dy: 50, tone: 'good' }] };
    const cruise = { pose: P.ride, h: 0.42, throttle: 0.45, speed: 2, vectors: { lift: 0.9, weight: 0.9, thrust: 0.4, drag: 0.4 }, notes: [{ at: WING, text: 'Cruising {lo}\u2013{hi} km/h', dx: 70, dy: 40, tone: 'good' }] };
    const coast = { pose: P.ride, h: 0.34, throttle: 0, speed: 1.25, vectors: { lift: 0.85, weight: 0.9, drag: 0.4 }, notes: [{ at: WING, text: 'Throttle off: gliding', dx: 70, dy: 40, tone: 'info' }] };
    const STEPS = [
      ['Below take-off speed', 'With gentle throttle the board still ploughs. Under about {to} km/h the wing cannot carry you and the board, so keep your knees bent, weight centred, and let the speed build.'],
      ['Lift-off at about {to} km/h', 'At this speed lift matches your weight and the board rises. A bigger or thicker wing gets here sooner; a smaller, thinner one needs more speed.'],
      ['Level off with the front foot', 'As the board climbs, press the front foot a little so the nose settles and the mast stays well in the water.'],
      ['Cruise at about {cr} km/h', 'Your wing is comfortable roughly between {lo} and {hi} km/h. Thrust only has to cancel drag; lift and weight balance.'],
      ['Release the throttle and coast', 'Speed bleeds off. A high-aspect wing keeps gliding longer; a stubby, thick wing slows sooner.'],
      ['Touch down below take-off speed', 'When speed drops under about {to} km/h, lift falls below your weight and the board settles back onto the water.']
    ];
    const K = [
      { t: 0, s: Object.assign({}, low, { speed: 0, h: -0.07, pitch: 0, throttle: 0.1, vectors: { lift: 0, weight: 0.9, thrust: 0.3, drag: 0 }, notes: null }), step: { title: STEPS[0][0], text: STEPS[0][1] } },
      { t: 2.6, s: Object.assign({}, low, { speed: 0.75 }) },
      { t: 3.8, s: lift, step: { title: STEPS[1][0], text: STEPS[1][1] } },
      { t: 5.6, s: Object.assign({}, lift, { h: 0.12, speed: 1.1 }) },
      { t: 6.8, s: { pose: P.rideFront, h: 0.38, pitch: 1, throttle: 0.48, speed: 1.5, vectors: { lift: 0.95, weight: 0.9, thrust: 0.5, drag: 0.4 }, notes: [{ at: 'fF', text: 'Front foot settles the nose', dx: 70, dy: -50, tone: 'good' }] }, step: { title: STEPS[2][0], text: STEPS[2][1] } },
      { t: 8.6, s: Object.assign({}, cruise, { notes: null }) },
      { t: 9.2, s: cruise, step: { title: STEPS[3][0], text: STEPS[3][1] } },
      { t: 12.2, s: cruise },
      { t: 13.6, s: coast, step: { title: STEPS[4][0], text: STEPS[4][1] } },
      { t: 15, s: Object.assign({}, coast, { h: 0.22, speed: 1.05 }) },
      { t: 16.4, s: { pose: P.crouch, h: -0.05, pitch: 1, speed: 0.8, vectors: { lift: 0.5, weight: 0.9, drag: 0.3 }, notes: [{ at: WING, text: 'Below {to} km/h', dx: 60, dy: 60, tone: 'info' }] }, step: { title: STEPS[5][0], text: STEPS[5][1] } },
      { t: 18.2, s: { pose: P.crouch, h: -0.07, speed: 0.25 } },
      { t: 19.4, s: { pose: P.ride, h: -0.07, speed: 0 } }
    ];
    const stepsHost = wrap.querySelector('.steps-host');
    const player = EF.Player(screen, view, K, { stepsHost });
    const stepEls = [...stepsHost.querySelectorAll('.step')];

    /* ---------- update everything ---------- */
    function update() {
      M = model();
      for (const k in outs) outs[k][0].textContent = (k === 'area' || k === 'stab' ? fmt(v[k]) : v[k]) + outs[k][1];
      figEls.ar.textContent = M.AR.toFixed(1);
      figEls.mc.textContent = M.mc.toFixed(1) + ' cm';
      figEls.to.textContent = 'about ' + kmh(M.vto) + ' km/h';
      figEls.cr.textContent = kmh(M.lo) + '\u2013' + kmh(M.hi) + ' km/h';
      const ms = meters(M);
      for (const k in ms) {
        const pct = Math.round(clamp(ms[k][0], 0.04, 1) * 100), e = mEls[k];
        e.fill.style.width = pct + '%'; e.val.textContent = pct; e.tr.setAttribute('aria-valuenow', pct); e.p.textContent = ms[k][1];
      }
      drawPlan(M);
      stepEls.forEach((b, i) => { b.querySelector('.step-title').textContent = fill(STEPS[i][0]); b.querySelector('.step-text').textContent = fill(STEPS[i][1]); });
      player.seek(player.t);
    }
    update();

    /* ---------- explainers ---------- */
    const xh = wrap.querySelectorAll('.fl-x')[0];
    function mini(draw, title, what, feel) {
      const d = H('div', 'fl-panel', xh);
      const s = S('svg', { viewBox: '0 0 220 110', role: 'img', 'aria-label': title }, d);
      draw(s);
      H('h4', '', d, title);
      const p1 = H('p', '', d); p1.innerHTML = '<strong>What it is.</strong> ' + what;
      const p2 = H('p', '', d); p2.innerHTML = '<strong>On the water.</strong> ' + feel;
    }
    const pl = (s, span, cr, sw, cx, y0, sc, cls) => S('path', { d: half(span, cr, sw, cx, y0, sc), class: cls }, s);
    mini(s => { pl(s, 100, 14, 6, 110, 10, 1.7, 'w-fill'); pl(s, 60, 23.5, 4, 110, 46, 1.7, 'w-alt'); txt(s, 110, 104, 'Same area, different aspect ratio', 'w-mut', 13); },
      'Aspect ratio', 'Span squared divided by area. A long, slim wing has a high aspect ratio; a short, wide one has a low one.',
      'High aspect glides and coasts further and is efficient at speed, but rolls in slowly and carves wide. Low aspect turns tighter and feels more forgiving, at the cost of more drag.');
    mini(s => { pl(s, 104, 26, 4, 110, 10, 1.75, 'w-fill'); pl(s, 74, 15, 6, 110, 22, 1.75, 'w-alt'); txt(s, 110, 104, 'Large wing, small wing outline', 'w-mut', 13); },
      'Area', 'The projected area of the wing seen from above, usually quoted in cm\u00b2.',
      'More area lifts you at lower speed and feels calm and stable, but it makes more drag and caps your top speed. Less area needs more speed to fly and feels livelier.');
    mini(s => {
      const g1 = S('g', { transform: 'translate(128 34) scale(160 -160)' }, s), g2 = S('g', { transform: 'translate(128 76) scale(160 -160)' }, s);
      S('path', { d: EF.airfoil(0, 0, 1, 0.16 / 0.85, 0), class: 'w-fill' }, g1); S('path', { d: EF.airfoil(0, 0, 1, 0.08 / 0.85, 0), class: 'w-fill' }, g2);
      txt(s, 6, 38, '16 %', 'w-lift', 13, 'start'); txt(s, 6, 80, '8 %', 'w-mut', 13, 'start');
    }, 'Thickness', 'How deep the wing section is, as a percentage of its chord.',
      'A thicker section makes more lift at low speed and stalls gently, which helps while learning. A thinner one has less drag and goes faster, but stalls more suddenly when you get slow.');
    mini(s => {
      pl(s, 70, 12, 22, 62, 16, 1.55, 'w-fill');
      S('path', { d: 'M135 60 L165 50 L195 60', class: 'w-line', 'stroke-width': 4, style: 'stroke:var(--ink)' }, s);
      S('line', { x1: 132, y1: 50, x2: 198, y2: 50, class: 'w-dim', 'stroke-dasharray': '3 3' }, s);
      S('line', { x1: 165, y1: 18, x2: 165, y2: 50, class: 'w-line', 'stroke-width': 3 }, s);
      txt(s, 62, 104, 'Top view', 'w-mut', 13); txt(s, 165, 84, 'Front view', 'w-mut', 13);
    }, 'Sweep and anhedral', 'Sweep angles the wingtips back. Anhedral tilts the tips down when seen from the front.',
      'Sweep adds pitch stability and a smooth, carving feel, with slightly less low-speed lift. Anhedral makes the wing looser and quicker to roll into carves, but less steady side to side.');
    mini(s => {
      S('line', { x1: 40, y1: 50, x2: 190, y2: 50, class: 'w-line', 'stroke-width': 2.5 }, s);
      S('path', { d: EF.airfoil(160, 50, 52, 9, 2).replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m, x, y) => x + ' ' + (100 - y)), class: 'w-fill' }, s);
      S('path', { d: EF.airfoil(56, 50, 34, 7, -3).replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m, x, y) => x + ' ' + (100 - y)), class: 'w-fill' }, s);
      S('line', { x1: 52, y1: 58, x2: 52, y2: 82, stroke: 'var(--drag)', 'stroke-width': 3 }, s);
      S('path', { d: 'M46 78 L52 88 L58 78 Z', fill: 'var(--drag)' }, s);
      txt(s, 165, 30, 'Front wing', 'w-mut', 13); txt(s, 64, 98, 'Small down force', 'w-mut', 13, 'start');
    }, 'Stabilizer', 'The small rear wing at the end of the fuselage. It usually carries a small down force that balances the front wing, and like the feathers on an arrow it resists changes in pitch.',
      'A bigger stabilizer damps pitch and makes the board feel calm, with a little more drag. A smaller one feels quicker and freer but needs more precise feet.');

    /* ---------- which wing for you ---------- */
    const pathHost = wrap.querySelector('.fl-path');
    const PATH = [
      ['Learning', 'A large, thick wing, often 1,500 cm\u00b2 or more for an average adult. Low take-off speed and a forgiving stall let you fly slowly while you learn balance and height control.', 'Beginner cruiser'],
      ['Getting comfortable', 'Once you take off, fly level and turn both ways without thinking, a medium wing (roughly 1,100\u20131,500 cm\u00b2) is faster, turns tighter and usually uses less battery at a brisk cruise.', 'All-rounder'],
      ['Carving and speed', 'Smaller and higher-aspect wings reward precise feet with long glides, deep carves or top speed. They need more speed to take off and punish late reactions, so step down gradually.', 'High-aspect carver']
    ];
    for (const [t, text, preset] of PATH) {
      const d = H('div', 'fl-panel', pathHost);
      H('h4', '', d, t); H('p', '', d, text);
      const b = H('button', '', d, 'Load ' + preset.toLowerCase());
      Object.assign(b.style, { marginTop: '10px', minHeight: '44px', padding: '8px 14px', borderRadius: '999px', border: '1px solid var(--line)', background: 'var(--bg)', fontWeight: 600, cursor: 'pointer' });
      b.type = 'button';
      b.addEventListener('click', () => { presetBtns[preset].click(); wrap.querySelector('.fl-lab').scrollIntoView({ behavior: EF.reduced ? 'auto' : 'smooth', block: 'start' }); });
    }
    H('p', 'tip warn', H('div', 'sub', wrap), 'Heavier riders take off later on any wing, so size up rather than down if you are above average weight. Whatever the wing, wear a helmet and impact vest and fall away from the foil.').style.marginTop = '0';
  };
})(window.EF);
