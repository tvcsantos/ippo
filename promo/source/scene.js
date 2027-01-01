/* global document, window, location, performance, requestAnimationFrame, getComputedStyle, URLSearchParams */
// Draws the video. render(t) sets every element for one moment, so frames are
// the same however fast they're captured.
import * as cue from './cues.js';

const stage = document.getElementById('stage');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, p) => a + (b - a) * p;
const part = (t, start, length) => clamp((t - start) / length);
const inOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

/** The app's own easing, cubic-bezier(0.2, 0.8, 0.2, 1). */
function ease(x) {
  if (x <= 0 || x >= 1) return clamp(x);
  let low = 0,
    high = 1,
    u = x;
  const at = (a, b) =>
    3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u * u * b + u ** 3;
  for (let i = 0; i < 24; i++) {
    u = (low + high) / 2;
    if (at(0.2, 0.2) < x) low = u;
    else high = u;
  }
  return at(0.8, 1);
}
/** Settles with one small overshoot, for stones and cards that land. */
const pop = (p) =>
  p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-6.5 * p) * Math.cos(9 * p);

function el(parent, className, html = '', style = {}) {
  const node = document.createElement('div');
  node.className = className;
  node.innerHTML = html;
  Object.assign(node.style, style);
  parent.append(node);
  return node;
}
const px = (style) =>
  Object.fromEntries(
    Object.entries(style).map(([k, v]) => [
      k,
      typeof v === 'number' ? `${v}px` : v,
    ]),
  );
const text = (parent, x, y, html, className) =>
  el(parent, `text ${className}`, html, px({ left: x, top: y }));
/** Text arrives as it does in the app, rising slightly into place. */
function arrive(node, t, start, end = Infinity) {
  const p = ease(part(t, start, 0.6));
  const out = part(t, end, 0.3);
  node.style.opacity = p * (1 - out);
  node.style.transform = `translateY(${(1 - p) * 36}px)`;
}

/* ---------- Koishi, drawn as in src/ui/Koishi.tsx ---------- */
function koishi(parent, shadow = 'rgb(123 134 148 / .28)') {
  const root = el(
    parent,
    'abs',
    `<svg viewBox="0 0 160 160" width="160" height="160" style="position:absolute;left:-80px;top:-150px;overflow:visible">
  <ellipse data-shadow cx="80" cy="150" rx="44" ry="5" fill="${shadow}"/>
  <g data-body>
  <ellipse data-foot cx="54" cy="142" rx="14" ry="8" fill="#5C6877"/><ellipse data-foot cx="108" cy="142" rx="14" ry="8" fill="#5C6877"/>
  <path d="M17 101C14 76 30 55 58 48c24-6 55-5 72 12 14 14 18 34 14 50-5 20-28 25-62 25-38 0-62-8-65-34Z" fill="#93A0AF"/>
  <path d="M22 112c10 14 30 17 60 17 32 0 54-5 62-21-3 21-27 27-62 27-33 0-54-6-60-23Z" fill="#7C8998"/>
  <g fill="#7C8998"><circle cx="124" cy="76" r="3"/><circle cx="133" cy="88" r="2"/><circle cx="116" cy="66" r="2"/><circle cx="30" cy="96" r="2.5"/></g>
  <g data-sprout><path d="M60 48c0-7 0-11-1-16" fill="none" stroke="#467548" stroke-width="3.5" stroke-linecap="round"/><path d="M59 34c-3-8-10-11-18-9 2 9 9 12 18 9ZM59 32c1-9 8-13 17-12 0 9-7 14-17 12Z" fill="#76AD72"/></g>
  <path d="M27 71C32 58 44 51 58 48c13-3 28-4 41-2 3 5-1 10-7 10-3 6-11 8-16 4-3 8-13 10-18 4-3 8-12 10-17 5-4 5-10 6-14 2Z" fill="#5E9460"/>
  <g fill="#76AD72"><circle cx="50" cy="56" r="2.5"/><circle cx="70" cy="52" r="2"/><circle cx="85" cy="50" r="2.5"/></g>
  <g data-face><g fill="#E2A08C" opacity=".75"><ellipse cx="53" cy="99" rx="7" ry="4.5"/><ellipse cx="109" cy="99" rx="7" ry="4.5"/></g>
  <g data-happy><g fill="none" stroke="#1B2230" stroke-width="4" stroke-linecap="round"><path d="M58 89c3-6 11-6 14 0M90 89c3-6 11-6 14 0"/></g><path d="M72 97h18c0 12-18 12-18 0Z" fill="#1B2230"/></g>
  <g data-calm><g data-eyes><g fill="#1B2230"><ellipse cx="65" cy="87" rx="5" ry="6.5"/><ellipse cx="97" cy="87" rx="5" ry="6.5"/></g><g fill="#fff"><circle cx="67" cy="84.5" r="1.8"/><circle cx="99" cy="84.5" r="1.8"/></g></g><path d="M74 98c4 5 10 5 14 0" fill="none" stroke="#1B2230" stroke-width="3.5" stroke-linecap="round"/></g></g>
  </g></svg>`,
  );
  const q = (name) => root.querySelector(`[data-${name}]`);
  const parts = Object.fromEntries(
    ['shadow', 'body', 'sprout', 'face', 'happy', 'calm', 'eyes'].map((n) => [
      n,
      q(n),
    ]),
  );
  return {
    root,
    set({
      t,
      x,
      y,
      size,
      lift = 0,
      squash = 0,
      happy = false,
      lookX = 0,
      lookY = 0,
      sway = 0,
      tilt = 0,
    }) {
      const s = size / 160;
      root.style.transform = `translate(${x}px,${y}px) scale(${s})`;
      const breathe = Math.sin(t * 2.6) * 0.008;
      const sy = 1 + squash + breathe,
        sx = 1 - squash * 0.7 - breathe * 0.6;
      parts.body.setAttribute(
        'transform',
        `translate(80 ${150 - lift / s}) rotate(${tilt}) scale(${sx} ${sy}) translate(-80 -150)`,
      );
      const near = clamp(1 - lift / s / 110, 0.45);
      parts.shadow.setAttribute(
        'transform',
        `translate(80 150) scale(${near}) translate(-80 -150)`,
      );
      parts.sprout.setAttribute(
        'transform',
        `rotate(${Math.sin(t * 1.9) * 3 + sway} 60 48)`,
      );
      parts.face.setAttribute(
        'transform',
        `translate(${4 + lookX} ${6 + lookY})`,
      );
      parts.happy.style.display = happy ? '' : 'none';
      parts.calm.style.display = happy ? 'none' : '';
      // Ten blinks are added so that the opening, before 0, blinks as well.
      const blink = (t + 31.7) % 3.1;
      const open = blink < 0.16 ? Math.abs(blink / 0.08 - 1) : 1;
      parts.eyes.setAttribute(
        'transform',
        `translate(0 87) scale(1 ${Math.max(0.1, open)}) translate(0 -87)`,
      );
    },
  };
}

