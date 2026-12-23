import { skillGroups } from '../data/skills.js';
import { roles as jobs } from '../data/experience.js';
import { C } from './palette.js';

/* =====================================================================
   FORMATIONS: what the blocks build in each section

   The site owns COUNT blocks. A formation says where each block belongs,
   and scene.js flies the blocks from one formation to the next.

   A formation is a function that receives `state` (route, mode, group,
   floor: see SceneProvider.jsx) and returns an object:
     size   [width, height]  model size in units, used to fit it to its stage
     tilt   [x, y]           resting rotation in radians
     ground number           height of the shadow floor (leave out for none)
     spin   number           constant turning speed (leave out for none)
     push   number           how strongly blocks dodge the pointer (default 1)
     labels [[x, y, z], ...] one point for each label in the section's stage
     pose(i, t, o)           writes block i at time t (seconds) into o:
                             x y z, rx ry rz, sx sy sz, c (a colour from C)
     pick(i)                 optional { text, skill } for a block pointed at
   To add a model: write a function, add it to `formations` at the bottom,
   and pass its name to <Stage model="...">.
   ===================================================================== */
export const COUNT = 256;

// ---------- helpers ----------
const TAU = Math.PI * 2;
const rand = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const spread = (i, k, r) => (rand(i, k) * 2 - 1) * r;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const mix = (a, b, k) => a + (b - a) * k;
function set(o, x, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0) {
  o.x = x; o.y = y; o.z = z; o.sx = sx; o.sy = sy; o.sz = sz; o.c = c; o.rx = rx; o.ry = ry; o.rz = rz;
}
const hide = o => set(o, 0, 0, 0, 0, 0, 0, C.white);
/** Collects fixed blocks: add(x, y, z, sx, sy, sz, colour, rx, ry, rz) */
function builder() {
  const list = [];
  return { list, add: (...a) => list.push(a), put: (i, o) => (list[i] ? set(o, ...list[i]) : hide(o)) };
}

// ---------- HOME: loose sheets pass through a prism and leave in order ----------
function home() {
  const FRAME = 36, lanes = [C.red, C.white, C.blue, C.ink, C.teal], perLane = (COUNT - FRAME) / 5;
  const corners = [[0, 1.75], [1.75, -1.3], [-1.75, -1.3]];
  return {
    size: [9.6, 5.4], tilt: [0.24, -0.5],
    pose(i, t, o) {
      if (i < FRAME) {                                   // the triangular prism frame
        const side = Math.floor(i / 12), k = (i % 12 + 0.5) / 12;
        const a = corners[side], b = corners[(side + 1) % 3];
        set(o, mix(a[0], b[0], k), mix(a[1], b[1], k), 0, 0.27, 0.24, 1.5, C.ink,
          0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]));
        return;
      }
      const n = i - FRAME, lane = n % 5;
      const u = ((Math.floor(n / 5) + lane * 0.2) / perLane + t / 34) % 1;   // 0 enters, 1 leaves
      const loose = 1 - ease(u / 0.5);                   // 1 = chaotic, 0 = in order
      const fan = ease((u - 0.44) / 0.5);
      const show = ease(u / 0.05) * ease((1 - u) / 0.04);
      const wob = Math.sin(t * 0.7 + i) * 0.12 * loose;
      set(o,
        mix(-4.7, 4.7, u) + spread(i, 1, 0.5) * loose,
        spread(i, 2, 2.6) * loose + wob + (lane - 2) * mix(0.12, 0.92, fan),
        spread(i, 3, 2.3) * loose,
        0.07 * show, mix(0.6, mix(0.3, 0.62, fan), 1 - loose) * show, mix(0.5, 0.85, 1 - loose) * show,
        loose > 0.35 ? C.white : lanes[lane],
        (spread(i, 4, 2.4) + t * 0.25) * loose, spread(i, 5, 2.4) * loose, spread(i, 6, 1.6) * loose);
    }
  };
}

