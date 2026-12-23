import * as THREE from 'three';
import { C } from './palette.js';
import { COUNT as N, formations } from './formations.js';

/* =====================================================================
   SCENE: draws the blocks and flies them between formations
   - All blocks are one InstancedMesh, so a whole model is one draw call.
   - Nothing is drawn while no stage is on screen or the tab is hidden.
   - If frames run slow, resolution drops first, then shadows go.
   ===================================================================== */
const VIEW = 10;              // world units from the top to the bottom of the screen
const FLY = 1.25;             // seconds each block takes to reach its new place
const STAGGER = 0.55;         // extra delay spread across the blocks
const STILL = 5.6;            // the moment every model shows while motion is paused

/**
 * Starts the scene on a canvas.
 *   live         choices the models read each frame (see SceneProvider.jsx)
 *   onSkill(s)   called when the skill pointed at in the model changes
 */
export function createScene(canvas, live, onSkill) {
  const stop = new AbortController(), signal = stop.signal;   // removes every listener at once
  let still = false;                                     // true while motion is paused
  // ---------- renderer, camera, light ----------
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 60);
  camera.position.z = VIEW / 2 / Math.tan(13 * Math.PI / 180);
  camera.updateMatrixWorld();   // labels are placed before the first render needs this

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8f8a86, 1.15));
  const sun = new THREE.DirectionalLight(0xffffff, 1.95);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 34 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5;
  scene.add(sun, sun.target);
  scene.environment = softboxes(renderer);

  // ---------- the blocks ----------
  const model = new THREE.Group(); scene.add(model);
  const mesh = new THREE.InstancedMesh(roundedBox(0.07), new THREE.MeshStandardMaterial({ roughness: 0.42, envMapIntensity: 0.42 }), N);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  for (let i = 0; i < N; i++) mesh.setColorAt(i, new THREE.Color(1, 1, 1));
  model.add(mesh);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; model.add(floor);

  // Each block remembers its pose now, and its pose when the last flight began.
  const make = () => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(), c: new THREE.Color() });
  const cur = Array.from({ length: N }, make), from = Array.from({ length: N }, make);
  const nudge = Array.from({ length: N }, () => new THREE.Vector3());
  const rnd = Array.from({ length: N }, () => [Math.random(), Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1]);
  cur.forEach((b, i) => { b.p.set(rnd[i][1] * 9, rnd[i][2] * 6, rnd[i][3] * 5); b.c.set(C.white); });

  // ---------- formations ----------
  const forms = {}, views = [];
  function add({ el, model: name, onPick }) {
    const f = forms[name] || (forms[name] = formations[name](live));
    views.push({ el, f, onPick, tags: [...el.querySelectorAll('.tag')], said: null });
    const on = (type, fn) => el.addEventListener(type, fn, { signal });
    on('pointerenter', e => { ptr.on = true; ptr.touch = e.pointerType !== 'mouse'; });
    // after a tap the name stays up until the page scrolls or something else is tapped
    on('pointerleave', e => { if (e.pointerType === 'mouse') ptr.on = false; dirty = true; });
    on('pointerdown', e => {
      ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; turn.drag = e.clientX; dirty = true;
      if (e.pointerType === 'mouse') el.setPointerCapture(e.pointerId);
    });
    dirty = true;
  }
  function remove({ el }) {
    const i = views.findIndex(v => v.el === el);
    if (i >= 0) { if (views[i] === view) view = null; views.splice(i, 1); }
  }
  let view = null, flight = 0;
  const anchor = { x: 0, y: 0, k: 1, rx: 0, ry: 0 }, slip = { x: 0, y: 0, k: 0, rx: 0, ry: 0 };

  // ---------- pointer: drag to turn, move to push, point to read ----------
  const ptr = { x: 0, y: 0, on: false, touch: false }, turn = { a: 0, v: 0, drag: null };
  let leanX = 0, leanY = 0, dirty = true;
  addEventListener('pointermove', e => {
    ptr.x = e.clientX; ptr.y = e.clientY; dirty = true;
    if (turn.drag !== null) { turn.v = (e.clientX - turn.drag) * 0.009; turn.a += turn.v; turn.drag = e.clientX; }
  }, { passive: true, signal });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { turn.drag = null; }, { signal });
  addEventListener('scroll', () => { dirty = true; if (ptr.touch) ptr.on = false; }, { passive: true, signal });

  // ---------- size ----------
  let W = 0, H = 0, ratio = Math.min(devicePixelRatio || 1, 2);
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setPixelRatio(ratio); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix(); dirty = true;
  }
  const sizer = new ResizeObserver(resize); sizer.observe(canvas); resize();

  // Slow device: lower the resolution, then give up shadows.
  let slow = 0, frames = 0;
  function watchSpeed(ms) {
    if (ms > 120) return;                                // a tab switch, not a slow frame
    slow += ms; if (++frames < 50) return;
    const avg = slow / frames; slow = frames = 0;
    if (avg < 23) return;
    if (ratio > 1) { ratio = Math.max(1, ratio - 0.5); resize(); }
    else if (sun.castShadow) sun.castShadow = false;
    else if (ratio > 0.7) { ratio = 0.7; resize(); }
  }

  // ---------- each frame ----------
  const o = {}, eul = new THREE.Euler(), tp = new THREE.Vector3(), tq = new THREE.Quaternion(), ts = new THREE.Vector3(), tc = new THREE.Color();
  const mat = new THREE.Matrix4(), pos = new THREE.Vector3(), inv = new THREE.Matrix4(), v3 = new THREE.Vector3();
  const ray = { o: new THREE.Vector3(), d: new THREE.Vector3() };
  const smooth = v => { v = Math.min(1, Math.max(0, v)); return v * v * v * (v * (v * 6 - 15) + 10); };
  let last = 0, time = 3, blank = false, loop = 0, lastSkill = null;

  function chooseView() {                                // the stage with most of itself on screen
    let best = null, most = 0;
    for (const v of views) {
      const r = v.el.getBoundingClientRect(); v.r = r;
      const seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
      if (seen > most + (v === view ? -30 : 0)) { most = seen; best = v; }
    }
    return best;
  }

  /** Where the model should sit, and how large, to fill a stage. */
  function goal(v, out) {
    const r = v.r, u = VIEW / H, [w, h] = v.f.size;
    out.x = (r.left + r.width / 2 - W / 2) * u; out.y = -(r.top + r.height / 2 - H / 2) * u;
    out.k = Math.min(r.width * u / w, r.height * u / h) * 0.96;
    out.rx = v.f.tilt[0]; out.ry = v.f.tilt[1];
    return out;
  }
  const want = {};
  function switchTo(v) {
    goal(v, want);
    const first = !view;
    turn.a %= Math.PI * 2;
    for (const k in slip) slip[k] = first ? 0 : anchor[k] - want[k];
    if (!first) { slip.ry += turn.a; view.tags.forEach(t => { t.style.opacity = 0; }); }
    turn.a = turn.v = 0;
    cur.forEach((b, i) => { const f = from[i]; f.p.copy(b.p); f.q.copy(b.q); f.s.copy(b.s); f.c.copy(b.c); });
    view = v; flight = still ? 9 : 0;
  }

  function frame(now) {
    loop = requestAnimationFrame(frame);
    const ms = now - last; last = now;
    if (document.hidden) return;
    const next = chooseView();
    if (!next) {                                         // only text on screen: rest
      if (!blank) { renderer.clear(); blank = true; }
      return;
    }
    if (next !== view) { switchTo(next); dirty = true; }
    if (still && !dirty) return;
    if (!blank && !still) watchSpeed(ms);
    blank = dirty = false;
    step(still ? 1 : Math.min(ms / 1000, 0.05));
  }

  function step(dt) {
    time = still ? STILL : time + dt;
    flight += dt;
    const f = view.f, damp = 1 - Math.exp(-dt * 5);
    if (f.tick) f.tick(dt);

    // model position, with the difference from the old stage fading out
    goal(view, want);
    const settle = 1 - smooth(flight / (FLY + STAGGER));
    for (const k in anchor) anchor[k] = want[k] + slip[k] * settle;
    if (turn.drag === null) {
      turn.a += turn.v * dt * 60; turn.v *= Math.exp(-dt * 3);
      if (f.spin && !still) turn.a += f.spin * dt;
    } else turn.v *= Math.exp(-dt * 12);                 // held still: no throw on release
    leanX += (((ptr.y / H - 0.5) * 0.16) - leanX) * damp;
    leanY += (((ptr.x / W - 0.5) * 0.3) - leanY) * damp;
    model.position.set(anchor.x, anchor.y, 0);
    model.scale.setScalar(anchor.k);
    model.rotation.set(anchor.rx + leanX, anchor.ry + turn.a + leanY, 0);
    model.updateMatrixWorld();
    sun.target.position.copy(model.position);
    sun.position.set(anchor.x - 5, anchor.y + 11, 9);
    const hasFloor = f.ground !== undefined;
    if (hasFloor) floor.position.y = f.ground;
    floor.material.opacity += ((hasFloor ? 0.28 * (1 - settle) : 0) - floor.material.opacity) * (hasFloor ? 1 : damp * 2);

    // pointer ray, in the model's own space
    const aim = ptr.on;
    if (aim) {
      inv.copy(model.matrixWorld).invert();
      ray.d.set(ptr.x / W * 2 - 1, 1 - ptr.y / H * 2, 0.5).unproject(camera).applyMatrix4(inv);
      ray.o.copy(camera.position).applyMatrix4(inv);
      ray.d.sub(ray.o).normalize();
    }
    const push = f.push === undefined ? 1 : f.push;
    let hit = -1, near = Infinity;

    for (let i = 0; i < N; i++) {
      const b = cur[i], a = from[i], r = rnd[i];
      f.pose(i, time, o);
      tp.set(o.x, o.y, o.z); tq.setFromEuler(eul.set(o.rx, o.ry, o.rz)); ts.set(o.sx, o.sy, o.sz); tc.set(o.c);
      const e = smooth((flight - r[0] * STAGGER) / FLY);
      if (e < 1) {                                       // in flight: curve and tumble a little
        const arc = Math.sin(e * Math.PI);
        b.p.lerpVectors(a.p, tp, e); b.p.x += r[1] * arc * 0.9; b.p.y += r[2] * arc * 0.9; b.p.z += r[3] * arc * 1.6;
        b.q.slerpQuaternions(a.q, tq, e); b.s.lerpVectors(a.s, ts, e); b.c.lerpColors(a.c, tc, e);
      } else {                                           // settled: follow the formation
        const g = still ? 1 : 1 - Math.exp(-dt * 16);
        b.p.copy(tp); b.q.copy(tq); b.s.lerp(ts, g); b.c.lerp(tc, g);
      }
      // dodge the pointer
      const n = nudge[i]; v3.set(0, 0, 0);
      if (aim) {
        pos.copy(b.p).sub(ray.o); const along = pos.dot(ray.d);
        pos.addScaledVector(ray.d, -along);              // offset from the ray
        const d = pos.length();
        if (d < 0.3 && along < near && b.s.x > 0.02) { near = along; hit = i; }
        if (push && !ptr.touch && d < 0.95) v3.copy(pos).multiplyScalar((0.95 - d) * 0.55 * push / (d + 0.05)).addScaledVector(ray.d, -(0.95 - d) * 0.5 * push);
      }
      n.lerp(v3, 1 - Math.exp(-dt * 8));
      mat.compose(pos.copy(b.p).add(n), b.q, b.s);
      mesh.setMatrixAt(i, mat); mesh.setColorAt(i, b.c);
    }
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;

    // tell React which block is pointed at, only when it changes
    const found = f.pick && hit >= 0 ? f.pick(hit) : null, text = found ? found.text : null;
    if (text !== view.said) { view.said = text; view.onPick(text); }
    const skill = (found && found.skill) || null;
    if (String(skill) !== String(lastSkill)) { lastSkill = skill; onSkill(skill); }

    // HTML labels follow points on the model
    if (view.tags.length && f.labels) {
      const ready = flight > FLY + STAGGER * 0.6 ? 1 : 0;
      view.tags.forEach((t, k) => {
        v3.set(...f.labels[k]).applyMatrix4(model.matrixWorld).project(camera);
        const x = (v3.x + 1) / 2 * W - view.r.left, y = (1 - v3.y) / 2 * H - view.r.top;
        t.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
        t.style.opacity = ready;
      });
    }
    renderer.render(scene, camera);
  }
  loop = requestAnimationFrame(t => { last = t; loop = requestAnimationFrame(frame); });

  return {
    add, remove,
    redraw() { dirty = true; },
    setMotion(on) { still = !on; dirty = true; },
    dispose() {
      cancelAnimationFrame(loop); stop.abort(); sizer.disconnect();
      mesh.geometry.dispose(); mesh.material.dispose(); scene.environment.dispose(); renderer.dispose();
    }
  };
}