/**
 * Position along a list of landings. `stops[0]` is where Koishi starts, and
 * every later stop is touched exactly at its time, so sounds match.
 */
function hopping(t, stops, height, length = 0.42) {
  let at = stops[0],
    squash = 0,
    lift = 0,
    sway = 0,
    x = at.x,
    y = at.y;
  for (let i = 1; i < stops.length; i++) {
    const stop = stops[i],
      from = stops[i - 1];
    const len = Math.min(length, stop.t - (from.t ?? -9) - 0.06);
    const u = t - stop.t;
    if (u >= 0) {
      ({ x, y } = stop);
      squash = u < 0.5 ? -0.2 * Math.exp(-u * 9) * Math.cos(u * 20) : 0;
      sway =
        u < 1
          ? 16 *
            Math.exp(-u * 5) *
            Math.sin(u * 16) *
            Math.sign(stop.x - from.x || 1)
          : 0;
      lift = 0;
    } else if (u > -len) {
      const p = 1 + u / len;
      x = mix(from.x, stop.x, p);
      y = mix(from.y, stop.y, p);
      lift = height * 4 * p * (1 - p);
      squash = 0.07 * Math.sin(Math.PI * p);
      sway = -14 * Math.sign(stop.x - from.x || 1) * Math.sin(Math.PI * p);
      break;
    } else {
      if (u > -len - 0.14)
        squash = -0.12 * Math.sin((Math.PI * (u + len + 0.14)) / 0.14 / 1.25);
      break;
    }
  }
  return { x, y, lift, squash, sway };
}

/** Opens a scene from the stone at (x, y). */
function wipe(scene, t, start, x, y, end = Infinity) {
  const shown = t >= start && t < end;
  scene.style.display = shown ? '' : 'none';
  if (!shown) return false;
  const p = part(t, start, 0.75);
  // While it is still a stone, it's a plain one. The scene shows once it's large.
  scene.cover ??= el(scene, 'fill', '', {
    background: getComputedStyle(scene).backgroundColor,
  });
  scene.cover.style.opacity = 1 - part(p, 0.55, 0.4);
  if (p >= 1) scene.style.clipPath = '';
  else {
    const g =
      p < 0.35
        ? 0.07 * ease(p / 0.35)
        : mix(0.07, 1, inOut((p - 0.35) / 0.65) ** 1.1);
    scene.style.clipPath = `ellipse(${g * 2900}px ${g * (p < 0.35 ? 900 : mix(900, 2300, (p - 0.35) / 0.65))}px at ${x}px ${y}px)`;
  }
  return true;
}
const scenes = [];
const scene = (className) => el(stage, `scene ${className}`);

