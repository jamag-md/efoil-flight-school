/* Chapter 2: From stop to flight. The take-off sequence, why speed makes lift, and common mistakes. */
(function (EF) {
  EF.sections.takeoff = function (root) {
    const P = EF.POSES, H = EF.html;
    const kmh = n => n / 3.6;

    // section-scoped styles
    const css = document.createElement('style');
    css.textContent = `
      #takeoff .lab{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:clamp(16px,2.5vw,28px);align-items:start}
      #takeoff .lab-main{display:grid;gap:14px}
      #takeoff .lab-scene{border-radius:16px;overflow:hidden;background:var(--sky-low);box-shadow:0 0 0 1px var(--line)}
      #takeoff .lab-scene svg.scene{display:block;width:100%;height:auto}
      #takeoff .controls{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 22px}
      #takeoff .ctl label{display:flex;justify-content:space-between;gap:8px;font-weight:600;font-size:15px}
      #takeoff .ctl output{font-variant-numeric:tabular-nums;color:var(--muted);font-weight:500}
      #takeoff .ctl input[type=range]{width:100%;height:44px}
      #takeoff .lab-side{display:grid;gap:14px}
      #takeoff .readout{border-top:2px solid var(--ink);padding-top:10px}
      #takeoff .readout .k{font-size:15px;color:var(--muted);font-weight:600}
      #takeoff .readout strong{display:block;font-family:var(--display);font-stretch:118%;font-weight:800;font-size:clamp(48px,6vw,68px);line-height:1;letter-spacing:-.03em;font-variant-numeric:tabular-nums;margin:6px 0 8px}
      #takeoff .readout strong small{font-size:.36em;font-weight:700;letter-spacing:0;color:var(--muted);margin-left:6px}
      #takeoff .readout p{font-size:15px;color:var(--ink);max-width:44ch;min-height:3em}
      #takeoff .chart{display:block;width:100%;height:auto;background:var(--bg);border-radius:12px;box-shadow:0 0 0 1px var(--line)}
      #takeoff .chart text{font-size:13px;fill:var(--muted)}
      #takeoff .chart .grid{stroke:var(--line);stroke-width:1}
      #takeoff .chart .axis{stroke:var(--muted);stroke-width:1}
      #takeoff .chart .liftc{fill:none;stroke:var(--lift);stroke-width:3.5;stroke-linecap:round}
      #takeoff .chart .wline{stroke:var(--ink);stroke-width:2;stroke-dasharray:6 5}
      #takeoff .chart .wlbl{fill:var(--ink);font-weight:600}
      #takeoff .chart .llbl{fill:var(--lift-ink);font-weight:700}
      #takeoff .chart .tol{stroke:var(--accent);stroke-width:2}
      #takeoff .chart .tolbl{fill:var(--accent);font-weight:700}
      #takeoff .chart .now{stroke:var(--muted);stroke-width:1.5;stroke-dasharray:3 4}
      #takeoff .chart .nowdot{fill:var(--lift);stroke:var(--ink);stroke-width:2}
      #takeoff .chart .todot{fill:var(--bg);stroke:var(--accent);stroke-width:3}
      #takeoff .model{margin-top:18px;font-size:15px;color:var(--muted)}
      #takeoff .safety{margin-top:22px}
      @media(max-width:900px){#takeoff .lab{grid-template-columns:minmax(0,1fr)}}
      @media(max-width:600px){#takeoff .controls{grid-template-columns:minmax(0,1fr)}}`;
    root.appendChild(css);

    const body = H('div', 'wrap', root);
    body.innerHTML = `
        <div class="chapter-head">
          <div><span class="num">Chapter 2</span><h2 id="takeoff-h">From stop to flight</h2></div>
          <p class="lede">Getting up is the hardest part of learning. The trick is to do it in stages: build speed lying down, stand up while the board is still on the water, and only then add enough throttle for the foil to lift you.</p>
        </div>
        <div class="stage">
          <div class="screen"></div>
          <div class="steps-host"></div>
        </div>
        <div class="sub">
          <h3>Why speed creates lift</h3>
          <p>A foil wing makes lift in proportion to the square of your speed: twice as fast gives four times the lift. Slide the speed and watch the yellow curve cross the line for you and your gear. That crossing is your take-off speed.</p>
          <div class="lab">
            <div class="lab-main">
              <div class="lab-scene"></div>
              <div class="controls">
                <div class="ctl"><label for="takeoff-speed">Speed <output id="takeoff-speed-o"></output></label><input type="range" id="takeoff-speed" min="0" max="30" step="0.5" value="12"></div>
                <div class="ctl"><label for="takeoff-weight">Your weight <output id="takeoff-weight-o"></output></label><input type="range" id="takeoff-weight" min="50" max="110" step="1" value="80"></div>
                <div class="ctl"><label for="takeoff-area">Wing area <output id="takeoff-area-o"></output></label><input type="range" id="takeoff-area" min="800" max="2400" step="50" value="1500"></div>
              </div>
            </div>
            <div class="lab-side">
              <div class="readout">
                <span class="k">Take-off speed</span>
                <strong id="takeoff-vto"></strong>
                <p id="takeoff-status" aria-live="polite"></p>
              </div>
              <div class="chart-host"></div>
            </div>
          </div>
          <p class="model">Simplified model: lift = \u00bd \u00d7 water density \u00d7 speed\u00b2 \u00d7 wing area \u00d7 lift coefficient, using seawater at 1025 kg/m\u00b3, a lift coefficient of 0.7 for a beginner wing at take-off angle, and about 25 kg of board, battery and gear. Real take-off also depends on wing angle, stabiliser setting and how you stand, so treat the number as a guide.</p>
        </div>
        <div class="sub">
          <h3>Common take-off mistakes</h3>
          <p>Most failed take-offs come from one of these four. The dashed coral outline shows where you should be instead.</p>
          <div class="compare"></div>
        </div>
        <div class="sub">
          <h3>Typical speeds for each phase</h3>
          <div class="facts">
            <div><strong>6\u20139 km/h</strong><span>About where the board runs flat and steady while you lie down</span></div>
            <div><strong>10\u201312 km/h</strong><span>About right for standing up, with the board still on the water</span></div>
            <div><strong>12\u201318 km/h</strong><span>Typical lift-off range. Bigger wings and lighter riders lift earlier</span></div>
            <div><strong>18\u201322 km/h</strong><span>A relaxed cruise on a beginner wing once you are flying level</span></div>
          </div>
          <p class="tip warn safety">Wear a helmet and impact vest. If you fall, let go of the trigger (on most remotes that stops the motor) and fall flat, away from the board and the foil, never towards the mast.</p>
        </div>`;

    /* ---------- Main player ---------- */
    const screen = body.querySelector('.screen');
    const scene = new EF.Scene(screen, { w: 900, h: 520, waterY: 330, px: 125, cx: 430, label: 'Rider going from lying on the board to flying', top: true });
    const k = (t, s, step) => (step ? { t, s, step } : { t, s });
    const floatS = { h: -0.07, pitch: 0 };
    const prone0 = Object.assign({}, floatS, { pose: P.prone, speed: 0, throttle: 0, notes: [
      { at: 'haB', text: 'Remote in beginner mode', dx: 30, dy: -110, tone: 'info' },
      { at: { wx: -1.9, wy: -0.55 }, text: 'Deep water, clear\nof swimmers', dx: 10, dy: 60, tone: 'info' }] });
    const prone8 = Object.assign({}, floatS, { pose: P.prone, h: -0.06, pitch: 0.5, speed: kmh(8), throttle: 0.24,
      vectors: { thrust: 0.45, drag: 0.4, weight: 1, lift: 0.28 },
      notes: [{ at: 'haB', text: 'Gentle, steady throttle', dx: 30, dy: -110, tone: 'good' }] });
    const knees = { pose: P.kneelLow, h: -0.06, pitch: 0.5, speed: kmh(9), throttle: 0.24, marks: ['haF'],
      vectors: { thrust: 0.45, drag: 0.45, weight: 1, lift: 0.36 },
      notes: [{ at: 'haF', text: 'Hands on the rails', dx: 70, dy: -70, tone: 'good' }] };
    const lunge = { pose: P.lunge, h: -0.06, pitch: 0.5, speed: kmh(10), throttle: 0.24, marks: ['fF'],
      vectors: { thrust: 0.45, drag: 0.45, weight: 1, lift: 0.44 },
      notes: [{ at: 'fF', text: 'Front foot up near your hands', dx: 80, dy: -90, tone: 'good' }] };
    const crouch = { pose: P.crouch, h: -0.06, pitch: 0.5, speed: kmh(10), throttle: 0.24, marks: ['fB'],
      vectors: { thrust: 0.45, drag: 0.45, weight: 1, lift: 0.44 },
      notes: [{ at: 'fB', text: 'Back foot behind the mast', dx: -40, dy: -150, tone: 'good' }, { at: 'haB', text: 'Same throttle', dx: 60, dy: 70, tone: 'info' }] };
    const stand = { pose: P.ride, h: -0.05, pitch: 1, speed: kmh(11), throttle: 0.28, plumb: true,
      vectors: { thrust: 0.5, drag: 0.5, weight: 1, lift: 0.54 },
      notes: [{ at: 'hip', text: 'Hips over the mast', dx: 90, dy: -40, tone: 'good' }, { at: [0.6, -0.1], text: 'Still on the water', dx: 60, dy: 50, tone: 'info' }] };
    const addThr = { pose: P.rideBack, h: -0.02, pitch: 3, speed: kmh(13), throttle: 0.45,
      vectors: { thrust: 0.85, drag: 0.55, weight: 1, lift: 0.7 },
      notes: [{ at: 'haB', text: 'Roll on throttle smoothly', dx: 70, dy: 60, tone: 'good' }, { at: 'fB', text: 'A touch of back foot', dx: -50, dy: -150, tone: 'info' }] };
    const lift = { pose: P.rideBack, h: 0.16, pitch: 5, speed: kmh(16), throttle: 0.55,
      vectors: { thrust: 0.85, drag: 0.6, weight: 1, lift: 1.2 },
      notes: [{ at: [0.14, -0.88], text: 'Lift now beats weight', dx: 90, dy: 30, tone: 'good' }, { at: 'fB', text: 'A touch of back foot', dx: -50, dy: -150, tone: 'info' }] };
    const catchS = { pose: P.rideFront, h: 0.32, pitch: 1.5, speed: kmh(17), throttle: 0.5, marks: ['fF'],
      vectors: { thrust: 0.6, drag: 0.6, weight: 1, lift: 1 },
      notes: [{ at: 'fF', text: 'Front foot stops the climb', dx: 80, dy: -80, tone: 'good' }] };
    const level = { pose: P.ride, h: 0.38, pitch: 0, speed: kmh(18), throttle: 0.5,
      vectors: { thrust: 0.55, drag: 0.55, weight: 1, lift: 1 },
      notes: [{ at: [-0.1, -0.5], text: 'Water about mid-mast', dx: 120, dy: 10, tone: 'good' }] };
    const cruise = { pose: P.ride, h: 0.38, pitch: 0, speed: kmh(18), throttle: 0.42,
      vectors: { thrust: 0.5, drag: 0.5, weight: 1, lift: 1 },
      notes: [{ at: 'haB', text: 'Ease back to a cruise setting', dx: 70, dy: 60, tone: 'good' }, { at: [-0.1, -0.5], text: 'Water about mid-mast', dx: 120, dy: 10, tone: 'info' }] };

    const K = [
      k(0, prone0, { title: 'Lie down in deep water', text: 'Lie in the middle of the board with your hips roughly over the mast, remote in its beginner speed mode, throttle off. Choose deep water, well away from swimmers and moorings.' }),
      k(2.2, prone0),
      k(3.2, Object.assign({}, prone8, { speed: kmh(4) }), { title: 'Gentle throttle while lying down', text: 'Squeeze a little throttle and hold it steady. Let the board settle into a flat, stable run on the surface at about 6\u20139 km/h before you move.' }),
      k(5.2, prone8),
      k(6.6, prone8),
      k(7.8, knees, { title: 'Up to your knees', text: 'Bring your knees up under you around the middle of the board, hands holding the rails. Keep the throttle exactly where it is.' }),
      k(10, knees),
      k(11, lunge, { title: 'Front foot, then back foot', text: 'Plant your front foot just behind your hands, ahead of the mast, then bring the back foot up behind the mast. Rise only to a low crouch, still at the same throttle.' }),
      k(12.6, crouch),
      k(14, crouch),
      k(15.2, stand, { title: 'Stand up, still on the water', text: 'Rise slowly to soft knees, chest up, hips over the mast. The board still rides on the water at about 10\u201312 km/h. Get comfortable here first.' }),
      k(17.6, stand),
      k(18.8, addThr, { title: 'Add throttle until it lifts', text: 'Roll on more throttle smoothly, not in one jab, with a touch of weight on the back foot. The foil lifts you once lift beats weight, often around 12\u201318 km/h depending on wing size and your weight.' }),
      k(20.4, lift),
      k(21.6, catchS, { title: 'Catch the climb with your front foot', text: 'The moment the board rises, shift pressure onto your front foot to stop the climb. Keep the throttle on: lifting off the throttle here drops you back down.' }),
      k(23, level),
      k(25, level),
      k(26, cruise, { title: 'Ease back to cruise', text: 'Once you are level at about mid-mast height, ease the throttle back a little. A foil needs less power to stay up than to get up.' }),
      k(29.5, cruise)
    ];
    // draw lift and weight a little shorter so the weight label clears the thrust label while lying down
    for (const x of K) if (x.s.vectors) x.s = Object.assign({}, x.s, { vectors: Object.assign({}, x.s.vectors, { lift: x.s.vectors.lift * 0.8, weight: x.s.vectors.weight * 0.8 }) });
    EF.Player(screen, scene, K, { stepsHost: body.querySelector('.steps-host') });

    /* ---------- Why speed creates lift ---------- */
    const RHO = 1025, CL = 0.7, G = 9.81, GEAR = 25;
    const lab = new EF.Scene(body.querySelector('.lab-scene'), { w: 640, h: 400, waterY: 250, px: 95, cx: 300, label: 'Board and foil responding to speed' });
    const $ = id => body.querySelector('#' + id);
    const inS = $('takeoff-speed'), inW = $('takeoff-weight'), inA = $('takeoff-area');
    const outS = $('takeoff-speed-o'), outW = $('takeoff-weight-o'), outA = $('takeoff-area-o');
    const vtoEl = $('takeoff-vto'), status = $('takeoff-status');

    // chart
    const C = { l: 46, r: 14, t: 16, b: 40, w: 360, h: 260, vMax: 30, kgMax: 250 };
    const pw = C.w - C.l - C.r, ph = C.h - C.t - C.b;
    const cx = v => C.l + v / C.vMax * pw, cy = kg => C.t + ph - Math.min(kg, C.kgMax * 1.06) / C.kgMax * ph;
    const svg = EF.el('svg', { viewBox: `0 0 ${C.w} ${C.h}`, class: 'chart', role: 'img', 'aria-label': 'Chart of lift in kilograms against speed, with a line for rider and gear weight' }, body.querySelector('.chart-host'));
    const defs = EF.el('defs', null, svg);
    const clip = EF.el('clipPath', { id: 'takeoff-clip' }, defs);
    EF.el('rect', { x: C.l, y: C.t - 6, width: pw + 2, height: ph + 6 }, clip);
    for (let kg = 0; kg <= C.kgMax; kg += 50) {
      EF.el('line', { x1: C.l, x2: C.l + pw, y1: cy(kg), y2: cy(kg), class: kg ? 'grid' : 'axis' }, svg);
      EF.el('text', { x: C.l - 8, y: cy(kg) + 4, 'text-anchor': 'end' }, svg).textContent = kg;
    }
    for (let v = 0; v <= C.vMax; v += 5) EF.el('text', { x: cx(v), y: C.t + ph + 18, 'text-anchor': 'middle' }, svg).textContent = v;
    EF.el('text', { x: C.l + pw / 2, y: C.h - 4, 'text-anchor': 'middle' }, svg).textContent = 'Speed (km/h)';
    EF.el('text', { x: C.l + 4, y: C.t + 12 }, svg).textContent = 'kg the wing holds up';
    const gPlot = EF.el('g', { 'clip-path': 'url(#takeoff-clip)' }, svg);
    const curve = EF.el('path', { class: 'liftc' }, gPlot);
    const wline = EF.el('line', { class: 'wline' }, svg);
    const wlbl = EF.el('text', { class: 'wlbl', 'text-anchor': 'end' }, svg);
    const llbl = EF.el('text', { class: 'llbl', 'text-anchor': 'end' }, svg);
    const tol = EF.el('line', { class: 'tol' }, svg);
    const tolbl = EF.el('text', { class: 'tolbl' }, svg);
    const now = EF.el('line', { class: 'now' }, svg);
    const todot = EF.el('circle', { r: 5.5, class: 'todot' }, svg);
    const nowdot = EF.el('circle', { r: 6, class: 'nowdot' }, gPlot);

    const liftKg = (vKmh, S) => 0.5 * RHO * Math.pow(vKmh / 3.6, 2) * S * CL / G;
    let curH = -0.07, targetH = -0.07, labState = null;
    function update() {
      const v = +inS.value, m = +inW.value + GEAR, area = +inA.value, S = area / 10000;
      outS.textContent = v + ' km/h'; outW.textContent = inW.value + ' kg'; outA.textContent = area + ' cm\u00b2';
      const vto = Math.sqrt(2 * m * G / (RHO * S * CL)) * 3.6;
      vtoEl.innerHTML = '';
      vtoEl.append(vto > 30 ? 'Over 30' : String(Math.round(vto)));
      H('small', '', vtoEl, 'km/h');
      const L = liftKg(v, S), ratio = L / m;
      if (v === 0) status.textContent = `Stopped: the wing makes no lift. The hull floats all ${m} kg of rider and gear.`;
      else if (ratio < 1) status.textContent = `At ${v} km/h the wing carries ${Math.round(L)} of ${m} kg. The hull still floats the rest, so the board stays on the water.`;
      else status.textContent = `Flying. At ${v} km/h the wing could carry ${Math.round(L)} kg, ${Math.round(L - m)} kg more than you need. You trim that away with front-foot pressure.`;
      // chart
      let d = '';
      for (let x = 0; x <= C.vMax + 0.01; x += 0.5) d += (x ? ' L' : 'M') + cx(x).toFixed(1) + ' ' + cy(liftKg(x, S)).toFixed(1);
      curve.setAttribute('d', d);
      wline.setAttribute('x1', C.l); wline.setAttribute('x2', C.l + pw); wline.setAttribute('y1', cy(m)); wline.setAttribute('y2', cy(m));
      wlbl.setAttribute('x', C.l + pw - 2); wlbl.setAttribute('y', cy(m) + 18); wlbl.textContent = `You + gear, ${m} kg`;
      const lv = Math.min(C.vMax, Math.sqrt(C.kgMax * 0.92 * G * 2 / (RHO * S * CL)) * 3.6);
      llbl.setAttribute('x', cx(lv) - 8); llbl.setAttribute('y', cy(liftKg(lv, S)) + 4); llbl.textContent = 'Lift';
      const showTo = vto <= 30;
      for (const n of [tol, tolbl, todot]) n.style.display = showTo ? '' : 'none';
      if (showTo) {
        tol.setAttribute('x1', cx(vto)); tol.setAttribute('x2', cx(vto)); tol.setAttribute('y1', cy(m)); tol.setAttribute('y2', C.t + ph);
        todot.setAttribute('cx', cx(vto)); todot.setAttribute('cy', cy(m));
        const right = vto < 21;
        tolbl.setAttribute('x', cx(vto) + (right ? 8 : -8)); tolbl.setAttribute('y', C.t + ph - 10);
        tolbl.setAttribute('text-anchor', right ? 'start' : 'end'); tolbl.textContent = 'Take-off';
      }
      now.setAttribute('x1', cx(v)); now.setAttribute('x2', cx(v)); now.setAttribute('y1', C.t); now.setAttribute('y2', C.t + ph);
      nowdot.setAttribute('cx', cx(v)); nowdot.setAttribute('cy', cy(L));
      // scene
      targetH = ratio >= 1 ? 0.38 : -0.07 + 0.03 * ratio;
      if (EF.reduced) curH = targetH;
      labState = {
        pose: ratio >= 1 || v >= 10 ? P.ride : v >= 6 ? P.kneelLow : P.prone, pitch: ratio >= 1 ? 0 : 1, speed: kmh(v), throttle: Math.min(1, v / 26),
        vectors: { lift: Math.min(1, ratio), weight: 1 },
        notes: [ratio >= 1
          ? { at: [0.14, -0.88], text: 'Flying: lift\ntrimmed to weight', dx: 90, dy: 20, tone: 'good' }
          : { at: [0.14, -0.88], text: v ? 'Lift < weight:\nhull still floats' : 'No speed, no lift', dx: 90, dy: 20, tone: 'info' }]
      };
      render();
    }
    function render() { lab.set(Object.assign({}, labState, { h: curH })); }
    for (const i of [inS, inW, inA]) i.addEventListener('input', update);
    update();
    let labVisible = false;
    EF.whenVisible(lab.svg, vis => { labVisible = vis; });
    EF.onFrame(dt => {
      if (!labVisible) return;
      if (Math.abs(targetH - curH) > 0.001) { curH += (targetH - curH) * Math.min(1, dt * 2.5); render(); }
      if (!EF.reduced) lab.tick(dt);
    });

    /* ---------- Mistake cards ---------- */
    const thrownBack = EF.stand({ bend: 0.2, lean: -18, hipX: -0.32, head: -10, armF: [110, 10], armB: [80, 20] });
    const tooEarly = EF.stand({ bend: 0.04, lean: -2, head: 6, armF: [85, 5], armB: [75, 5] });
    const leanFwd = EF.stand({ bend: 0.35, lean: 32, hipX: 0.12, head: -20, armF: [60, 10], armB: [30, 20] });
    const cases = [
      { title: 'Full throttle too early', text: 'A big jab of power lifts the nose hard. The foil shoots up, breaks the surface and the board throws you off the back. Add throttle gradually.',
        s: { pose: thrownBack, ghost: P.ride, h: 0.72, pitch: 14, speed: kmh(16), throttle: 1, notes: [{ at: [0.14, -0.88], text: 'Wing breaks the surface', dx: -40, dy: 60, tone: 'bad' }] } },
      { title: 'Standing before there is speed', text: 'At walking pace the board has little stability. Stand up too early and it wobbles and rolls you off the side. Stay on your knees until it runs smoothly.',
        s: { pose: tooEarly, ghost: P.kneelLow, h: -0.08, pitch: -1, speed: kmh(3), throttle: 0.1, notes: [{ at: 'hd', text: 'Upright at walking pace', dx: 40, dy: -20, tone: 'bad' }] } },
      { title: 'Weight too far forward', text: 'With your hips ahead of the mast the nose digs in and throws spray. The foil cannot angle up to make lift, and extra throttle mostly makes more spray.',
        s: { pose: leanFwd, ghost: P.ride, plumb: true, h: -0.1, pitch: -4, speed: kmh(12), throttle: 0.6, notes: [{ at: [0.7, -0.06], text: 'Nose ploughs', dx: -10, dy: 70, tone: 'bad' }] } },
      { title: 'Chopping the throttle', text: 'Letting go the moment the board lifts takes away the speed that made the lift, so it drops straight back down. Hold the throttle and steer height with your feet.',
        s: { pose: P.rideFront, ghost: P.ride, h: 0.1, pitch: -3, speed: kmh(11), throttle: 0, vectors: { lift: 0.45, weight: 1 }, notes: [{ at: 'haB', text: 'Throttle off', dx: 60, dy: 30, tone: 'bad' }] } }
    ];
    const cmp = body.querySelector('.compare');
    for (const c of cases) {
      const card = H('figure', 'card bad', cmp);
      card.style.margin = 0;
      const sc = new EF.Scene(card, { w: 460, h: 400, waterY: 270, px: 85, cx: 230, hud: false, label: c.title });
      sc.set(c.s);
      EF.ambient(sc);
      const cap = H('figcaption', 'cap', card);
      H('b', '', cap, c.title);
      H('p', '', cap, c.text);
    }
  };
})(window.EF);