/** A 1 x 1 x 1 box with soft edges, so blocks catch the light. */
function roundedBox(r) {
  const g = new THREE.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal;
  const v = new THREE.Vector3(), c = new THREE.Vector3(), h = 0.5 - r;
  // pull the outer grid lines in so all bending happens at the edges
  const snap = x => { const k = Math.round((x + 0.5) * 5); return [-0.5, -h, -h / 3, h / 3, h, 0.5][k]; };
  for (let i = 0; i < p.count; i++) {
    v.set(snap(p.getX(i)), snap(p.getY(i)), snap(p.getZ(i)));
    c.copy(v).clampScalar(-h, h); v.sub(c).normalize();
    n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
  }
  return g;
}

/** Studio reflections: a white room with bright panels, baked once at start. */
function softboxes(renderer) {
  const room = new THREE.Scene(), box = new THREE.BoxGeometry();
  const add = (c, x, y, z, sx, sy, sz, side) => {
    const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c, c, c), side: side || THREE.FrontSide }));
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); room.add(m);
  };
  add(0.55, 0, 0, 0, 20, 20, 20, THREE.BackSide);
  add(5, 0, 9, 2, 9, 0.2, 5); add(3, -9, 2, 4, 0.2, 7, 5); add(2, 9, 0, 3, 0.2, 9, 2);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(room, 0.03).texture;
  pm.dispose(); return t;
}