/* ---------- 1. A mountain becomes a path ---------- */
{
  const root = scene('indigo');
  const world = el(root, 'abs');
  const ground = 880,
    gap = 170;
  const rows = 9,
    stones = [];
  let order = 0;
  for (let row = rows - 1; row >= 0; row--) {
    const count = rows - row;
    for (let i = 0; i < count; i++) {
      const jitter = Math.sin(row * 12.9 + i * 78.2);
      const from = {
        x: 1300 + (i - (count - 1) / 2) * 134 + jitter * 10,
        y: ground - row * 57,
      };
      stones.push({ row, i, count, from, order: order++, jitter });
    }
  }
  // The lowest stones are drawn first, so that each row rests on the one below.
  const nodes = [...stones]
    .sort((a, b) => a.row - b.row)
    .map((stone) => {
      const snow = stone.row >= 6 || (stone.row === 5 && stone.i === 1);
      const shade = ['#203a78', '#243f81', '#1d3570'][
        (stone.i + stone.row) % 3
      ];
      const node = el(
        world,
        'abs',
        '',
        px({ width: 168, height: 84, borderRadius: '50%' }),
      );
      return {
        ...stone,
        node,
        snow,
        colour: snow
          ? ['#e3e9f6', '#cdd8ef', '#f2f4f5'][(stone.i * 2 + stone.row) % 3]
          : shade,
      };
    });
  // Nearest stones go first. The trail continues past the right edge.
  const queue = [...nodes].sort((a, b) => b.order - a.order).reverse();
  queue.forEach((stone, index) => (stone.slot = index + 1));
  const home = el(
    world,
    'abs',
    '',
    px({ width: 130, height: 38, borderRadius: '50%', background: '#203a78' }),
  );
  const startX = 250;
  const spot = (slot) => ({
    x: startX + slot * gap,
    y: ground + (slot % 2 ? 14 : 0),
  });
  home.style.transform = `translate(${startX - 65}px,${ground - 19}px)`;
  // Stones behind Koishi that only belong to the logo at the start.
  const behind = [-1, -2, -3].map((slot) => {
    const node = el(
      world,
      'abs',
      '',
      px({
        width: 130,
        height: 38,
        borderRadius: '50%',
        background: '#203a78',
      }),
    );
    const { x, y } = spot(slot);
    node.style.transform = `translate(${x - 65}px,${y - 19}px)`;
    return node;
  });
  const k = koishi(world, 'rgb(20 36 78 / .5)');
  const line1 = text(
    root,
    140,
    130,
    'Learning something new<br>can look like a mountain.',
    'h',
  );
  const line2 = text(root, 140, 130, 'Ippo turns it into steps.', 'h');
  const kanji = text(root, 140, 120, '一歩', '');
  kanji.style.fontSize = '300px';
  kanji.style.lineHeight = '1';
  const meaning = text(
    root,
    790,
    222,
    'ippo<br><span class="soft" style="font-size:60px">Japanese for “one step”</span>',
    'h',
  );
  const word = text(root, 170, 250, 'Ippo', '');
  word.style.fontSize = '250px';
  word.style.lineHeight = '1.1';
  const tag = text(root, 176, 545, 'Small steps. Big skills.', '');
  tag.style.fontSize = '68px';
  tag.style.color = '#e3e9f6';
  const stops = [
    { x: startX, y: ground },
    ...cue.trailHops.map((t, i) => ({ t, ...spot(i + 1) })),
  ];

  scenes.push((t) => {
    root.style.display = t < cue.wipes.courses + 0.8 ? '' : 'none';
    if (t >= cue.wipes.courses + 0.8) return;
    const hop = hopping(t, stops, 88);
    for (const stone of nodes) {
      const begin = cue.mountainFalls + 0.1 + stone.slot * 0.034;
      const p = part(t, begin, 0.95);
      const e = inOut(p),
        to = spot(stone.slot);
      const grow = ease(
        part(t, 0.1 + stone.row * 0.07 + Math.abs(stone.jitter) * 0.08, 0.7),
      );
      const w = mix(1, 130 / 168, e),
        h = mix(1, 38 / 84, e);
      const x = mix(stone.from.x, to.x, e);
      const y =
        mix(stone.from.y, to.y, e ** 1.5) -
        Math.sin(Math.PI * e) * 130 +
        (1 - grow) * 90;
      stone.node.style.opacity = grow;
      stone.node.style.background =
        e > 0 && stone.snow
          ? `color-mix(in srgb,#203a78 ${e * 100}%,${stone.colour})`
          : e > 0.5
            ? '#203a78'
            : stone.colour;
      stone.node.style.transform = `translate(${x}px,${y}px) scale(${w},${h}) translate(-84px,-42px)`;
    }
    // The camera follows Koishi, then moves in until the picture is the banner.
    const last = stops.at(-1);
    const follow = inOut(part(t, cue.trailHops[0] - 0.3, 2.3));
    // The video opens this close too, then pulls back to show the mountain.
    const opening = 1 - inOut(part(t, -0.85, 1.05));
    const close = Math.max(
      opening,
      inOut(part(t, cue.trailHops.at(-1) + 0.15, 1.2)),
    );
    behind.forEach((node) => {
      node.style.opacity = 1 - part(t, -0.75, 0.5);
    });
    const zoom = mix(1 + part(t, 0, 7.5) * 0.03, 2.35, close);
    const focus = mix(startX, last.x, follow);
    const anchorX = mix(mix(startX, 760, follow), 1500, close),
      anchorY = mix(ground, 850, close);
    world.style.transform = `translate(${anchorX}px,${anchorY}px) scale(${zoom}) translate(${-focus}px,${-ground}px)`;
    const gaze = part(t, 1.2, 0.5) * (1 - part(t, 6.6, 0.4));
    k.set({
      t,
      ...hop,
      size: 165,
      lookX: 7 * gaze + 3 * follow * (1 - close),
      lookY: -5 * gaze,
      happy: t > cue.logoIn + 0.2 && t < cue.logoIn + 1.7,
    });
    arrive(line1, t, 0.7, cue.mountainFalls - 0.25);
    arrive(line2, t, cue.mountainFalls + 0.15, cue.trailHops[0] - 0.55);
    arrive(kanji, t, cue.trailHops[0] - 0.15, cue.logoIn - 0.55);
    arrive(meaning, t, cue.trailHops[1] - 0.1, cue.logoIn - 0.55);
    if (t < 0) {
      // Fully visible from the first frame, which players show as the cover.
      arrive(word, t, -cue.OPENING - 1, -0.9);
      arrive(tag, t, -cue.OPENING - 1, -0.9);
    } else {
      arrive(word, t, cue.logoIn - 0.1);
      arrive(tag, t, cue.logoIn + 0.5);
    }
  });
}