// ---------- ABOUT: initials with a ring of blocks in orbit ----------
function about() {
  const b = builder(), glyphs = [
    ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],     // A
    ['10001', '10001', '10001', '10101', '10101', '11011', '10001']];    // W
  glyphs.forEach((rows, g) => rows.forEach((row, r) => [...row].forEach((on, c) => {
    if (on === '1') for (let q = 0; q < 4; q++) {
      b.add((g ? 0.35 : -2.6) + c * 0.5 + (q % 2) * 0.25, 1.5 - r * 0.5 - (q >> 1) * 0.25, 0,
        0.235, 0.235, 0.8, g ? C.blue : C.red);
    }
  })));
  const fixed = b.list.length;
  return {
    size: [7.4, 5.4], tilt: [0.16, 0.42],
    pose(i, t, o) {
      if (i < fixed) return b.put(i, o);
      const n = i - fixed, a = n / (COUNT - fixed) * TAU + t * 0.12, r = 3.25 + spread(i, 1, 0.3);
      set(o, Math.cos(a) * r, Math.sin(a) * 0.75 + spread(i, 2, 0.14), Math.sin(a) * r,
        0.17, 0.17, 0.17, n % 3 ? C.yellow : C.ink, a + t * 0.3, a, 0);
    }
  };
}

// ---------- SKILLS: built from data/skills.js ----------
function skills(state) {
  const groups = skillGroups;
  const mid = (groups.length - 1) / 2, step = 1.4, base = -2, floorH = 0.28;
  const info = [];                                       // block -> [group, floor, corner]
  groups.forEach((g, gi) => g.items.forEach((_, f) => { for (let q = 0; q < 4; q++) info.push([gi, f, q]); }));
  const fixed = Math.min(info.length, COUNT), plinth = COUNT - fixed;
  const weight = groups.map(() => 1);                    // 1 = full height, near 0 = folded
  const labels = groups.map(() => [0, 0, 0]);
  return {
    size: [8.8, 6], tilt: [0.3, -0.28], ground: base - 0.13, push: 0, labels,
    tick(dt) {                                           // ease towers up and down
      groups.forEach((g, k) => {
        const goal = state.group < 0 || state.group === k ? 1 : 0.22;
        weight[k] += (goal - weight[k]) * (1 - Math.exp(-dt * 6));
        labels[k][0] = (k - mid) * step; labels[k][1] = base + g.items.length * floorH * weight[k] + 0.35;
      });
    },
    pose(i, t, o) {
      if (i >= fixed) {                                  // spare blocks pave the floor
        const n = i - fixed, cols = Math.ceil(plinth / 4), x = Math.floor(n / 4);
        return set(o, (x - (cols - 1) / 2) * 8.6 / cols, base - 0.07, (n % 4 - 1.5) * 0.46, 8.6 / cols - 0.03, 0.08, 0.43, C.grey);
      }
      const [g, f, q] = info[i], w = weight[g];
      const hot = state.floor && state.floor[0] === g && state.floor[1] === f;
      const d = hot ? 0.33 : 0.23, s = hot ? 0.58 : 0.45;
      set(o, (g - mid) * step + (q % 2 ? d : -d), base + (f + 0.5) * floorH * w, q > 1 ? d : -d,
        s, 0.24 * w, s, C[groups[g].colour]);
    },
    pick(i) {
      if (i >= fixed) return null;
      const [g, f] = info[i];
      return { text: groups[g].items[f], skill: [g, f] };
    }
  };
}

