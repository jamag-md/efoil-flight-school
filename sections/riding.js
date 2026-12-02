/* Chapter 3: Riding technique. Ride height, porpoising, turning, chop and falling. */
(function (EF) {
  EF.sections.riding = function (root) {
    const P = EF.POSES, H = EF.html, el = EF.el;

    const css = H('style', '', root);
    css.textContent = `
      #riding .turn-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
      #riding .fig{margin:0;border-radius:14px;overflow:hidden;background:var(--sky-low);box-shadow:0 0 0 1px var(--line)}
      #riding .fig svg{display:block;width:100%;height:auto}
      #riding .fig figcaption{background:var(--bg);padding:10px 14px;font-size:15px;color:var(--muted);border-top:1px solid var(--line)}
      #riding .ctl{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin-top:16px}
      #riding .ctl label{font-weight:700;font-size:16px}
      #riding .ctl input[type=range]{flex:1 1 220px;height:44px}
      #riding .readout{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px 24px;margin-top:14px}
      #riding .readout div{border-top:2px solid var(--ink);padding-top:8px}
      #riding .readout strong{display:block;font-family:var(--display);font-stretch:112%;font-size:24px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
      #riding .readout span{color:var(--muted);font-size:15px}
      #riding .pts{margin:18px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px 28px}
      #riding .pts li{border-left:4px solid var(--lift);padding:2px 0 2px 14px;font-size:15.5px}
      #riding .pts b{display:block;font-size:16px}
      #riding .chop{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:clamp(18px,2.5vw,32px);align-items:start}
      #riding .chop .pts{grid-template-columns:minmax(0,1fr);margin:0}
      #riding .seg{display:inline-flex;border-radius:999px;box-shadow:0 0 0 1px var(--line);overflow:hidden;background:var(--bg)}
      #riding .seg button{min-height:44px;padding:0 18px;border:0;background:transparent;font-weight:700;cursor:pointer}
      #riding .seg button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
      #riding .chop-ctl{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;padding:10px 12px;background:var(--bg);border-top:1px solid var(--line)}
      #riding .chop-ctl label{font-weight:700;font-size:15px}
      #riding .chop-ctl input[type=range]{flex:1 1 160px;height:44px}
      #riding .chop-ctl output{font-size:15px;color:var(--muted);font-variant-numeric:tabular-nums;min-width:60px}
      #riding .stat{font-size:15px;color:var(--muted);padding:0 12px 12px;background:var(--bg)}
      #riding .stat b{color:var(--ink);font-variant-numeric:tabular-nums}
      #riding svg .t-lbl{font-size:15px;font-weight:700;fill:var(--ink);paint-order:stroke;stroke:var(--sky-low);stroke-width:4px;stroke-linejoin:round}
      #riding svg .t-sm{font-size:14px;font-weight:600;fill:var(--muted);paint-order:stroke;stroke:var(--sky-low);stroke-width:4px}
      #riding svg .t-good{fill:var(--lift-ink)}
      @media(max-width:900px){#riding .chop{grid-template-columns:minmax(0,1fr)}}
      @media(max-width:640px){#riding .turn-grid{grid-template-columns:minmax(0,1fr)}}`;

    const wrap = H('div', 'wrap', root);
    wrap.innerHTML = `
        <div class="chapter-head">
          <div><span class="num">Chapter 3</span><h2 id="riding-h">Riding technique</h2></div>
          <p class="lede">Once you are flying, the main job is holding a steady height. Most learners bounce up and down because they correct too much, too late. Small, early pressure changes and a still throttle hand fix almost all of it.</p>
        </div>
        <div class="stage">
          <div class="screen"></div>
          <div class="steps-host"></div>
        </div>
        <div class="sub turn">
          <h3>Turning</h3>
          <p>You turn an eFoil by tipping the whole board onto its inside rail, like a bike, not by twisting it flat. Drag the slider to see how a tighter turn needs more bank and more lift.</p>
          <div class="turn-grid">
            <figure class="fig top"><figcaption>Seen from above: a left turn. The board icons are not to scale.</figcaption></figure>
            <figure class="fig rear"><figcaption>Seen from behind: rider, board and foil lean in together.</figcaption></figure>
          </div>
          <div class="ctl"><label for="riding-tight">Turn tightness</label><input type="range" id="riding-tight" min="0" max="100" value="35"></div>
          <div class="readout" aria-live="polite"></div>
          <ul class="pts">
            <li><b>Head and shoulders first</b>Turn your head and chest toward where you want to go. The hips and board follow.</li>
            <li><b>Roll ankles and knees to the inside rail</b>Press toes for a toe-side turn, heels for a heel-side one, and let the whole board tilt. Keep your hips over the mast.</li>
            <li><b>Keep the throttle steady</b>A banked foil needs extra lift and makes extra drag, so you lose a little speed. Hold the trigger still, or add a touch as you enter the turn.</li>
            <li><b>Start wide</b>Begin with turns tens of metres across. Tighten them only when wide ones feel boring.</li>
          </ul>
        </div>
        <div class="sub">
          <h3>Riding in chop and waves</h3>
          <p>In bumpy water the board will move. Your job is to keep your head and upper body still while your legs take up the difference.</p>
          <div class="chop">
            <div class="screen chop-screen"></div>
            <ul class="pts">
              <li><b>Knees as suspension</b>Let the knees fold as the board rises and extend as it drops. Your head should travel along an almost flat line.</li>
              <li><b>Keep some height margin</b>Stay around mid-mast so the board clears the crests and the wing stays buried in the troughs.</li>
              <li><b>A little more speed</b>Riding slightly faster makes the foil steadier and less sensitive to each bump. Keep the throttle smooth.</li>
              <li><b>Look ahead</b>Watch the water a few metres in front so the bumps do not surprise you. Riding at a slight angle across the chop often feels smoother than heading straight into it.</li>
            </ul>
          </div>
        </div>
        <div class="sub">
          <h3>Falling safely</h3>
          <p>You will fall a lot while learning. The board is heavy and the wing has edges, so how you fall matters more than how often. Wear a helmet and an impact vest.</p>
          <div class="compare"></div>
        </div>`;

    /* ---------- Main player: ride height and porpoising ---------- */
    const stomp = EF.stand({ bend: 0.5, lean: 26, hipX: 0.06, head: -16, armF: [60, 15], armB: [30, 25] });
    const fixF = EF.lerpPose(P.ride, P.rideFront, 0.5);
    const fixB = EF.lerpPose(P.ride, P.rideBack, 0.5);
    const WING = [0.14, -0.88];
    const fly = { h: 0.4, speed: 5.4, throttle: 0.48, pose: P.ride, pitch: 0 };
    const S = o => Object.assign({}, fly, o);

    const sHalf = S({ notes: [{ at: WING, text: 'Wing about 35 cm deep', dx: 110, dy: 50, tone: 'good' }, { at: [-0.1, -0.13], text: 'Board about 40 cm up', dx: -120, dy: -30, tone: 'good' }] });
    const sBack = S({ pose: P.rideBack, pitch: 6, h: 0.58, plumb: true, notes: [{ at: 'fB', text: 'Too much back foot', dx: -70, dy: -90, tone: 'bad' }] });
    const sHigh = S({ pose: P.rideBack, pitch: 7, h: 0.68, plumb: true, notes: [{ at: WING, text: 'Wing nearly at the surface', dx: 110, dy: 60, tone: 'bad' }] });
    const sDive = S({ pose: stomp, ghost: P.ride, pitch: -8, h: 0.3, speed: 5.6, plumb: true, notes: [{ at: 'fF', text: 'Big stamp on the front foot', dx: 70, dy: -100, tone: 'bad' }] });
    const sTouch = S({ pose: stomp, pitch: -3, h: -0.03, speed: 3.8, notes: [{ at: [0.62, -0.13], text: 'Nose hits the water, you slow', dx: 40, dy: -150, tone: 'bad' }] });
    const sAgain = S({ pose: P.rideBack, pitch: 5, h: 0.3, speed: 4.6, notes: [{ at: 'fB', text: 'Lean back to recover, and it repeats', dx: -60, dy: -100, tone: 'bad' }] });
    const sThrUp = S({ throttle: 0.85, pitch: 3, h: 0.48, speed: 5.8, vectors: { thrust: 1.1 }, notes: [{ at: 'haB', text: 'Squeeze: nose lifts', dx: -60, dy: 90, tone: 'info' }] });
    const sThrDn = S({ throttle: 0.15, pitch: -3, h: 0.33, speed: 5, vectors: { thrust: 0.25 }, notes: [{ at: 'haB', text: 'Release: nose drops', dx: -60, dy: 90, tone: 'info' }] });
    const sFixF = S({ pose: fixF, pitch: -1.5, h: 0.38, throttle: 0.5, marks: ['fF'], notes: [{ at: 'fF', text: 'Small, early press', dx: 70, dy: -100, tone: 'good' }] });
    const sFixB = S({ pose: fixB, pitch: 1.5, h: 0.42, throttle: 0.5, marks: ['fB'], notes: [{ at: 'fB', text: 'A touch of back foot', dx: -70, dy: -100, tone: 'good' }] });
    const sSettle = S({ throttle: 0.5, marks: ['hd'], notes: [{ at: 'hd', text: 'Eyes on the horizon', dx: 80, dy: -6, tone: 'good' }, { at: WING, text: 'Half-mast, trigger still', dx: 110, dy: 50, tone: 'good' }] });

    const K = [
      { t: 0, s: sHalf, step: { title: 'Fly at about half-mast', text: 'With a typical 75 cm mast, aim for roughly half of it in the water. That leaves margin above and below, so a small mistake does not turn into a touchdown or a breach.' } },
      { t: 3, s: sHalf },
      { t: 4.4, s: sBack, step: { title: 'Back foot heavy: the board climbs', text: 'Sit back or let the back foot carry more weight and the nose lifts. The wing meets the water at a steeper angle, makes more lift, and the board keeps rising.' } },
      { t: 5.8, s: sHigh, step: { title: 'Too high: the wing can breach', text: 'Near the top of the mast the wing can break the surface and suck air down. Most of the lift goes at once and the board drops, often throwing you off.' } },
      { t: 7.6, s: sHigh },
      { t: 8.6, s: sDive, step: { title: 'The over-correction dive', text: 'A panicked stamp on the front foot drops the nose hard. The foil now points down and drives the board toward the water faster than you expect.' } },
      { t: 9.8, s: sTouch, step: { title: 'Touchdown, then it starts again', text: 'The nose hits the water and you slow. You lean back to recover, overshoot, and the cycle repeats. That bouncing is called porpoising, and it comes from corrections that are too big and too late.' } },
      { t: 11, s: sTouch },
      { t: 12.2, s: sAgain },
      { t: 13.4, s: sThrUp, step: { title: 'Throttle moves the nose too', text: 'The motor pushes from below your feet, so more thrust tips the nose up a little and easing off lets it drop. Pumping the trigger feeds the bouncing: pick a speed and hold the trigger still.' } },
      { t: 14.6, s: sThrDn },
      { t: 15.8, s: sThrUp },
      { t: 17.2, s: sFixF, step: { title: 'Small, early corrections', text: 'As soon as you feel the board start to rise, add a little front-foot pressure, then let it off. When it starts to sink, a touch of back foot. Think a few kilos of pressure, not a stamp.' } },
      { t: 18.6, s: sFixB },
      { t: 20, s: Object.assign({}, sFixF, { pitch: -0.8, h: 0.39 }) },
      { t: 21.4, s: sSettle, step: { title: 'Settle, look up, leave it alone', text: 'Eyes on the horizon, knees soft, trigger steady. Once the board holds about half-mast, stop correcting. Most of good riding is simply not over-correcting.' } },
      { t: 24.4, s: sSettle },
      { t: 25.6, s: sHalf }
    ];
    const mainScreen = wrap.querySelector('.stage .screen');
    const scene = new EF.Scene(mainScreen, { w: 900, h: 520, waterY: 330, px: 125, cx: 430, label: 'Rider flying an eFoil too high, over-correcting into the water, then holding a steady height', top: true });
    EF.Player(mainScreen, scene, K, { stepsHost: wrap.querySelector('.steps-host') });

    /* ---------- Turning explainer ---------- */
    const V = 5.5, G = 9.81; // about 20 km/h
    const topFig = wrap.querySelector('.fig.top'), rearFig = wrap.querySelector('.fig.rear');
    const sky = (svg, wy) => {
      el('rect', { x: 0, y: 0, width: 380, height: 320, fill: 'var(--sky-low)' }, svg);
      if (wy != null) el('rect', { x: 0, y: wy, width: 380, height: 320 - wy, fill: 'var(--sea-top)' }, svg);
    };
    // top view
    const tsv = el('svg', { viewBox: '0 0 380 320', role: 'img', 'aria-label': 'Top-down view of a carved left turn' });
    topFig.insertBefore(tsv, topFig.firstChild);
    el('rect', { x: 0, y: 0, width: 380, height: 320, fill: 'var(--sea-top)' }, tsv);
    const tPath = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '8 7', 'stroke-linecap': 'round', opacity: 0.9 }, tsv);
    const tCentre = el('circle', { r: 4, fill: 'var(--lift)' }, tsv);
    const tRad = el('line', { stroke: 'var(--lift)', 'stroke-width': 2, 'stroke-dasharray': '4 4' }, tsv);
    const tRadLbl = el('text', { class: 't-lbl', 'text-anchor': 'middle' }, tsv);
    const tBoards = el('g', null, tsv);
    el('text', { x: 366, y: 308, class: 't-lbl', 'text-anchor': 'end' }, tsv).textContent = 'Top view';
    el('line', { x1: 310, y1: 16, x2: 366, y2: 16, stroke: '#fff', 'stroke-width': 3 }, tsv);
    el('text', { x: 366, y: 38, class: 't-lbl', 'text-anchor': 'end' }, tsv).textContent = '10 m';
    // rear view
    const RWY = 190, RS = 80, PVX = 190, PVY = RWY + 0.35 * RS;
    const rsv = el('svg', { viewBox: '0 0 380 320', role: 'img', 'aria-label': 'Rear view of the rider and eFoil banked into the turn' });
    rearFig.insertBefore(rsv, rearFig.firstChild);
    sky(rsv, RWY);
    el('line', { x1: PVX, y1: PVY, x2: PVX, y2: 14, stroke: 'var(--muted)', 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, rsv);
    const rG = el('g', null, rsv);
    const y = v => PVY - v * RS; // height above wing (m) -> px
    const boardB = y(0.75), deck = y(0.88);
    // foil: wing from behind with slight anhedral, fuselage dot, mast
    el('path', { d: `M${PVX - 40} ${PVY + 5} Q${PVX} ${PVY - 4} ${PVX + 40} ${PVY + 5}`, fill: 'none', stroke: '#2b343c', 'stroke-width': 5, 'stroke-linecap': 'round' }, rG);
    el('circle', { cx: PVX, cy: PVY, r: 5, fill: '#39444d' }, rG);
    el('rect', { x: PVX - 3, y: boardB, width: 6, height: PVY - boardB, fill: '#2b343c' }, rG);
    el('rect', { x: PVX - 30, y: deck, width: 60, height: boardB - deck, rx: 4, fill: 'var(--board-hi)' }, rG);
    const liftLine = el('line', { x1: PVX + 52, y1: PVY, x2: PVX + 52, y2: PVY - 60, stroke: 'var(--lift)', 'stroke-width': 5, 'stroke-linecap': 'round' }, rG);
    const liftHead = el('path', { fill: 'var(--lift)' }, rG);
    const liftLbl = el('text', { x: PVX + 62, y: PVY - 20, class: 't-lbl t-good' }, rG);
    liftLbl.textContent = 'Lift';
    const legL = el('path', { fill: 'none', stroke: 'var(--rider)', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, rG);
    const legR = el('path', { fill: 'none', stroke: 'var(--rider)', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, rG);
    el('path', { d: `M${PVX} ${y(1.58)} L${PVX} ${y(2.08)}`, stroke: 'var(--rider)', 'stroke-width': 16, 'stroke-linecap': 'round' }, rG);
    const armIn = el('path', { fill: 'none', stroke: 'var(--rider)', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, rG);
    el('path', { d: `M${PVX + 6} ${y(2.05)} L${PVX + 28} ${y(1.82)} L${PVX + 32} ${y(1.6)}`, fill: 'none', stroke: 'var(--rider)', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, rG);
    el('circle', { cx: PVX, cy: y(2.3), r: 9, fill: 'var(--rider)' }, rG);
    el('path', { d: `M${PVX - 9.5} ${y(2.3) + 1} A9.5 9.5 0 0 1 ${PVX + 9.5} ${y(2.3) + 1} Z`, fill: 'var(--helmet)', stroke: 'var(--rider)', 'stroke-width': 1.2 }, rG);
    const look = el('path', { fill: 'none', stroke: 'var(--lift)', 'stroke-width': 3, 'stroke-linecap': 'round' }, rG);
    el('rect', { x: 0, y: RWY, width: 380, height: 130, fill: 'var(--sea-veil)' }, rsv);
    el('line', { x1: 0, y1: RWY, x2: 380, y2: RWY, stroke: 'rgba(255,255,255,.85)', 'stroke-width': 2.5 }, rsv);
    el('text', { x: 366, y: 308, class: 't-lbl', 'text-anchor': 'end' }, rsv).textContent = 'Rear view';
    const bankLbl = el('text', { x: PVX + 10, y: 40, class: 't-lbl' }, rsv);
    el('text', { x: 14, y: RWY - 10, class: 't-sm' }, rsv).textContent = 'Inside of turn';
    const lookLbl = el('text', { x: 14, y: 28, class: 't-lbl t-good' }, rsv);
    el('tspan', { x: 14, dy: 0 }, lookLbl).textContent = 'Look into';
    el('tspan', { x: 14, dy: 18 }, lookLbl).textContent = 'the turn';

    const readout = wrap.querySelector('.readout');
    const range = wrap.querySelector('#riding-tight');
    function drawTurn() {
      const u = range.value / 100;
      const R = 25 - 20 * u; // metres
      const bank = Math.atan(V * V / (G * R)) * 180 / Math.PI;
      const lf = 1 / Math.cos(bank * Math.PI / 180);
      // top view, 5.6 px per metre, U-turn to the left
      const k = 5.6, r = R * k, cx = 190, cy = 158;
      tPath.setAttribute('d', `M40 ${cy + r} L${cx} ${cy + r} A${r} ${r} 0 0 0 ${cx} ${cy - r} L40 ${cy - r}`);
      tCentre.setAttribute('cx', cx); tCentre.setAttribute('cy', cy);
      tRad.setAttribute('x1', cx); tRad.setAttribute('y1', cy); tRad.setAttribute('x2', cx + r); tRad.setAttribute('y2', cy);
      tRadLbl.setAttribute('x', cx + r / 2); tRadLbl.setAttribute('y', cy - 8);
      tRadLbl.textContent = Math.round(R) + ' m';
      tBoards.innerHTML = '';
      const pos = [[60, cy + r, 0]];
      for (let i = 0; i <= 4; i++) { const f = i * Math.PI / 4; pos.push([cx + r * Math.sin(f), cy + r * Math.cos(f), -f * 180 / Math.PI]); }
      pos.push([60, cy - r, 180]);
      for (const [x, yy, a] of pos) {
        const g = el('g', { transform: `translate(${x.toFixed(1)} ${yy.toFixed(1)}) rotate(${a.toFixed(1)})` }, tBoards);
        el('rect', { x: -14, y: -5, width: 28, height: 10, rx: 5, fill: 'var(--board)', stroke: '#fff', 'stroke-width': 1.5 }, g);
        el('circle', { cx: -2, cy: 0, r: 3.5, fill: 'var(--helmet)', stroke: 'var(--board)', 'stroke-width': 1 }, g);
      }
      // rear view: whole system rotates about the wing; inside of the turn is screen-left
      rG.setAttribute('transform', `rotate(${(-bank).toFixed(2)} ${PVX} ${PVY})`);
      const kneeIn = 4 + bank * 0.35;
      legL.setAttribute('d', `M${PVX - 10} ${deck} L${PVX - 9 - kneeIn} ${y(1.24)} L${PVX - 6} ${y(1.6)}`);
      legR.setAttribute('d', `M${PVX + 10} ${deck} L${PVX + 9 - kneeIn} ${y(1.24)} L${PVX + 6} ${y(1.6)}`);
      armIn.setAttribute('d', `M${PVX - 6} ${y(2.05)} L${PVX - 30} ${y(1.84)} L${PVX - 40} ${y(1.64)}`);
      const top = PVY - 60 * lf;
      liftLine.setAttribute('y2', top + 8);
      liftHead.setAttribute('d', `M${PVX + 45} ${top + 10} L${PVX + 52} ${top - 2} L${PVX + 59} ${top + 10} Z`);
      look.setAttribute('d', `M${PVX - 12} ${y(2.32)} L${PVX - 40} ${y(2.32)} M${PVX - 33} ${y(2.32) - 6} L${PVX - 40} ${y(2.32)} L${PVX - 33} ${y(2.32) + 6}`);
      bankLbl.textContent = 'Bank ' + Math.round(bank) + '°';
      const loss = lf < 1.05 ? 'Small' : lf < 1.12 ? 'Noticeable' : 'Large';
      readout.innerHTML = '';
      const add = (big, small) => { const d = H('div', '', readout); H('strong', '', d, big); H('span', '', d, small); };
      add('About ' + Math.round(R) + ' m', 'Turn radius at about 20 km/h');
      add('About ' + Math.round(bank) + '°', 'Bank angle for a balanced carve');
      add(Math.round(lf * 100) + '%', 'Lift the foil must make, as a share of your weight');
      add(loss, lf < 1.12 ? 'Speed loss from the extra drag' : 'Speed loss: add a touch of throttle');
    }
    range.addEventListener('input', drawTurn);
    drawTurn();

    /* ---------- Chop: knees absorb, head stays level ---------- */
    const chopHost = wrap.querySelector('.chop-screen');
    const cs = new EF.Scene(chopHost, { w: 900, h: 440, waterY: 270, px: 120, cx: 430, label: 'Rider absorbing chop with the knees while the board moves up and down' });
    cs.surf.style.display = 'none';
    cs.gFront.style.display = 'none';
    const SEA_DROP = 18; // px, a little more than the largest trough (0.14 m x 120 px/m)
    cs.gSea.setAttribute('y', cs.WY + SEA_DROP);
    const chopFill = el('path', { fill: 'var(--sea-top)' }, cs.svg);
    cs.svg.insertBefore(chopFill, cs.gWake);
    const chopLine = el('path', { fill: 'none', stroke: 'rgba(255,255,255,.9)', 'stroke-width': 2.5 }, cs.svg);
    cs.svg.insertBefore(chopLine, cs.gSpray);
    const chopVeil = el('path', { fill: 'var(--sea-veil)', 'pointer-events': 'none' }, cs.svg);
    cs.svg.insertBefore(chopVeil, cs.gFront);
    const headRef = el('line', { x1: 40, x2: 860, stroke: 'var(--lift-ink)', 'stroke-width': 2, 'stroke-dasharray': '6 6' }, cs.svg);
    cs.svg.insertBefore(headRef, cs.gNotes);
    const ctl = H('div', 'chop-ctl', chopHost);
    const seg = H('div', 'seg', ctl);
    seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Leg style');
    const bSoft = H('button', '', seg, 'Soft knees'), bStiff = H('button', '', seg, 'Stiff legs');
    bSoft.type = bStiff.type = 'button';
    const lab = H('label', '', ctl, 'Chop size'); lab.htmlFor = 'riding-chop';
    const chopR = H('input', '', ctl); chopR.type = 'range'; chopR.id = 'riding-chop'; chopR.min = 2; chopR.max = 14; chopR.value = 9;
    const chopOut = H('output', '', ctl); chopOut.htmlFor = 'riding-chop';
    const stat = H('p', 'stat', chopHost);
    stat.setAttribute('aria-live', 'polite');

    const H0 = 0.42, hiP = EF.stand({ bend: 0.05, lean: 8, head: -4 }), loP = EF.stand({ bend: 0.7, lean: 16, head: -6 });
    const headY0 = H0 + 0.13 + P.ride.hd[1];
    let soft = true, ph = 0;
    function poseFor(h) {
      if (!soft) return P.stiff;
      const need = headY0 - h - 0.13;
      const u = EF.clamp((hiP.hd[1] - need) / (hiP.hd[1] - loP.hd[1]), 0, 1);
      return EF.lerpPose(hiP, loP, u);
    }
    function chopState(phase) {
      const amp = chopR.value / 100;
      const h = H0 + amp * Math.sin(phase);
      return { h, pitch: 2 * Math.cos(phase) * amp / 0.1, pose: poseFor(h), speed: 6, throttle: 0.55 };
    }
    function updateStat() {
      const amp = chopR.value / 100;
      chopOut.value = 'about ' + chopR.value * 2 + ' cm';
      let lo = 9, hi = -9;
      for (let i = 0; i < 24; i++) { const s = chopState(i / 24 * Math.PI * 2); const hy = s.h + 0.13 + s.pose.hd[1]; lo = Math.min(lo, hy); hi = Math.max(hi, hy); }
      stat.innerHTML = `Board moves <b>${Math.round(amp * 200)} cm</b> up and down. Your head moves <b>${Math.round((hi - lo) * 100)} cm</b>.`;
      bSoft.setAttribute('aria-pressed', soft); bStiff.setAttribute('aria-pressed', !soft);
    }
    function drawChop() {
      const s = chopState(ph);
      const amp = chopR.value / 100;
      const pose = s.pose;
      s.notes = soft
        ? [{ at: 'hd', text: 'Head stays level', dx: 90, dy: -20, tone: 'good' }, { at: 'kF', text: 'Knees soak up the bump', dx: 90, dy: 20, tone: 'good' }]
        : [{ at: 'hd', text: 'Head bobs with the board', dx: 90, dy: -20, tone: 'bad' }, { at: 'kF', text: 'Locked knees', dx: 90, dy: 20, tone: 'bad' }];
      s.marks = ['kF', 'kB'];
      cs.set(s);
      const WY = cs.WY, PX = cs.PX;
      // surface: the crest passes under the board when the board is highest
      let d = '';
      for (let x = -20; x <= 920; x += 15) {
        const yy = WY - amp * PX * Math.sin((x - 430) / 95 + ph);
        d += (d ? ' L' : 'M') + x + ' ' + yy.toFixed(1);
      }
      chopLine.setAttribute('d', d);
      chopFill.setAttribute('d', d + ` L920 ${WY + SEA_DROP + 1} L-20 ${WY + SEA_DROP + 1} Z`);
      chopVeil.setAttribute('d', d + ` L920 ${cs.H + 20} L-20 ${cs.H + 20} Z`);
      // the rig draws mast foam on a flat waterline: shift it onto the local wave height
      const mastPx = cs.cx + EF.FOIL.mastX * PX;
      cs.gSpray.setAttribute('transform', `translate(0 ${(-amp * PX * Math.sin((mastPx - 430) / 95 + ph)).toFixed(1)})`);
      const hy = WY - (s.h + 0.13 + pose.hd[1]) * PX;
      const refY = soft ? WY - headY0 * PX : hy;
      headRef.setAttribute('y1', refY.toFixed(1)); headRef.setAttribute('y2', refY.toFixed(1));
      headRef.style.opacity = soft ? 1 : 0;
    }
    bSoft.addEventListener('click', () => { soft = true; updateStat(); drawChop(); });
    bStiff.addEventListener('click', () => { soft = false; updateStat(); drawChop(); });
    chopR.addEventListener('input', () => { updateStat(); drawChop(); });
    let chopVis = false;
    EF.whenVisible(cs.svg, v => { chopVis = v; });
    EF.onFrame(dt => {
      if (!chopVis || EF.reduced) return;
      ph += dt * 2 * Math.PI * 0.55;
      cs.tick(dt);
      drawChop();
    });
    if (EF.reduced) ph = Math.PI / 2;
    updateStat(); drawChop();

    /* ---------- Falling safely ---------- */
    const lean = EF.stand({ bend: 0.45, lean: -30, hipX: -0.42, head: 6, armF: [-40, 20], armB: [-60, 20] });
    const surfaced = { // treading water behind the tail, shoulders at the surface, arms over the head
      fF: [-1.38, -1.45], kF: [-1.32, -1.02], fB: [-1.62, -1.42], kB: [-1.58, -1.0], hip: [-1.48, -0.6],
      sh: [-1.46, -0.1], hd: [-1.45, 0.16], elF: [-1.3, 0.18], haF: [-1.4, 0.32], elB: [-1.62, 0.18], haB: [-1.52, 0.32]
    };
    const over = EF.stand({ bend: 0.15, lean: 72, hipX: 0.3, head: -24, armF: [150, 10], armB: [135, 15] });
    const cmp = wrap.querySelector('.compare');
    const cases = [
      { tone: 'good', title: 'Let go of the trigger first', text: 'On most boards the motor cuts out as soon as you let go, so the board stops driving forward and the prop is winding down before you reach the water. Switch off any cruise mode while you are learning.',
        s: { pose: P.ride, h: 0.12, pitch: -2, speed: 3, throttle: 0, notes: [{ at: 'haB', text: 'Trigger released', dx: -20, dy: 80, tone: 'good' }] } },
      { tone: 'good', title: 'Fall away from the foil', text: 'Go off the side or the back and land flat, like a starfish, so you hit the water and not the board or wing.',
        s: { pose: lean, h: 0.05, pitch: 4, speed: 2.5, throttle: 0, ghost: P.ride, notes: [{ at: 'hd', text: 'Away, flat, behind', dx: -30, dy: -50, tone: 'good' }] } },
      { tone: 'good', title: 'Surface with arms over your head', text: 'Come up with your arms covering your head in case the board is right above you. Then find the board before you swim back, and approach it from the side, away from the wing.',
        s: { pose: surfaced, h: -0.07, pitch: 0, speed: 0, throttle: 0, notes: [{ at: 'haF', text: 'Arms protect your head', dx: 40, dy: -50, tone: 'good' }] } },
      { tone: 'bad', title: 'Diving over the nose', text: 'Falling forward puts you in front of the moving board, where the wing and mast can run into you. It is a common cause of foil injuries.',
        s: { pose: over, ghost: P.ride, h: 0.15, pitch: -10, speed: 3.5, throttle: 0.3, notes: [{ at: 'hd', text: 'Heading for the wing', dx: 10, dy: -60, tone: 'bad' }] } }
    ];
    for (const c of cases) {
      const card = H('figure', 'card ' + c.tone, cmp);
      card.style.margin = 0;
      const sc = new EF.Scene(card, { w: 460, h: 400, waterY: 250, px: 95, cx: 270, hud: false, label: c.title });
      sc.set(c.s);
      EF.ambient(sc);
      const cap = H('figcaption', 'cap', card);
      H('b', '', cap, c.title);
      H('p', '', cap, c.text);
    }
  };
})(window.EF);