/* ---------- 2. Courses ---------- */
{
  const root = scene('light');
  text(root, 140, 110, 'What do you want to learn?', 'h');
  const title = root.lastChild;
  const icon = (body) =>
    `<svg viewBox="0 0 100 100" width="130" height="130" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const courses = [
    [
      'Rust',
      icon(
        '<path d="M36 20c-12 0-8 12-8 19 0 6-4 11-11 11 7 0 11 5 11 11 0 7-4 19 8 19M64 20c12 0 8 12 8 19 0 6 4 11 11 11-7 0-11 5-11 11 0 7 4 19-8 19"/>',
      ),
    ],
    [
      'AI basics',
      icon(
        '<path d="M28 28 L72 50 M28 72 L72 50"/><circle cx="24" cy="26" r="9"/><circle cx="24" cy="74" r="9"/><circle cx="76" cy="50" r="11" fill="currentColor"/>',
      ),
    ],
    [
      'Electricity basics',
      icon(
        '<circle cx="50" cy="50" r="21"/><path d="M35 35 L65 65 M65 35 L35 65 M50 14V19 M50 81V86 M14 50H19 M81 50H86 M25 25L28 28 M72 72L75 75 M75 25L72 28 M28 72L25 75"/>',
      ),
    ],
    [
      'Electronics basics',
      icon(
        '<path d="M10 54H32M66 54H90M32 34V74L66 54ZM66 34V74M62 24L73 13M65 12L74 12L74 21M76 32L87 21M79 20L88 20L88 29"/>',
      ),
    ],
  ];
  const places = [
    [310, 800],
    [745, 660],
    [1180, 800],
    [1615, 660],
  ];
  const dots = el(
    root,
    'abs',
    '<svg width="1920" height="1080" style="position:absolute"><path data-trail d="M-60 740 C 90 800 150 800 310 800 S 560 660 745 660 S 1000 800 1180 800 S 1430 660 1615 660 S 1900 720 1990 700" fill="none" stroke="#d9dee2" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 30"/></svg>',
  );
  const stones = courses.map(([name, svg], i) => {
    const [x, y] = places[i];
    const node = el(
      root,
      `abs blob ${i % 2 ? 'even' : ''}`,
      svg,
      px({
        left: x - 145,
        top: y - 95,
        width: 290,
        height: 190,
        display: 'grid',
        placeItems: 'center',
        transformOrigin: '50% 50%',
        border: '6px solid #2d4b96',
      }),
    );
    const label = text(root, x - 300, y + 118, name, 's');
    label.style.width = '600px';
    label.style.textAlign = 'center';
    return { node, label };
  });
  const k = koishi(root, 'rgb(0 0 0 / 0)');
  const top = (i) => ({ x: places[i][0], y: places[i][1] - 82 });
  const stops = [
    { x: -160, y: 640 },
    ...cue.courseHops.map((t, i) => ({ t, ...top(i) })),
  ];
  scenes.push((t) => {
    if (!wipe(root, t, cue.wipes.courses, 1500, 850, cue.wipes.lesson + 0.8))
      return;
    const s = cue.wipes.courses;
    arrive(title, t, s + 0.45);
    dots.style.opacity = part(t, s + 0.5, 0.5);
    stones.forEach(({ node, label }, i) => {
      const p = pop(part(t, s + 0.5 + i * 0.12, 0.8));
      const landed = ease(part(t, cue.courseHops[i], 0.28));
      const u = t - cue.courseHops[i];
      const dip =
        u > 0 && u < 0.6 ? 12 * Math.exp(-u * 7) * Math.cos(u * 16) : 0;
      node.style.transform = `translateY(${dip}px) scale(${p})`;
      node.style.background = `color-mix(in srgb,#2d4b96 ${landed * 100}%,#e3e9f6)`;
      node.style.color = `color-mix(in srgb,#ffffff ${landed * 100}%,#2d4b96)`;
      arrive(label, t, s + 0.65 + i * 0.12);
    });
    const hop = hopping(t, stops, 120, 0.46);
    k.set({
      t,
      ...hop,
      size: 230,
      happy: t > cue.courseHops[3] && t < cue.courseHops[3] + 1.2,
      lookX: t < cue.courseHops[3] ? 5 : 0,
    });
  });
}

