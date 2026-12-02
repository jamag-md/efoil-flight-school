/* Chapter 1: Body position. Reference implementation of a chapter. */
(function (EF) {
  EF.sections.posture = function (root) {
    const P = EF.POSES, H = EF.html;
    root.innerHTML = `
      <div class="wrap">
        <div class="chapter-head">
          <div><span class="num">Chapter 1</span><h2 id="posture-h">Body position</h2></div>
          <p class="lede">An eFoil pivots around its mast. Wherever your weight sits relative to the mast decides whether the nose climbs, dives or stays level, so a good stance is mostly about keeping your hips over the mast with soft, springy legs.</p>
        </div>
        <div class="stage">
          <div class="screen"></div>
          <div class="steps-host"></div>
        </div>
        <div class="sub">
          <h3>Spot the difference</h3>
          <p>The dashed coral outline is the neutral stance. Each mistake moves your centre of mass (the yellow dot) away from the mast or locks out the legs that absorb chop.</p>
          <div class="compare"></div>
        </div>
        <div class="sub">
          <h3>Numbers to aim for</h3>
          <div class="facts">
            <div><strong>Shoulder width</strong><span>Gap between your feet, front foot ahead of the mast, back foot behind it</span></div>
            <div><strong>120–150°</strong><span>Knee angle while cruising. Straighter locks you out, deeper tires your legs</span></div>
            <div><strong>70 / 30</strong><span>Rough front-to-back weight split while learning on most boards</span></div>
            <div><strong>Horizon</strong><span>Where your eyes go. Looking at the nose pulls your chest and weight forward</span></div>
          </div>
        </div>
      </div>`;

    const screen = root.querySelector('.screen');
    const scene = new EF.Scene(screen, { w: 900, h: 520, waterY: 330, px: 125, cx: 430, label: 'Rider demonstrating stance on a flying eFoil', top: true });
    const fly = { h: 0.4, speed: 5.3, throttle: 0.45 };
    const K = [
      { t: 0, s: Object.assign({}, fly, { pose: P.stiff, notes: [{ at: 'kF', text: 'Locked knees', dx: 80, dy: -10, tone: 'bad' }] }),
        step: { title: 'Start from what not to do', text: 'Straight legs and an upright, rigid body feel safe, but every bump goes straight into the board and you end up reacting late.' } },
      { t: 2.2, s: Object.assign({}, fly, { pose: P.stiff, notes: [{ at: 'kF', text: 'Locked knees', dx: 80, dy: -10, tone: 'bad' }] }) },
      { t: 3.6, s: Object.assign({}, fly, { pose: P.ride, marks: ['fF', 'fB'], notes: [{ at: [-0.1, -0.13], text: 'Mast sits between your feet', dx: 110, dy: 40, tone: 'good' }] }),
        step: { title: 'Feet either side of the mast', text: 'Front foot just ahead of the mast, back foot just behind it, about shoulder-width apart, pointing slightly forward. Most boards have pads or marks showing the sweet spot.' } },
      { t: 6, s: Object.assign({}, fly, { pose: P.ride, marks: ['fF', 'fB'], notes: [{ at: [-0.1, -0.13], text: 'Mast sits between your feet', dx: 110, dy: 40, tone: 'good' }] }) },
      { t: 7, s: Object.assign({}, fly, { pose: P.ride, angles: [['fF', 'kF', 'hip'], ['fB', 'kB', 'hip']], marks: ['kF', 'kB'] }),
        step: { title: 'Soft knees', text: 'Bend your knees to roughly 120–150°. They are your suspension: the board can move up and down over chop while your head stays level.' } },
      { t: 9.4, s: Object.assign({}, fly, { pose: P.ride, angles: [['fF', 'kF', 'hip'], ['fB', 'kB', 'hip']], marks: ['kF', 'kB'] }) },
      { t: 10.4, s: Object.assign({}, fly, { pose: P.ride, plumb: true, vectors: { lift: 0.9, weight: 0.9 }, notes: [{ at: 'hip', text: 'Centre of mass over the mast', dx: 90, dy: -30, tone: 'good' }] }),
        step: { title: 'Hips stacked over the mast', text: 'Your centre of mass should sit straight above the foil’s lift. Then lift and weight cancel out and the board flies level without you fighting it.' } },
      { t: 13, s: Object.assign({}, fly, { pose: P.ride, plumb: true, vectors: { lift: 0.9, weight: 0.9 }, notes: [{ at: 'hip', text: 'Centre of mass over the mast', dx: 90, dy: -30, tone: 'good' }] }) },
      { t: 14, s: Object.assign({}, fly, { pose: P.ride, marks: ['hd'], notes: [{ at: 'hd', text: 'Eyes on the horizon', dx: 80, dy: -6, tone: 'good' }, { at: 'haB', text: 'Remote hand relaxed by the hip', dx: -40, dy: 60, tone: 'info' }] }),
        step: { title: 'Chest up, eyes ahead', text: 'Look where you want to go, not at the nose. Keep the remote hand loose near your hip so body movement does not change the throttle.' } },
      { t: 16.4, s: Object.assign({}, fly, { pose: P.ride, marks: ['hd'], notes: [{ at: 'hd', text: 'Eyes on the horizon', dx: 80, dy: -6, tone: 'good' }, { at: 'haB', text: 'Remote hand relaxed by the hip', dx: -40, dy: 60, tone: 'info' }] }) },
      { t: 17.6, s: Object.assign({}, fly, { pose: P.rideFront, pitch: -3, h: 0.34, plumb: true, notes: [{ at: 'fF', text: 'Press the front foot: nose drops', dx: 70, dy: -70, tone: 'info' }] }),
        step: { title: 'Steer height with your feet', text: 'Shift pressure, not your upper body. More front foot lowers the nose and the board descends; more back foot raises the nose and it climbs. Small moves, held for a second, then back to neutral.' } },
      { t: 19.4, s: Object.assign({}, fly, { pose: P.rideFront, pitch: -3, h: 0.34, plumb: true, notes: [{ at: 'fF', text: 'Press the front foot: nose drops', dx: 70, dy: -70, tone: 'info' }] }) },
      { t: 20.6, s: Object.assign({}, fly, { pose: P.rideBack, pitch: 4, h: 0.48, plumb: true, notes: [{ at: 'fB', text: 'Weight the back foot: nose rises', dx: -60, dy: -90, tone: 'info' }] }) },
      { t: 22.4, s: Object.assign({}, fly, { pose: P.rideBack, pitch: 4, h: 0.48, plumb: true, notes: [{ at: 'fB', text: 'Weight the back foot: nose rises', dx: -60, dy: -90, tone: 'info' }] }) },
      { t: 23.8, s: Object.assign({}, fly, { pose: P.ride }) }
    ];
    EF.Player(screen, scene, K, { stepsHost: root.querySelector('.steps-host') });

    // comparison cards
    const cmp = root.querySelector('.compare');
    const cases = [
      { tone: 'good', title: 'Neutral stance', text: 'Hips over the mast, knees soft, chest up. The board flies level with almost no effort.', s: { pose: P.ride, plumb: true } },
      { tone: 'bad', title: 'Stiff legs', text: 'No suspension. Chop knocks the board around and you over-correct with your arms.', s: { pose: P.stiff, ghost: P.ride, plumb: true } },
      { tone: 'bad', title: 'Bent at the waist', text: 'Bottom sticks out, head goes down. Weight moves around unpredictably and the nose tends to dive.', s: { pose: P.bentWaist, ghost: P.ride, plumb: true, pitch: -3 } },
      { tone: 'bad', title: 'Sitting back', text: 'Weight behind the mast. The nose climbs until the foil breaches the surface and you drop.', s: { pose: P.rideBack, ghost: P.ride, plumb: true, pitch: 6, h: 0.5 } }
    ];
    for (const c of cases) {
      const card = H('figure', 'card ' + c.tone, cmp);
      card.style.margin = 0;
      const sc = new EF.Scene(card, { w: 460, h: 400, waterY: 250, px: 95, cx: 230, hud: false, label: c.title });
      sc.set(Object.assign({ h: 0.38, speed: 5, throttle: 0.4 }, c.s));
      EF.ambient(sc);
      const cap = H('figcaption', 'cap', card);
      H('b', '', cap, c.title);
      H('p', '', cap, c.text);
    }
  };
})(window.EF);
