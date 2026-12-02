import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * One WebGL renderer shared by every view. Views hand it a "stage":
 *   { scene, camera: {position, target}, controls: {...limits}, pickables, onFrame }
 * and it takes care of rendering, resizing, camera tweens and mouse picking.
 */
export class Viewer {
  constructor(container) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.9;
    container.appendChild(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    this.camera = new THREE.PerspectiveCamera(45, 1, 0.05, 2000);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.hovered = null;
    this.onHover = () => {};
    this.onPick = () => {};
    this.tween = null;
    this.stage = null;

    const el = this.renderer.domElement;
    let downAt = null;
    el.addEventListener('pointermove', (e) => this._move(e));
    el.addEventListener('pointerleave', () => this._setHover(null, null));
    el.addEventListener('pointerdown', (e) => (downAt = { x: e.clientX, y: e.clientY }));
    el.addEventListener('pointerup', (e) => {
      // treat as a click only if the pointer barely moved (not an orbit drag)
      if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 5) {
        const hit = this._pick(e);
        if (hit) this.onPick(hit.target, e);
      }
      downAt = null;
    });

    new ResizeObserver(() => this.resize()).observe(container);
    this.resize();
    this.last = performance.now();
    this.renderer.setAnimationLoop(() => this._frame());
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.container;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  setStage(stage, { animate = true } = {}) {
    if (this.stage?.dispose) this.stage.dispose();
    this.stage = stage;
    stage.scene.environment = this.envMap;
    this._setHover(null, null);

    const c = this.controls;
    const lim = stage.controls || {};
    c.minDistance = lim.minDistance ?? 1;
    c.maxDistance = lim.maxDistance ?? 200;
    c.maxPolarAngle = lim.maxPolarAngle ?? Math.PI / 2 - 0.02;
    c.minPolarAngle = lim.minPolarAngle ?? 0;
    c.enablePan = lim.enablePan ?? true;
    c.enableZoom = true;
    c.autoRotate = !!lim.autoRotate;
    c.autoRotateSpeed = 0.6;
    c.rotateSpeed = lim.rotateSpeed ?? 1;

    this.flyTo(stage.camera.position, stage.camera.target, animate ? 900 : 0);
  }

  /** Smoothly move the camera to a new position / target. */
  flyTo(position, target, ms = 900) {
    const p0 = this.camera.position.clone();
    const t0 = this.controls.target.clone();
    const p1 = position.clone();
    const t1 = target.clone();
    if (!ms) {
      this.camera.position.copy(p1);
      this.controls.target.copy(t1);
      this.controls.update();
      this.tween = null;
      return;
    }
    const start = performance.now();
    this.tween = (now) => {
      const k = Math.min(1, (now - start) / ms);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      this.camera.position.lerpVectors(p0, p1, e);
      this.controls.target.lerpVectors(t0, t1, e);
      if (k >= 1) this.tween = null;
    };
  }

  _pick(e) {
    if (!this.stage?.pickables?.length) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.stage.pickables, true);
    for (const h of hits) {
      let o = h.object;
      while (o && !o.userData.pick) o = o.parent;
      if (o) return { target: o, point: h.point };
    }
    return null;
  }

  _move(e) {
    const hit = this._pick(e);
    this._setHover(hit?.target || null, e);
  }

  _setHover(target, e) {
    if (target !== this.hovered) {
      this.hovered = target;
      this.renderer.domElement.style.cursor = target ? 'pointer' : 'grab';
    }
    this.onHover(target, e);
  }

  _frame() {
    const now = performance.now();
    if (this.tween) this.tween(now);
    this.controls.update();
    const dt = (now - this.last) / 1000;
    this.last = now;
    if (this.stage?.onFrame) this.stage.onFrame(this.camera, dt);
    if (this.stage) this.renderer.render(this.stage.scene, this.camera);
  }
}

/** Shared lighting rig + sky for every scene. */
export function makeScene({ sky = true, sunSize = 40, mood = 'day' } = {}) {
  const dusk = mood === 'dusk';
  const scene = new THREE.Scene();
  if (sky) {
    const c = document.createElement('canvas');
    c.width = 2; c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, 256);
    const stops = dusk ? ['#22305c', '#d9826a', '#f6c28e'] : ['#7fb0dc', '#cfe3f1', '#f3efe6'];
    grd.addColorStop(0, stops[0]);
    grd.addColorStop(0.55, stops[1]);
    grd.addColorStop(1, stops[2]);
    g.fillStyle = grd; g.fillRect(0, 0, 2, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    scene.background = t;
  }
  scene.add(dusk ? new THREE.HemisphereLight(0x8a93c9, 0x5a4636, 0.7) : new THREE.HemisphereLight(0xffffff, 0xb9a88f, 0.9));
  const sun = new THREE.DirectionalLight(dusk ? 0xffa060 : 0xfff3df, dusk ? 1.6 : 2.2);
  if (dusk) sun.position.set(-60, 14, -30);
  else sun.position.set(-30, 50, -25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const s = sunSize;
  Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 200 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  scene.userData.sun = sun;
  scene.userData.mood = mood;
  return scene;
}