/* ---------- 3. A lesson on a phone ---------- */
{
  const root = scene('light');
  root.style.background = '#e3e9f6';
  const a = text(root, 140, 180, 'Learn one idea.', 'h');
  const b = text(root, 140, 296, 'Use it straight away.', 'h');
  const c = text(
    root,
    140,
    890,
    'Most lessons take under 10 minutes.',
    's soft',
  );
  const W = 570,
    scale = (W - 24) / 390,
    H = 800 * scale + 24;
  const phone = el(
    root,
    'phone',
    '',
    px({ left: 1230, top: 64, width: W, height: H }),
  );
  const [h1, h2, h3, h4, h5, h6] = cue.lessonHops;
  // [time, image, slides in as a new step]
  const screens = [
    [0, 'explain'],
    [h1, 'predict', 1],
    [h1 + 0.3, 'predict-typed'],
    [cue.lessonRight[0], 'predict-right'],
    [h2, 'fill', 1],
    [h2 + 0.3, 'fill-typed'],
    [cue.lessonRight[1], 'fill-right'],
    [h3, 'why', 1],
    [h4, 'shadowing', 1],
    [h5, 'shadow-result', 1],
    [h6, 'order0', 1],
    [cue.orderMoves[0], 'order1'],
    [cue.orderMoves[1], 'order2'],
    [cue.orderMoves[2], 'order3'],
    [cue.lessonRight[2], 'order-right'],
    [cue.lessonDone, 'complete', 1],
  ].map(([at, name, slide]) => {
    const img = document.createElement('img');
    img.src = `images/${name}.png`;
    phone.append(img);
    return { at, slide, img };
  });
  const taps = [
    [h1, 72, 533],
    [cue.lessonRight[0], 88, 432],
    [h2, 70, 572],
    [cue.lessonRight[1], 90, 364],
    [h3, 57, 479],
    [cue.orderMoves[0], 350, 390],
    [cue.orderMoves[1], 350, 318],
    [cue.orderMoves[2], 350, 390],
    [cue.lessonRight[2], 88, 557],
    [cue.lessonDone, 70, 668],
  ].map(([at, x, y]) => ({
    at,
    node: el(phone, 'tap', '', px({ left: x * scale, top: y * scale })),
  }));
  const at = (i) => ({ x: 205 + i * 142, y: 760 + (i % 2 ? 14 : 0) });
  const stones = Array.from({ length: 7 }, (_, i) =>
    el(
      root,
      `abs blob ${i % 2 ? 'even' : ''}`,
      '',
      px({
        left: at(i).x - 62,
        top: at(i).y - 26,
        width: 124,
        height: 60,
        border: '5px solid #7b8591',
        transformOrigin: '50% 50%',
      }),
    ),
  );
  const k = koishi(root, 'rgb(0 0 0 / .18)');
  const stops = [
    { ...at(0) },
    ...cue.lessonHops.map((t, i) => ({ t, ...at(i + 1) })),
    { t: cue.lessonDone + 0.3, ...at(6) },
    { t: cue.lessonDone + 0.84, ...at(6) },
  ];
  scenes.push((t) => {
    if (!wipe(root, t, cue.wipes.lesson, 1615, 640, cue.wipes.mistake + 0.8))
      return;
    const s = cue.wipes.lesson;
    arrive(a, t, s + 0.45);
    arrive(b, t, cue.lessonHops[0] - 0.4);
    arrive(c, t, cue.lessonHops[2] - 0.2);
    const rise = ease(part(t, s + 0.3, 0.9));
    phone.style.transform = `translateY(${(1 - rise) * 500}px)`;
    screens.forEach(({ at: start, slide, img }, i) => {
      const p = slide ? ease(part(t, start, 0.3)) : 1;
      const next = screens[i + 1];
      const gone = next && t >= next.at + (next.slide ? 0.3 : 0);
      const pushed = next?.slide ? ease(part(t, next.at, 0.3)) : 0;
      img.style.display = t >= start && !gone ? '' : 'none';
      img.style.transform = `translateX(${(1 - p - pushed) * 100}%)`;
    });
    taps.forEach(({ at: when, node }) => {
      const u = t - when;
      const on = u > -0.25 && u < 0.3;
      node.style.display = on ? '' : 'none';
      if (on) {
        node.style.opacity =
          u < 0 ? 0.38 * part(u, -0.25, 0.15) : 0.38 * (1 - u / 0.3);
        node.style.transform = `scale(${u < 0 ? mix(1.3, 0.8, part(u, -0.25, 0.25)) : mix(0.8, 1.7, ease(u / 0.3))})`;
      }
    });
    stones.forEach((node, i) => {
      const doneAt = i < 6 ? cue.lessonHops[i] - 0.2 : cue.lessonDone;
      const done = ease(part(t, doneAt, 0.28));
      const here = t >= (i ? cue.lessonHops[i - 1] : 0);
      node.style.background = `color-mix(in srgb,#2d4b96 ${done * 100}%,transparent)`;
      node.style.borderColor = here ? '#2d4b96' : '#7b8591';
      node.style.transform = `scale(${pop(part(t, s + 0.45 + i * 0.05, 0.7))})`;
    });
    const hop = hopping(t, stops, 95, 0.3);
    const scaleIn = pop(part(t, s + 0.7, 0.7));
    k.set({
      t,
      ...hop,
      size: 200 * Math.max(0.01, scaleIn),
      lookX: t < cue.lessonDone ? 6 : 0,
      lookY: t < cue.lessonDone ? -2 : 0,
      happy: t > cue.lessonDone,
    });
  });
}

