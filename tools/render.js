// Renders still "photos" of the property from the generated 3D model.
// Used by tools/render-images.cjs to (re)create public/images/*.jpg.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { getFloor, getRoom } from '../src/data/building.js';
import { createBuildingStage, createFloorStage, createRoomStage } from '../src/three/scenes.js';
import { roomCentre } from '../src/three/rooms.js';

export const SHOTS = {
  'exterior-day':  { kind: 'building', mood: 'day',  fov: 38, pos: [42, 7, -58], target: [0, 19, 0] },
  'exterior-dusk': { kind: 'building', mood: 'dusk', fov: 38, pos: [-46, 5, -52], target: [0, 20, 0] },
  'aerial':        { kind: 'building', mood: 'day',  fov: 40, pos: [34, 72, -44], target: [0, 28, 2] },
  'street':        { kind: 'building', mood: 'day',  fov: 55, pos: [-6, 1.7, -30], target: [-2, 14, 0] },
  'floor-penthouse': { kind: 'floor', level: 10, fov: 40, pos: [12, 22, -20], target: [0, 0, 1] },
  'floor-typical':   { kind: 'floor', level: 3, fov: 40, pos: [-12, 22, -20], target: [0, 0, 1] },
  // Rooms: cut-away view from direction [dx, dz] (walls facing the camera removed)
  'living':   { kind: 'room', level: 10, room: 'PH-living',  dir: [0.6, -1], dist: 1.0, elev: 0.75 },
  'kitchen':  { kind: 'room', level: 10, room: 'PH-kitchen', dir: [-0.7, 1], dist: 1.3, elev: 0.9 },
  'bedroom':  { kind: 'room', level: 10, room: 'PH-master',  dir: [1, -0.8], dist: 1.25, elev: 0.85 },
  'bathroom': { kind: 'room', level: 10, room: 'PH-mbath',   dir: [0.8, -1], dist: 1.3, elev: 1.0 },
  'dining':   { kind: 'room', level: 10, room: 'PH-dining',  dir: [-0.6, 1], dist: 1.3, elev: 0.9 },
  'lobby':    { kind: 'room', level: 0,  room: 'G-lobby',    dir: [0.7, 1], dist: 1.0, elev: 0.75 },
  'gym':      { kind: 'room', level: 0,  room: 'G-gym',      dir: [-0.6, -1], dist: 1.0, elev: 0.75 },
  'apartment-living': { kind: 'room', level: 3, room: 'A-living', dir: [0.7, 1], dist: 1.2, elev: 0.85 },
  'study':    { kind: 'room', level: 10, room: 'PH-study',   dir: [-1, -0.7], dist: 1.4, elev: 1.0 },
};

export function renderShot(name, width = 1600, height = 900) {
  const s = SHOTS[name];
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = s.kind === 'room' ? 1.0 : 0.95;
  document.body.append(renderer.domElement);
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(s.fov, width / height, 0.05, 2000);
  let scene;
  if (s.kind === 'building') {
    const stage = createBuildingStage({ mood: s.mood });
    stage.paint();
    scene = stage.scene;
    camera.position.set(...s.pos);
    camera.lookAt(new THREE.Vector3(...s.target));
  } else if (s.kind === 'floor') {
    scene = createFloorStage(getFloor(s.level)).scene;
    camera.position.set(...s.pos);
    camera.lookAt(new THREE.Vector3(...s.target));
  } else {
    camera.fov = 45;
    camera.updateProjectionMatrix();
    const floor = getFloor(s.level);
    const room = getRoom(floor, s.room);
    scene = createRoomStage(floor, room).scene;
    const c = roomCentre(room);
    const span = Math.max(room.w, room.d) + 1.5;
    const d = new THREE.Vector3(s.dir[0], 0, s.dir[1]).normalize();
    camera.position.copy(c).addScaledVector(d, span * s.dist * 0.72).setY(span * s.elev * 0.78 + 1);
    camera.lookAt(c.clone().setY(0.7));
    // cut away the walls between camera and room
    const v = new THREE.Vector3();
    scene.traverse((o) => {
      const w = o.userData.wall;
      if (w && o.parent?.userData.room === room && v.copy(camera.position).sub(w.centre).dot(w.inward) < 0) o.visible = false;
    });
  }
  scene.environment = env;
  renderer.render(scene, camera);
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/jpeg', 0.84);
}

window.SHOTS = Object.keys(SHOTS);
window.renderShot = renderShot;
window.__ready = true;