// ---------- AI WORKFLOW: a laptop whose page is built, fixed or checked ----------
function laptop(state) {
  const W = 17, H = 12, s = 0.42, SCREEN = W * H, KEYS = 40;
  const bugs = [[4, 3], [13, 4], [2, 8], [8, 9], [14, 8], [6, 1]];       // [column, row] of broken blocks
  function page(c, r) {                                  // colour of each block on the page
    if (r === 0) return [C.red, C.yellow, C.teal][c] ?? C.ink;
    if (r === 1) return c > 0 && c < 4 ? C.ink : c > 9 && c < 16 && c % 2 ? C.grey : C.white;
    if (r < 6) {
      if (c > 10 && c < 16 && r > 2) return C.yellow;
      return (r === 3 && c > 0 && c < 8) || (r === 4 && c > 0 && c < 6) ? C.white : C.blue;
    }
    if (r > 6 && r < 11) {
      if (c > 0 && c < 5) return C.red;
      if (c > 5 && c < 11) return C.sky;
      if (c > 11 && c < 16) return C.teal;
    }
    return C.white;
  }
  return {
    size: [8.4, 6.8], tilt: [0.16, 0.42], ground: -2.3,
    pose(i, t, o) {
      const u = (t / 9) % 1;
      if (i < SCREEN) {
        const c = i % W, r = Math.floor(i / W), x = (c - (W - 1) / 2) * s, y = 2.95 - r * s;
        set(o, x, y, 0, s * 0.96, s * 0.96, 0.24, page(c, r));
        if (state.mode === 0) {                          // build: rows drop into place
          const e = ease((u * 3.2 - (r + rand(i, 1) * 2) / (H + 2)) / 0.3) * ease((1 - u) / 0.05);
          o.z = (1 - e) * 2.2; o.y += (1 - e) * 0.5; o.rx = (1 - e) * 1.6;
          o.sx *= e; o.sy *= e; o.sz *= e;
        } else if (state.mode === 1) {                   // fix: broken blocks snap back one by one
          const b = bugs.findIndex(p => p[0] === c && p[1] === r);
          if (b >= 0) {
            const e = ease((u * 1.15 - 0.1 - b * 0.13) / 0.08) * ease((1 - u) / 0.05), off = 1 - e;
            o.z = off * 1.3; o.x += off * spread(b, 2, 0.5); o.y -= off * 0.3;
            o.rx = off * 0.7; o.rz = off * (b % 2 ? 0.7 : -0.7);
            o.sx *= 1 + off * 0.5; o.sy *= 1 + off * 0.5; if (off > 0.5) o.c = C.red;
          }
        } else {                                         // check: a bar scans the page
          const near = Math.max(0, 1 - Math.abs(c - (u * (W + 4) - 2)) / 1.6);
          o.z = near * 0.45;
        }
        return;
      }
      const n = i - SCREEN;
      if (n < KEYS) return set(o, (n % 10 - 4.5) * 0.71, -2.16, 0.55 + Math.floor(n / 10) * 0.6, 0.68, 0.2, 0.57, C.ink);
      const k = n - KEYS, on = state.mode === 2 ? 1 : 0; // the scanning bar, hidden otherwise
      set(o, (u * (W + 4) - 2 - (W - 1) / 2) * s, 3 - k * 0.42, on ? 0.75 : -0.05, 0.16 * on, 0.42 * on, 0.16 * on, C.ink);
    }
  };
}