/* ---------- 4. A mistake, close up ---------- */
{
  const root = scene('light');
  const Z = 1.9,
    left = 800;
  const page = el(
    root,
    'abs',
    '',
    px({ left, top: 0, width: 560 * Z, height: 900 * Z }),
  );
  const m = cue.mistake;
  const shots = [
    [0, 'mistake-0'],
    [m.pick, 'mistake-1'],
    [m.wrong, 'mistake-2'],
    [m.again, 'mistake-3'],
    [m.repick, 'mistake-4'],
    [m.right, 'mistake-5'],
  ].map(([at, name]) => {
    const img = document.createElement('img');
    img.src = `images/${name}.png`;
    img.style.cssText = 'position:absolute;left:0;top:0;width:100%';
    page.append(img);
    return { at, img };
  });
  const taps = [
    [m.pick, 200, 430],
    [m.wrong, 90, 519],
    [m.again, 74, 609],
    [m.repick, 200, 312],
    [m.right, 90, 519],
  ].map(([at, x, y]) => ({
    at,
    node: el(
      page,
      'tap',
      '',
      px({
        left: x * Z,
        top: y * Z,
        width: 90,
        height: 90,
        margin: '-45px 0 0 -45px',
      }),
    ),
  }));
  const a = text(root, 140, 190, 'Get it wrong?', 'h');
  const b = text(root, 140, 306, 'Find out why.', 'h');
  const c = text(root, 140, 306, 'Try again.', 'h');
  const d = text(root, 140, 462, 'You never run out<br>of tries.', 's soft');
  el(
    root,
    'blob',
    '',
    px({
      position: 'absolute',
      left: 245,
      top: 858,
      width: 260,
      height: 90,
      background: '#d9dee2',
    }),
  );
  const k = koishi(root, 'rgb(0 0 0 / .14)');
  const stops = [
    { x: 375, y: 890 },
    { t: m.right + 0.42, x: 375, y: 890 },
    { t: m.right + 0.96, x: 375, y: 890 },
  ];
  scenes.push((t) => {
    if (!wipe(root, t, cue.wipes.mistake, 1095, 780, cue.wipes.memory + 0.8))
      return;
    const down = inOut(part(t, m.wrong + 0.1, 0.7)),
      up = inOut(part(t, m.again - 0.05, 0.6)),
      again = inOut(part(t, m.right + 0.1, 0.7));
    page.style.transform = `translateY(${-205 * (down - up) - 270 * again}px)`;
    shots.forEach(({ at, img }, i) => {
      const next = shots[i + 1];
      img.style.display =
        t >= at && !(next && t >= next.at + 0.12) ? '' : 'none';
      img.style.opacity = i ? part(t, at, 0.12) : 1;
    });
    taps.forEach(({ at, node }) => {
      const u = t - at,
        on = u > -0.3 && u < 0.35;
      node.style.display = on ? '' : 'none';
      if (on) {
        node.style.opacity =
          u < 0 ? 0.38 * part(u, -0.3, 0.15) : 0.38 * (1 - u / 0.35);
        node.style.transform = `scale(${u < 0 ? mix(1.3, 0.8, part(u, -0.3, 0.3)) : mix(0.8, 1.7, ease(u / 0.35))})`;
      }
    });
    arrive(a, t, cue.wipes.mistake + 0.45);
    arrive(b, t, m.wrong + 0.15, m.again - 0.2);
    arrive(c, t, m.again + 0.1);
    arrive(d, t, m.repick);
    const tilt =
      -5 * ease(part(t, m.wrong, 0.3)) * (1 - ease(part(t, m.again, 0.3)));
    k.set({
      t,
      ...hopping(t, stops, 120, 0.42),
      size: 300,
      tilt,
      lookX: 6,
      lookY: -3,
      happy: t > m.right + 0.1,
    });
  });
}

