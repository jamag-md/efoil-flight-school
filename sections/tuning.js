/* Chapter 4: Tuning your setup. Interactive tuning bench + where to stand + checklist. */
(function (EF) {
  EF.sections.tuning = function (root) {
    const P = EF.POSES, H = EF.html, clamp = EF.clamp;

    const css = `
#tuning .tb-left{display:grid;gap:16px}
#tuning .tb-panel{display:grid;gap:22px;background:var(--bg);border-radius:16px;box-shadow:0 0 0 1px var(--line);padding:18px}
#tuning .tb-presets{display:flex;flex-wrap:wrap;gap:8px}
#tuning .tb-btn{min-height:44px;padding:8px 16px;border-radius:999px;border:1px solid var(--line);background:var(--panel);font-weight:600;font-size:15px;cursor:pointer}
#tuning .tb-btn:hover{border-color:var(--accent)}
#tuning .tb-btn[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
#tuning .tb-btn.reset{background:transparent}
#tuning .tb-kicker{font-size:14px;font-weight:700;color:var(--muted);margin-bottom:8px}
#tuning .tb-row{display:flex;justify-content:space-between;align-items:baseline;gap:12px}
#tuning .tb-row label,#tuning .tb-row .tb-lbl{font-weight:700;font-size:16px}
#tuning .tb-row output{font-variant-numeric:tabular-nums;font-weight:700;color:var(--accent);white-space:nowrap}
#tuning input[type=range]{width:100%;height:44px;display:block}
#tuning .tb-ends{display:flex;justify-content:space-between;font-size:13px;color:var(--muted);margin-top:-6px}
#tuning .tb-hint{font-size:14px;color:var(--muted);margin-top:6px}
#tuning .tb-seg{min-width:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;background:var(--panel);border-radius:12px;padding:4px;margin-top:8px;border:0;margin-inline:0}
#tuning .tb-seg legend{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
#tuning .tb-seg input{position:absolute;opacity:0;pointer-events:none}
#tuning .tb-seg label{min-height:44px;display:grid;place-items:center;text-align:center;border-radius:9px;font-weight:600;font-size:15px;cursor:pointer;padding:4px 6px;line-height:1.2}
#tuning .tb-seg input:checked+label{background:var(--bg);box-shadow:0 0 0 1px var(--line);color:var(--ink)}
#tuning .tb-seg input:focus-visible+label{outline:3px solid var(--accent);outline-offset:1px}
#tuning .tb-curve{display:block;width:100%;max-width:320px;height:auto;margin-top:10px}
#tuning .tb-readout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px 28px;background:var(--bg);border-radius:16px;box-shadow:0 0 0 1px var(--line);padding:18px}
#tuning .tb-press{grid-column:1/-1}
#tuning .tb-bar{display:flex;height:14px;border-radius:7px;overflow:hidden;background:var(--line);margin-top:8px}
#tuning .tb-bar .b{background:color-mix(in srgb,var(--accent) 40%,var(--line));transition:width .35s}
#tuning .tb-bar .f{background:var(--accent);transition:width .35s}
#tuning .tb-split{display:flex;justify-content:space-between;font-size:14px;color:var(--muted);margin-top:6px;font-variant-numeric:tabular-nums}
#tuning .tb-split b{color:var(--ink)}
#tuning .tb-meter .tb-row span{font-size:14px;font-weight:600;color:var(--muted)}
#tuning .tb-track{height:8px;border-radius:4px;background:var(--line);margin-top:6px;overflow:hidden}
#tuning .tb-track i{display:block;height:100%;background:var(--accent);border-radius:4px;transition:width .35s}
#tuning .tb-explain{list-style:none;margin:0;padding:0;display:grid;gap:12px}
#tuning .tb-explain li{border-left:4px solid var(--line);padding:2px 0 2px 14px;font-size:15px;color:var(--muted)}
#tuning .tb-explain li.changed{border-color:var(--lift)}
#tuning .tb-explain b{display:block;color:var(--ink);font-size:16px}
#tuning .tb-note{font-size:14px;color:var(--muted)}
#tuning .tb-check{margin:0 0 22px;padding:0;list-style:none;counter-reset:c;display:grid;gap:14px;max-width:70ch}
#tuning .tb-check li{counter-increment:c;display:grid;grid-template-columns:34px minmax(0,1fr);column-gap:12px}
#tuning .tb-check li::before{content:counter(c);grid-row:span 2;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:14px;background:var(--lift);color:#0c2a39}
#tuning .tb-check b{font-size:16.5px}
#tuning .tb-check span{color:var(--muted);font-size:15px}
#tuning .tb-stand-tip{margin-top:20px}
#tuning svg .tb-arc{fill:none;stroke:var(--ink);stroke-width:3;stroke-linecap:round}
#tuning svg .tb-brk{stroke:var(--ink);stroke-width:2}
#tuning svg .tb-ref{stroke:var(--lift-ink);stroke-width:3;stroke-dasharray:4 3}
#tuning .tb-key{display:none;flex-wrap:wrap;gap:6px 16px;padding:10px 14px;border-top:1px solid var(--line);background:var(--bg);font-size:14px;font-weight:600}
#tuning .tb-key span{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
#tuning .tb-key i{width:18px;height:5px;border-radius:3px;display:inline-block;box-shadow:0 0 0 1px var(--line)}
@media(max-width:520px){#tuning .tb-readout{grid-template-columns:minmax(0,1fr)}#tuning .tb-panel,#tuning .tb-readout{padding:14px}}
@media(max-width:600px){#tuning .screen .vec-lbl{display:none}#tuning .screen .vec{stroke-width:7}#tuning .tb-key{display:flex}}`;
    const style = document.createElement('style');
    style.textContent = css;
    root.appendChild(style);

    const wrap = H('div', 'wrap', root);
    wrap.innerHTML = `
        <div class="chapter-head">
          <div><span class="num">Chapter 4</span><h2 id="tuning-h">Tuning your setup</h2></div>
          <p class="lede">Your board, mast and wing all pivot around one point. Small changes to where the mast sits, the stabilizer angle, the mast length and the speed mode decide how early you lift, how calm the board feels and how hard you work to hold it level. Try them on the bench before you reach for a spanner.</p>
        </div>
        <div class="stage">
          <div class="tb-left">
            <div class="screen"></div>
            <div class="tb-readout">
              <div class="tb-press">
                <div class="tb-row"><span class="tb-lbl">Foot pressure to fly level</span></div>
                <div class="tb-bar" aria-hidden="true"><span class="b"></span><span class="f"></span></div>
                <div class="tb-split"><span>Back foot <b class="pb"></b></span><span>Front foot <b class="pf"></b></span></div>
              </div>
            </div>
            <ul class="tb-explain" aria-live="polite"></ul>
          </div>
          <div class="tb-panel">
            <div>
              <div class="tb-kicker">Start from a setup</div>
              <div class="tb-presets"></div>
            </div>
            <div class="tb-ctl">
              <div class="tb-row"><label for="tuning-mast">Mast position on the track</label><output for="tuning-mast" id="tuning-mast-o"></output></div>
              <input type="range" id="tuning-mast" min="-6" max="6" step="1">
              <div class="tb-ends"><span>Back toward the tail</span><span>Forward toward the nose</span></div>
              <p class="tb-hint">Measured from the recommended mark. The picture exaggerates the shift so you can see it. Some boards have a fixed mast mount; on those, tune with your feet and the shim instead.</p>
            </div>
            <div class="tb-ctl">
              <div class="tb-row"><label for="tuning-stab">Stabilizer angle (shim)</label><output for="tuning-stab" id="tuning-stab-o"></output></div>
              <input type="range" id="tuning-stab" min="-4" max="1" step="0.5">
              <div class="tb-ends"><span>More tail-down push</span><span>Less</span></div>
              <p class="tb-hint">Brands label shims differently, so check which direction yours work before you swap one.</p>
            </div>
            <div class="tb-ctl">
              <div class="tb-row"><label for="tuning-len">Mast length</label><output for="tuning-len" id="tuning-len-o"></output></div>
              <input type="range" id="tuning-len" min="45" max="90" step="5">
              <div class="tb-ends"><span>45 cm</span><span>90 cm</span></div>
            </div>
            <div class="tb-ctl">
              <div class="tb-row"><span class="tb-lbl" id="tuning-mode-l">Speed mode</span><output id="tuning-mode-o"></output></div>
              <fieldset class="tb-seg" aria-labelledby="tuning-mode-l"><legend>Speed mode</legend></fieldset>
              <svg class="tb-curve" viewBox="0 0 300 130" role="img" aria-label="Throttle curves: how much motor power each trigger position gives in each speed mode"></svg>
              <p class="tb-hint">Mode names and limits vary by brand. The curve shows how much power a given squeeze of the trigger gives.</p>
            </div>
            <button type="button" class="tb-btn reset">Reset to recommended</button>
          </div>
        </div>
        <div class="sub tb-stand">
          <h3>Where to stand</h3>
          <p>Before you touch a bolt, move your feet. The mast should sit between them, front foot just ahead and back foot just behind. Shifting both feet a few centimetres changes the balance about as much as moving the mast the same distance the other way, costs nothing and takes a second.</p>
          <div class="compare three"></div>
          <p class="tip tb-stand-tip">Most boards have pad marks, grooves or a printed zone over the mast. At the start of a session, fly level for a few seconds, then glance down once and note where your front foot sits against a mark. Next time, step straight onto that spot. If the board always wants to climb, step forward a little; if it always wants to dive, step back.</p>
        </div>
        <div class="sub">
          <h3>Tuning checklist</h3>
          <p>Changing two things at once tells you nothing about either. Work through this in order and stop as soon as the board feels right.</p>
          <ol class="tb-check">
            <li><b>Start from the recommended settings</b><span>Mast on the manufacturer's mark, the standard stabilizer shim, beginner speed mode.</span></li>
            <li><b>Tune with your feet first</b><span>Most "the nose keeps climbing" or "it keeps diving" problems go away when you stand a few centimetres further forward or back.</span></li>
            <li><b>Change one thing at a time</b><span>Move the mast about 1\u20132 cm, or swap one shim. Never both in the same session.</span></li>
            <li><b>Ride a full session before you judge</b><span>Any change feels odd for the first few minutes. Give it time, in similar conditions, before deciding.</span></li>
            <li><b>Write down what you changed</b><span>Note the setting, the conditions, your weight with gear, and how take-off, cruising and touchdown felt.</span></li>
            <li><b>If it got worse, go back</b><span>Return to the last setting that worked before trying something else.</span></li>
          </ol>
          <p class="tip warn"><b>Before every change:</b> switch the remote off and disconnect the battery, so the propeller cannot spin. Never adjust anything with the battery connected or the remote on. Afterwards, tighten the mast bolts to the torque in your manual, check the battery seal is clean and seated, and check nothing is loose before you go back in the water.</p>
        </div>`;

    /* ---------- bench state ---------- */
    const REC = { mast: 0, stab: -2, len: 70, mode: 'beginner' };
    const PRESETS = [
      { name: 'First sessions', v: { mast: 0, stab: -3, len: 60, mode: 'beginner' } },
      { name: 'Choppy day', v: { mast: -2, stab: -2, len: 85, mode: 'intermediate' } },
      { name: 'Cruise and carve', v: { mast: -1, stab: -1, len: 75, mode: 'intermediate' } }
    ];
    const MODES = {
      beginner: { label: 'Beginner', cap: 'about 15\u201320 km/h', mid: 17.5, frac: 0.4, thr: 0.5, curve: x => 0.45 * Math.pow(x, 1.6),
        text: 'Caps you at about 15\u201320 km/h and softens the throttle, so a nervous squeeze does not surge you forward. Stay here until take-offs and touchdowns are routine.' },
      intermediate: { label: 'Intermediate', cap: 'about 25\u201330 km/h', mid: 27.5, frac: 0.65, thr: 0.58, curve: x => 0.72 * Math.pow(x, 1.3),
        text: 'Raises the cap to about 25\u201330 km/h with a quicker response. Move up once you can fly a full lap and touch down under control.' },
      expert: { label: 'Expert', cap: 'about 40 km/h or more', mid: 40, frac: 0.95, thr: 0.68, curve: x => Math.pow(x, 1.1),
        text: 'The full throttle range, about 40 km/h or more. Falls at this speed hurt, so wear a helmet and impact vest and give yourself plenty of space.' }
    };

    const $ = s => root.querySelector(s);
    const inMast = $('#tuning-mast'), inStab = $('#tuning-stab'), inLen = $('#tuning-len');
    const seg = $('.tb-seg');
    for (const k in MODES) {
      const id = 'tuning-mode-' + k;
      const r = H('input', '', seg); r.type = 'radio'; r.name = 'tuning-mode'; r.value = k; r.id = id;
      const l = H('label', '', seg, MODES[k].label); l.htmlFor = id;
    }
    const presetHost = $('.tb-presets');
    const presetBtns = PRESETS.map(p => {
      const b = H('button', 'tb-btn', presetHost, p.name); b.type = 'button';
      b.addEventListener('click', () => apply(p.v));
      return b;
    });
    const resetBtn = $('.tb-btn.reset');
    resetBtn.addEventListener('click', () => apply(REC));

    // readout meters
    const readout = $('.tb-readout');
    const METERS = [
      { key: 'takeoff', name: 'Take-off speed', words: ['Low', 'Medium', 'High'] },
      { key: 'top', name: 'Top speed', words: ['Low', 'Medium', 'High'] },
      { key: 'calm', name: 'Pitch feel', words: ['Lively', 'Balanced', 'Calm'] },
      { key: 'chop', name: 'Room in chop', words: ['Little', 'Some', 'Plenty'] },
      { key: 'roll', name: 'Side-to-side steadiness', words: ['Twitchy', 'Moderate', 'Steady'] }
    ];
    for (const m of METERS) {
      const d = H('div', 'tb-meter', readout);
      const row = H('div', 'tb-row', d);
      H('span', 'tb-lbl', row, m.name).style.fontSize = '15px';
      m.word = H('span', '', row);
      m.fill = H('i', '', H('div', 'tb-track', d));
    }
    // explanation list: built once, text updated in place so the live region only announces real changes
    const explain = $('.tb-explain');
    const exItems = ['Mast position', 'Stabilizer angle', 'Mast length', 'Speed mode'].map(t => {
      const li = H('li', '', explain); H('b', '', li, t);
      return { li, txt: li.appendChild(document.createTextNode('')) };
    });

    // throttle curve chart
    const curve = $('.tb-curve');
    const cx0 = 40, cy0 = 104, cw = 240, ch = 88;
    let cHtml = `<line x1="${cx0}" y1="${cy0}" x2="${cx0 + cw}" y2="${cy0}" stroke="var(--muted)" stroke-width="1.5"/>
      <line x1="${cx0}" y1="${cy0}" x2="${cx0}" y2="${cy0 - ch}" stroke="var(--muted)" stroke-width="1.5"/>
      <text x="${cx0 + cw}" y="${cy0 + 20}" text-anchor="end" font-size="13" fill="var(--muted)">Trigger squeezed</text>
      <text x="${cx0 - 6}" y="${cy0 - ch + 4}" text-anchor="end" font-size="13" fill="var(--muted)">Max</text>
      <text x="${cx0 - 6}" y="${cy0 + 4}" text-anchor="end" font-size="13" fill="var(--muted)">0</text>`;
    for (const k in MODES) {
      let d = '';
      for (let i = 0; i <= 30; i++) { const x = i / 30; d += (i ? ' L' : 'M') + (cx0 + x * cw).toFixed(1) + ' ' + (cy0 - MODES[k].curve(x) * ch).toFixed(1); }
      cHtml += `<path data-mode="${k}" d="${d}" fill="none" stroke-linecap="round"/>`;
    }
    curve.innerHTML = cHtml + `<text class="tb-curve-lbl" font-size="13" font-weight="700" fill="var(--accent)"></text>`;
    const curvePaths = [...curve.querySelectorAll('path')];
    const curveLbl = curve.querySelector('.tb-curve-lbl');

    /* ---------- scene ---------- */
    const screen = $('.screen');
    const scene = new EF.Scene(screen, { w: 900, h: 480, waterY: 372, px: 148, cx: 470, label: 'Tuning bench: rider flying an eFoil, the picture changes with the settings' });
    const over = EF.el('g', { 'aria-hidden': 'true' }, scene.svg);
    // On phones the arrow labels crowd around the shallow wing; a colour key replaces them there
    const key = EF.html('div', 'tb-key', screen);
    key.setAttribute('aria-hidden', 'true');
    [['Lift', 'var(--lift)'], ['Weight', 'var(--rider)'], ['Thrust', 'var(--thrust)'], ['Drag', 'var(--drag)']].forEach(([n, c]) => {
      const s = EF.html('span', '', key);
      EF.html('i', '', s).style.background = c;
      s.appendChild(document.createTextNode(n));
    });
    let cur = null, target = null, look = null, visible = false;

    function read() {
      const mode = (seg.querySelector('input:checked') || {}).value || REC.mode;
      return { mast: +inMast.value, stab: +inStab.value, len: +inLen.value, mode };
    }
    function apply(v) {
      inMast.value = v.mast; inStab.value = v.stab; inLen.value = v.len;
      seg.querySelector(`input[value="${v.mode}"]`).checked = true;
      update();
    }
    const same = (a, b) => a.mast === b.mast && a.stab === b.stab && a.len === b.len && a.mode === b.mode;
    const word = (v, w) => v < 0.34 ? w[0] : v < 0.67 ? w[1] : w[2];
    const sgn = n => (n > 0 ? '+' : n < 0 ? '\u2212' : '') + Math.abs(n);

    function update() {
      const v = read(), M = MODES[v.mode];
      const L = v.len / 100, dStab = -2 - v.stab; // dStab > 0 = more tail-down push
      const T = v.mast * 1.0 + dStab * 1.6;      // nose-up tendency, about -11..+9
      const front = clamp(Math.round((65 + T * 1.3) / 5) * 5, 45, 85);

      // outputs
      $('#tuning-mast-o').textContent = v.mast === 0 ? 'On the mark' : `${Math.abs(v.mast)} cm ${v.mast > 0 ? 'forward' : 'back'}`;
      $('#tuning-stab-o').textContent = sgn(v.stab) + '\u00b0';
      $('#tuning-len-o').textContent = v.len + ' cm';
      inMast.setAttribute('aria-valuetext', $('#tuning-mast-o').textContent);
      inStab.setAttribute('aria-valuetext', sgn(v.stab).replace('\u2212', 'minus ') + ' degrees');
      inLen.setAttribute('aria-valuetext', v.len + ' cm');
      $('#tuning-mode-o').textContent = M.cap;
      presetBtns.forEach((b, i) => b.setAttribute('aria-pressed', same(v, PRESETS[i].v) ? 'true' : 'false'));
      resetBtn.setAttribute('aria-pressed', same(v, REC) ? 'true' : 'false');
      curvePaths.forEach(p => {
        const on = p.dataset.mode === v.mode;
        p.setAttribute('stroke', on ? 'var(--accent)' : 'var(--line)');
        p.setAttribute('stroke-width', on ? 4 : 2.5);
        if (on) p.parentNode.appendChild(p);
      });
      curve.appendChild(curveLbl);
      curveLbl.setAttribute('x', cx0 + cw - 4);
      curveLbl.setAttribute('y', Math.max(14, cy0 - M.curve(1) * ch - 8).toFixed(1));
      curveLbl.setAttribute('text-anchor', 'end');
      curveLbl.textContent = M.label;

      // pressure + meters
      root.querySelector('.tb-bar .b').style.width = (100 - front) + '%';
      root.querySelector('.tb-bar .f').style.width = front + '%';
      $('.pb').textContent = 'about ' + (100 - front) + '%';
      $('.pf').textContent = 'about ' + front + '%';
      const lenK = (L - 0.45) / 0.45;
      const vals = {
        takeoff: clamp(0.5 - dStab * 0.1 - v.mast * 0.03, 0.05, 1),
        top: clamp(M.frac * (1 - dStab * 0.05) - v.mast * 0.01, 0.05, 1),
        calm: clamp(0.55 - v.mast * 0.06 + dStab * 0.03, 0.05, 1),
        chop: clamp(0.1 + lenK * 0.85, 0.05, 1),
        roll: clamp(0.95 - lenK * 0.7, 0.05, 1)
      };
      for (const m of METERS) { m.fill.style.width = Math.round(vals[m.key] * 100) + '%'; m.word.textContent = word(vals[m.key], m.words); }

      // explanations
      const ex = [
        ['Mast position', v.mast !== REC.mast, v.mast === 0
          ? 'On the recommended mark: lift and your weight balance with your feet in their usual place. This is the setting to come back to when a change feels wrong.'
          : v.mast > 0
            ? `${v.mast} cm forward. The wing's lift now sits further ahead of your weight, so the nose wants to rise. It lifts off earlier and feels livelier, and you need a little more front-foot pressure to keep it level.`
            : `${-v.mast} cm back. The lift now sits further behind your weight, so the nose wants to drop. You need more back-foot pressure to fly, but the board feels calmer in pitch and tends to suit higher speeds.`],
        ['Stabilizer angle', v.stab !== REC.stab, v.stab === -2
          ? 'The standard angle: a middle ground between low-speed lift and top speed.'
          : v.stab < -2
            ? `${sgn(v.stab)}\u00b0: the stabilizer pushes the tail down harder, which tips the nose up. You get more lift at low speed and an earlier take-off, but more drag and a lower top speed.`
            : `${sgn(v.stab)}\u00b0: less tail-down push, so less lift and less drag. It runs faster and freer, takes off later and needs more back foot to hold height.`],
        ['Mast length', v.len !== REC.len, v.len <= 60
          ? `${v.len} cm. Short masts are the easiest to learn on: less leverage when you wobble, smaller falls and you can ride shallower water. There is little room for height errors, so the board touches down in chop.`
          : v.len <= 75
            ? `${v.len} cm. A common all-round length once you can fly steadily, with some room for chop without feeling tippy.`
            : `${v.len} cm. Lots of room above chop and for leaning into carves, but it feels twitchier side to side, needs more control and you fall from higher up. Ride in water deeper than your mast with room to spare.`],
        ['Speed mode', v.mode !== REC.mode, M.text]
      ];
      ex.forEach(([, changed, txt], i) => {
        const it = exItems[i];
        it.li.classList.toggle('changed', changed);
        if (it.txt.nodeValue !== txt) it.txt.nodeValue = txt;
      });

      // scene target
      const h = L - 0.32;
      const pose = T >= 0 ? EF.lerpPose(P.ride, P.rideFront, Math.min(1, T / 9)) : EF.lerpPose(P.ride, P.rideBack, Math.min(1, -T / 10));
      const kmh = M.mid * 0.8 * (1 - dStab * 0.03);
      const mastX = -0.1 + v.mast * 0.03; // drawn 3x so it is visible
      const notes = [];
      if (v.mast !== 0) notes.push({ at: [-0.1, -0.2], text: 'Recommended mark', dx: -120, dy: 84, tone: 'info' });
      target = EF.full({
        h, pitch: clamp(T * 0.35, -4, 4), speed: kmh / 3.6, throttle: M.thr, pose, plumb: true,
        // level flight: wing lift = weight + stabilizer downforce, so it never drops below weight
        vectors: { lift: 0.85 + Math.max(0, 0.05 + dStab * 0.025), weight: 0.85, thrust: 0.3 + dStab * 0.05 + M.frac * 0.2, drag: 0.3 + dStab * 0.05 + M.frac * 0.2 },
        notes, foil: { mastLen: L, mastX, stabAngle: v.stab }
      });
      look = { T, h, len: v.len };
      if (!cur || !visible || EF.reduced) draw(target);
    }

    function draw(st) {
      cur = st;
      scene.set(st);
      over.innerHTML = '';
      const id = scene.id;
      // pitch tendency arrow at the nose
      const T = look.T, a = scene.toPx(0.62, 0.32);
      if (Math.abs(T) < 1.5) {
        const t = EF.el('text', { x: a[0] + 30, y: a[1] - 10, class: 'note good' }, over);
        t.textContent = 'Balanced in pitch';
      } else {
        const dir = T > 0 ? -1 : 1, len = 18 + Math.abs(T) * 4;
        const e = [a[0] + 42, a[1] + dir * len];
        EF.el('path', { d: `M${a[0]} ${a[1]} Q${a[0] + 40} ${a[1]} ${e[0]} ${e[1]}`, class: 'tb-arc', 'marker-end': `url(#${id}ah)` }, over);
        const t = EF.el('text', { x: e[0] + 10, y: e[1] + (dir < 0 ? 4 : 12), class: 'note' }, over);
        t.textContent = T > 0 ? 'Nose wants to rise' : 'Nose wants to drop';
      }
      // clearance bracket between water and board bottom
      const top = scene.world(-1.22, st.h), bot = scene.world(-1.22, 0);
      if (top[1] < bot[1] - 4) {
        EF.el('line', { x1: top[0], y1: top[1], x2: bot[0], y2: bot[1], class: 'tb-brk' }, over);
        for (const y of [top[1], bot[1]]) EF.el('line', { x1: top[0] - 7, y1: y, x2: top[0] + 7, y2: y, class: 'tb-brk' }, over);
        const t = EF.el('text', { x: top[0] - 12, y: (top[1] + bot[1]) / 2 - 4, class: 'note', 'text-anchor': 'end' }, over);
        EF.el('tspan', { x: top[0] - 12 }, t).textContent = `Mast ${look.len} cm`;
        EF.el('tspan', { x: top[0] - 12, dy: 18 }, t).textContent = `about ${Math.round(look.h * 100)} cm clearance`;
      }
      // recommended mark tick under the board
      const r1 = scene.toPx(-0.1, -0.13), r2 = scene.toPx(-0.1, -0.3);
      EF.el('line', { x1: r1[0], y1: r1[1], x2: r2[0], y2: r2[1], class: 'tb-ref' }, over);
    }

    EF.whenVisible(scene.svg, v => { visible = v; if (!v && target) draw(target); });
    EF.onFrame(dt => {
      if (!visible || !target) return;
      if (!EF.reduced) {
        const k = 1 - Math.exp(-dt * 5);
        const s = EF.lerpState(cur, target, k);
        for (const key of ['notes', 'plumb', 'marks', 'angles']) s[key] = target[key];
        draw(s);
        scene.tick(dt);
      }
    });
    [inMast, inStab, inLen].forEach(i => i.addEventListener('input', update));
    seg.addEventListener('change', update);
    apply(REC);

    /* ---------- where to stand cards ---------- */
    const cmp = $('.tb-stand .compare');
    const cases = [
      { tone: 'bad', title: 'Feet too far forward', text: 'Your weight lands ahead of the lift. The nose keeps wanting to drop, so you press the back foot all session to hold height.',
        s: { pose: EF.stand({ fF: 0.34, fB: -0.2, hipX: 0.06, bend: 0.3, lean: 10, head: -4 }), ghost: P.ride, pitch: -3, h: 0.32 } },
      { tone: 'good', title: 'Centred on the mast', text: 'Front foot just ahead of the mast, back foot just behind. Your hips sit over the lift and light, even pressure keeps the board level.',
        s: { pose: P.ride } },
      { tone: 'bad', title: 'Feet too far back', text: 'Your weight sits behind the lift. The nose climbs until the wing breaches, or you press the front foot all session to stop it.',
        s: { pose: EF.stand({ fF: 0.02, fB: -0.52, hipX: -0.26, bend: 0.3, lean: 10, head: -4 }), ghost: P.ride, pitch: 5, h: 0.48 } }
    ];
    for (const c of cases) {
      const card = H('figure', 'card ' + c.tone, cmp);
      card.style.margin = 0;
      const sc = new EF.Scene(card, { w: 460, h: 400, waterY: 250, px: 95, cx: 230, hud: false, label: c.title });
      sc.set(Object.assign({ h: 0.4, speed: 5, throttle: 0.4, plumb: true, marks: ['fF', 'fB'],
        notes: [{ at: [-0.1, -0.13], text: 'Mast', dx: -60, dy: 50, tone: 'info' }] }, c.s));
      EF.ambient(sc);
      const cap = H('figcaption', 'cap', card);
      H('b', '', cap, c.title);
      H('p', '', cap, c.text);
    }
  };
})(window.EF);