// ---------- SPECTRO-AI: three decks, and sheets that take the chosen route ----------
function spectro(state) {
  const b = builder(), deck = [[-2.7, 1.1], [0, 0.15], [2.7, -0.8]], tone = [C.sky, C.sky, C.red];
  deck.forEach(([x, y], k) => {
    for (let a = 0; a < 6; a++) for (let c = 0; c < 4; c++)
      b.add(x + (a - 2.5) * 0.38, y, -0.9 + (c - 1.5) * 0.4, 0.36, 0.14, 0.38, tone[k]);
    for (let p = 0; p < 12; p++) {                       // four legs of three blocks
      const h = (y + 2.1) / 3;
      b.add(x + (p % 2 ? 0.9 : -0.9), -2.1 + h * (Math.floor(p / 4) + 0.5), -0.9 + (p % 4 > 1 ? 0.55 : -0.55), 0.14, h * 0.96, 0.14, C.navy);
    }
  });
  for (let n = 0; n < 64; n++)                           // the output tray
    b.add((n % 16 - 7.5) * 0.5, -2.04, 1.3 + Math.floor(n / 16) * 0.46, 0.46, 0.12, 0.42, C.yellow);
  const fixed = b.list.length, trip = [], P = [0, 0, 0], Q = [0, 0, 0];
  function stop(i, k, route, p) {                        // point k along the trip
    if (k === 0) { p[0] = -4.2 + spread(i, 1, 0.9); p[1] = 3.1 + spread(i, 2, 0.6); p[2] = spread(i, 3, 1.4) - 0.6; }
    else if (k <= route + 1) { const d = deck[k - 1]; p[0] = d[0] + spread(i, 4 + k, 0.8); p[1] = d[1] + 0.16; p[2] = -0.9 + spread(i, 8 + k, 0.5); }
    else { p[0] = (Math.floor(rand(i, 12) * 16) - 7.5) * 0.5; p[1] = -1.92; p[2] = 1.3 + Math.floor(rand(i, 13) * 4) * 0.46; }
  }
  return {
    size: [9.4, 6.6], tilt: [0.42, -0.42], ground: -2.12,
    labels: [[-2.7, 1.75, -0.9], [0, 0.8, -0.9], [2.7, -0.15, -0.9], [0, -2, 3.3]],
    pose(i, t, o) {
      if (i < fixed) return b.put(i, o);
      const raw = t / 9 + rand(i, 0), lap = Math.floor(raw), u = raw - lap;
      const m = trip[i] || (trip[i] = { lap, route: state.route });
      if (m.lap !== lap) { m.lap = lap; m.route = state.route; }   // new route on the next lap
      const legs = m.route + 2, s = u * legs, k = Math.min(legs - 1, Math.floor(s));
      const e = ease((s - k - 0.25) / 0.75);             // rest, then hop
      stop(i, k, m.route, P); stop(i, k + 1, m.route, Q);
      const tidy = k > 0 ? 1 : e, show = ease(u / 0.05) * ease((1 - u) / 0.05);
      set(o, mix(P[0], Q[0], e), mix(P[1], Q[1], e) + Math.sin(e * Math.PI) * 0.7, mix(P[2], Q[2], e),
        0.36 * show, 0.05 * show, 0.46 * show, k === legs - 1 && e > 0.5 ? C.yellow : C.white,
        spread(i, 20, 2) * (1 - tidy), spread(i, 21, 3) * (1 - tidy), spread(i, 22, 2) * (1 - tidy));
    }
  };
}