/* ---------- 5. Ideas come back ---------- */
{
  const root = scene('indigo');
  const a = text(root, 140, 130, 'Ideas come back', 'h'),
    b = text(root, 140, 246, 'before they fade.', 'h');
  const names = ['Variables', 'Mutability', 'Constants', 'Types', 'Functions'];
  const at = (i) => ({ x: 300 + i * 330, y: 850 + (i % 2 ? 22 : 0) });
  const stones = names.map((name, i) =>
    el(
      root,
      `abs blob ${i % 2 ? 'even' : ''}`,
      name,
      px({
        left: at(i).x - 145,
        top: at(i).y - 50,
        width: 290,
        height: 116,
        display: 'grid',
        placeItems: 'center',
        fontSize: '36px',
        background: '#e3e9f6',
        color: '#1b2230',
        transformOrigin: '50% 50%',
      }),
    ),
  );
  const card = document.createElement('img');
  card.src = 'images/card.png';
  card.style.cssText =
    'position:absolute;left:1010px;top:96px;width:700px;border-radius:28px;transform-origin:50% 100%';
  root.append(card);
  const k = koishi(root, 'rgb(20 36 78 / .3)');
  const seat = (i) => ({ x: at(i).x, y: at(i).y - 38 });
  const stops = [
    seat(4),
    ...cue.memoryHops.map((t, i) => ({ t, ...seat(3 - i) })),
    { t: 37.56, ...seat(0) },
    { t: 38.1, ...seat(0) },
  ];
  const landed = cue.memoryHops.at(-1);
  scenes.push((t) => {
    if (!wipe(root, t, cue.wipes.memory, 375, 890, cue.wipes.yours + 0.8))
      return;
    const s = cue.wipes.memory;
    arrive(a, t, s + 0.45);
    arrive(b, t, s + 0.95);
    const back = ease(part(t, landed, 0.35));
    stones.forEach((node, i) => {
      const fade = [0.84, 0.5, 0.32, 0.16, 0][i] * inOut(part(t, s + 0.5, 1.6));
      const u = t - (i === 0 ? landed : i < 4 ? cue.memoryHops[3 - i] : 99);
      const dip =
        u > 0 && u < 0.6 ? 12 * Math.exp(-u * 7) * Math.cos(u * 16) : 0;
      node.style.opacity = i === 0 ? mix(1 - fade, 1, back) : 1 - fade;
      node.style.transform = `translateY(${dip}px)`;
      // Koishi covers the top of a stone, so names sit in the lower half.
      node.style.paddingTop = '34px';
    });
    const p = part(t, cue.reviewCard, 0.8);
    card.style.opacity = clamp(p * 5);
    card.style.transform = `translateY(${(1 - ease(p)) * 60}px) scale(${mix(0.94, 1, ease(p))})`;
    const away = t < cue.memoryHops[0] - 0.3;
    k.set({
      t,
      ...hopping(t, stops, 78, 0.3),
      size: 215,
      lookX: away ? -2 : t < landed ? -10 : 2,
      lookY: t > cue.reviewCard - 0.1 && away ? -5 : 0,
      happy: t > landed,
    });
  });
}

/* ---------- 6. Yours, by night ---------- */
{
  const root = scene('night');
  const rows = ['No account.', 'No ads.', 'No tracking.'].map((line, i) => {
    const n = text(root, 140, 200 + i * 148, line, '');
    n.style.fontSize = '120px';
    return n;
  });
  const sub = text(
    root,
    140,
    700,
    'Your progress stays on your device, and<br>the courses you start work offline.',
    's soft',
  );
  const W = 560;
  const phone = el(
    root,
    'phone',
    '<img src="images/home-dark.png">',
    px({
      left: 1180,
      top: 400,
      width: W,
      height: 1160,
      borderColor: '#2e3742',
      background: '#12161c',
    }),
  );
  const k = koishi(root, 'rgb(0 0 0 / .35)');
  const seat = { x: 1460, y: 403 };
  const stops = [
    { x: 1460, y: 403 },
    ...cue.yoursLines.slice(0, 3).map((t) => ({ t, ...seat })),
  ];
  scenes.push((t) => {
    if (!wipe(root, t, cue.wipes.yours, 300, 850, cue.wipes.end + 0.8)) return;
    rows.forEach((n, i) => arrive(n, t, cue.yoursLines[i] - 0.05));
    arrive(sub, t, cue.yoursLines[3]);
    const rise = 1 - ease(part(t, cue.wipes.yours + 0.1, 0.8));
    phone.style.transform = `translateY(${rise * 500}px)`;
    const hop = hopping(t, stops, 90, 0.36);
    k.set({
      t,
      ...hop,
      y: hop.y + rise * 500,
      size: 290,
      lookX: -4,
      happy: t > cue.yoursLines[3],
    });
  });
}

/* ---------- 7. The banner, and where to go ---------- */
{
  const root = scene('indigo');
  // The same trail as docs/images/banner.png, at three quarters of its size.
  const trail = [
    [700, 932, 176, 52],
    [930, 912, 216, 64],
    [1180, 890, 264, 76],
    [1500, 864, 368, 100],
  ].map(([x, y, w, h]) => ({
    x,
    y,
    node: el(
      root,
      'abs',
      '',
      px({
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: '50%',
        background: '#203a78',
        transformOrigin: '50% 50%',
      }),
    ),
  }));
  const word = text(root, 170, 170, 'Ippo', '');
  word.style.fontSize = '250px';
  word.style.lineHeight = '1.1';
  const tag = text(root, 176, 462, 'Small steps. Big skills.', '');
  tag.style.fontSize = '68px';
  tag.style.color = '#e3e9f6';
  const link = el(
    root,
    'text',
    'tiago.santos.com.pt/ippo',
    px({
      left: 176,
      top: 612,
      background: '#fff',
      color: '#2d4b96',
      fontSize: '46px',
      padding: '22px 44px 26px',
      borderRadius: '28px',
    }),
  );
  const note = text(root, 180, 748, 'Free, in your browser', '');
  note.style.fontSize = '36px';
  note.style.color = '#e3e9f6';
  const k = koishi(root, 'rgb(0 0 0 / 0)');
  const sizes = [190, 235, 290, 430];
  const stops = [
    { x: 440, y: 1150 },
    ...cue.endHops.map((t, i) => ({ t, x: trail[i].x, y: trail[i].y + 4 })),
    { t: 47.4, x: 1500, y: 868 },
    { t: 49.2, x: 1500, y: 868 },
  ];
  scenes.push((t) => {
    if (!wipe(root, t, cue.wipes.end, 1460, 400)) return;
    const s = cue.wipes.end;
    trail.forEach(({ node }, i) => {
      node.style.transform = `scale(${pop(part(t, s + 0.3 + i * 0.1, 0.7))})`;
    });
    let size = 170;
    cue.endHops.forEach((at, i) => {
      size = mix(size, sizes[i], clamp((t - at + 0.42) / 0.42));
    });
    k.set({
      t,
      ...hopping(t, stops, 150, 0.42),
      size,
      lookX: t < cue.endHops[3] ? 5 : 0,
      happy: t > cue.endTitle - 0.1,
    });
    arrive(word, t, s + 0.7);
    arrive(tag, t, s + 1.3);
    arrive(link, t, cue.endLink - 0.1);
    arrive(note, t, cue.endLink + 0.35);
  });
}

/** Draws the picture at a time in the video, counted from its first frame. */
window.render = (time) => {
  for (const draw of scenes) draw(time - cue.OPENING);
};
window.ready = Promise.all([
  document.fonts.load('700 20px Zen'),
  document.fonts.load('700 20px ZenJ', '一歩'),
  ...[...document.images].map((img) => img.decode()),
]).then(() => window.render(0));

// Opened by hand, the page plays in real time.
if (!new URLSearchParams(location.search).has('capture')) {
  await window.ready;
  const started = performance.now();
  const frame = () => {
    window.render(((performance.now() - started) / 1000) % cue.DURATION);
    requestAnimationFrame(frame);
  };
  frame();
}