// ---------- CONNECTED VEHICLE: a car sending telemetry to a message hub ----------
function vehicle() {
  const b = builder();
  for (let x = 0; x < 11; x++) for (let z = 0; z < 4; z++) {            // body
    const px = (x - 5) * 0.42, pz = (z - 1.5) * 0.48, lamp = z === 0 || z === 3;
    b.add(px, -1.1, pz, 0.41, 0.34, 0.47, x === 0 || x === 10 ? C.ink : C.white);
    b.add(px, -0.75, pz, 0.41, 0.34, 0.47, lamp && x === 10 ? C.yellow : lamp && x === 0 ? C.blue : C.white);
  }
  for (let x = 0; x < 6; x++) for (let z = 0; z < 4; z++) {             // glass and roof
    const end = x === 0 ? 0.35 : x === 5 ? -0.35 : 0;
    b.add((x - 3) * 0.4, -0.32, (z - 1.5) * 0.44, 0.39, 0.52, 0.43, C.ink, 0, 0, end);
    if (x > 0 && x < 5) b.add((x - 3) * 0.4, -0.01, (z - 1.5) * 0.45, 0.4, 0.13, 0.45, C.white);
  }
  const body = b.list.length, W = 32, HUB = 28, ROAD = 18;
  return {
    size: [8.2, 6.2], tilt: [0.26, -0.62], ground: -1.72,
    labels: [[0.2, 3.15, 0], [-0.4, 0.42, 1]],
    pose(i, t, o) {
      if (i < body) { b.put(i, o); o.y += Math.sin(t * 5 + o.x) * 0.012; return; }
      let n = i - body;
      if (n < W) {                                       // four wheels, eight wedges each
        const w = n >> 3, a = (n % 8) / 8 * TAU - t * 3;
        return set(o, (w % 2 ? 1.35 : -1.35) + Math.cos(a) * 0.23, -1.3 + Math.sin(a) * 0.23, w > 1 ? 0.92 : -0.92,
          0.3, 0.26, 0.26, n % 8 ? C.ink : C.white, 0, 0, a);
      }
      n -= W;
      if (n < HUB) {                                     // the message hub
        const a = n / HUB * TAU + t * 0.4;
        return set(o, 0.2 + Math.cos(a) * 1.05, 2.35, Math.sin(a) * 1.05, 0.42, 0.32, 0.2, n % 4 ? C.white : C.blue, 0, -a, 0);
      }
      n -= HUB;
      if (n < ROAD) {                                    // lane markings rushing past
        const u = (Math.floor(n / 2) / (ROAD / 2) + t * 0.22) % 1;
        const s = ease(u / 0.1) * ease((1 - u) / 0.1);
        return set(o, mix(4.2, -4.2, u), -1.69, n % 2 ? 1.75 : -1.75, 0.55 * s, 0.04, 0.12 * s, C.white);
      }
      n -= ROAD;                                         // telemetry rising to the hub
      const u = (n / (COUNT - body - W - HUB - ROAD) + t * 0.16) % 1, a = n * 2.4 + t, r = Math.sin(u * Math.PI) * 0.55 + 0.1;
      const s = 0.17 * ease(u / 0.12) * ease((1 - u) / 0.1);
      set(o, mix(-0.4, 0.2, u) + Math.cos(a) * r, mix(0.1, 2.3, u), Math.sin(a) * r, s, s, s, C.yellow, a, a, 0);
    }
  };
}

// ---------- BILLING: two operators trade traffic around a growing ledger ----------
function billing() {
  const b = builder();
  for (const side of [-1, 1]) {
    const X = side * 3.1;
    for (let k = 0; k < 9; k++) {                        // tapering mast
      const r = mix(0.72, 0.1, k / 9), r2 = mix(0.72, 0.1, (k + 1) / 9), y = -2.2 + k * 0.46;
      for (let l = 0; l < 4; l++) {
        const sx = l % 2 ? 1 : -1, sz = l > 1 ? 1 : -1, m = (r + r2) / 2, lean = (r - r2) / 0.46;
        b.add(X + sx * m, y + 0.23, sz * m, 0.1, 0.48, 0.1, C.white, -sz * lean, 0, sx * lean);
        if (k % 2 === 0) b.add(X + (l < 2 ? 0 : sx * r), y, l < 2 ? sx * r : 0, l < 2 ? r * 2 : 0.07, 0.07, l < 2 ? 0.07 : r * 2, C.white);
      }
    }
    for (let p = 0; p < 3; p++) { const a = p / 3 * TAU; b.add(X + Math.cos(a) * 0.28, 2.05, Math.sin(a) * 0.28, 0.12, 0.7, 0.24, C.red, 0, -a, 0); }
  }
  for (let l = 0; l < 7; l++) for (let c = 0; c < 6; c++)                // ledger
    b.add((c % 3 - 1) * 0.52, -2.08 + l * 0.27, (c > 2 ? 0.36 : -0.36), 0.5, 0.2, 0.68, l % 2 ? C.white : C.yellow);
  const fixed = b.list.length, moving = COUNT - fixed;
  return {
    size: [8.6, 6.2], tilt: [0.2, 0.34], ground: -2.24,
    labels: [[-3.1, 2.85, 0], [0, 0.35, 0], [3.1, 2.85, 0]],
    pose(i, t, o) {
      if (i < fixed) return b.put(i, o);
      const n = i - fixed, dir = n % 2 ? 1 : -1, u = (n / moving + t * 0.07) % 1;
      const s = ease(u / 0.06) * ease((1 - u) / 0.06), a = u * Math.PI;
      // call records arc from mast to mast, one lane each way
      set(o, dir * mix(-2.9, 2.9, u), 1.8 + Math.sin(a) * 1.05 * dir * (dir > 0 ? 1 : 0.75), dir * 0.35 * Math.sin(a),
        0.26 * s, 0.13 * s, 0.13 * s, dir > 0 ? C.red : C.sky, 0, 0, Math.cos(a) * 0.55 * (dir > 0 ? 1 : 0.75));
    }
  };
}

// ---------- EXPERIENCE: a spiral stair with one step per month ----------
function experience() {
  const month = s => { const [y, m] = s.split('-').map(Number); return y * 12 + m - 1; };
  const roles = jobs.map(j => ({ from: month(j.from), c: C[j.colour], name: `${j.title}, ${j.place}` })).sort((a, b) => a.from - b.from);
  const now = new Date(), first = roles[0].from, total = Math.min(COUNT, now.getFullYear() * 12 + now.getMonth() - first + 1);
  const per = Math.max(1, Math.min(6, Math.floor(COUNT / total)));       // blocks in each step
  const used = total * per, spare = COUNT - used, H = 5.2, rise = H / total;
  const role = k => roles.filter(r => r.from <= first + k).pop();
  return {
    size: [5.8, 6.6], tilt: [0.36, 0.2], ground: -H / 2 - 0.1, spin: 0.12, push: 0.4,
    pose(i, t, o) {
      if (i >= used) {                                   // central column
        const n = i - used, h = (H + 0.5) / spare;
        return set(o, 0, -H / 2 + h * (n + 0.5), 0, 0.42, h * 0.97, 0.42, C.ink, 0, n * 0.12, 0);
      }
      const k = Math.floor(i / per), j = i % per, a = k * 0.4, w = 2.2 / per, r = 0.32 + w * (j + 0.5);
      set(o, Math.cos(a) * r, -H / 2 + rise * (k + 0.5), Math.sin(a) * r,
        w * 0.96, Math.min(0.16, rise * 1.1), 0.3 + r * 0.26, role(k).c, 0, -a, 0);
    },
    pick(i) {
      if (i >= used) return null;
      const m = first + Math.floor(i / per), d = new Date(Math.floor(m / 12), m % 12, 1);
      return { text: d.toLocaleString('en', { month: 'long', year: 'numeric' }) + ': ' + role(m - first).name };
    }
  };
}

// ---------- CONTACT: a letter sliding out of an envelope ----------
function contact() {
  const W = 16, H = 10, s = 0.36;
  return {
    size: [6.6, 6], tilt: [0.12, -0.45],
    pose(i, t, o) {
      if (i < W * H) {
        const c = i % W, r = Math.floor(i / W), x = c - (W - 1) / 2;
        const fold = 6.6 - Math.abs(x) * 0.78;           // row where the flap edge runs
        const edge = Math.abs(r - fold) < 0.62, flap = r < fold;
        return set(o, x * s, 0.6 - r * s, flap ? 0.12 : 0, s * 0.97, s * 0.97, 0.3, edge ? C.red : C.white);
      }
      const n = i - W * H, c = n % 12, r = Math.floor(n / 12), y = 1.15 + Math.sin(t * 0.8) * 0.45;
      const line = (r === 2 && c > 1 && c < 8) || (r === 4 && c > 1 && c < 10);
      set(o, (c - 5.5) * s, y + 0.95 - r * s, -0.42, s * 0.97, s * 0.97, 0.12, line ? C.ink : C.blue);
    }
  };
}

export const formations = { home, about, skills, laptop, spectro, vehicle, billing, experience, contact };
