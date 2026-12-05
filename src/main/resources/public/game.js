import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount = document.getElementById('game');
const scoreEl = document.getElementById('score');
const speedEl = document.getElementById('speed');
const bestEl = document.getElementById('best');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayCopy = document.getElementById('overlay-copy');
const startBtn = document.getElementById('start-btn');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050817);
scene.fog = new THREE.Fog(0x050817, 25, 115);

const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 180);
camera.position.set(0, 7.3, 12.5);
camera.lookAt(0, 0, -7);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x9bbcff, 0x151020, 1.6));
const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(-5, 12, 8);
keyLight.castShadow = true;
scene.add(keyLight);

const roadMat = new THREE.MeshStandardMaterial({ color: 0x11182a, roughness: 0.88 });
const road = new THREE.Mesh(new THREE.PlaneGeometry(12, 150), roadMat);
road.rotation.x = -Math.PI / 2;
road.position.set(0, -0.08, -48);
road.receiveShadow = true;
scene.add(road);

const grid = new THREE.GridHelper(150, 60, 0x1c526d, 0x152b48);
grid.position.set(0, 0.015, -48);
scene.add(grid);

const laneLines = [];
for (const x of [-2, 2]) {
  const line = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.025, 3.4), new THREE.MeshBasicMaterial({ color: 0x27eaff }));
  for (let i = 0; i < 24; i++) {
    const segment = line.clone();
    segment.position.set(x, 0.03, 8 - i * 6);
    scene.add(segment);
    laneLines.push(segment);
  }
}
for (const x of [-5.85, 5.85]) {
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 150), new THREE.MeshBasicMaterial({ color: 0xff2ca8 }));
  edge.position.set(x, 0.02, -48);
  scene.add(edge);
}

const city = new THREE.Group();
const buildingMats = [
  new THREE.MeshStandardMaterial({ color: 0x101b38, emissive: 0x071a44, emissiveIntensity: 0.8 }),
  new THREE.MeshStandardMaterial({ color: 0x24132e, emissive: 0x360b35, emissiveIntensity: 0.7 })
];
for (let side of [-1, 1]) {
  for (let i = 0; i < 30; i++) {
    const h = 3 + Math.random() * 13;
    const w = 1.5 + Math.random() * 3;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 2 + Math.random() * 4), buildingMats[Math.floor(Math.random() * 2)]);
    b.position.set(side * (8 + Math.random() * 9), h / 2 - 0.1, -i * 5 - Math.random() * 3);
    city.add(b);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, 0.12, 0.05), new THREE.MeshBasicMaterial({ color: side === 1 ? 0x28eaff : 0xff3cac }));
    sign.position.set(b.position.x, h * 0.65, b.position.z + 1.1);
    city.add(sign);
  }
}
scene.add(city);

function makeCar(color, isPlayer = false) {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color, metalness: 0.62, roughness: 0.25, emissive: color, emissiveIntensity: isPlayer ? 0.18 : 0.08 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x080d18, metalness: 0.35, roughness: 0.3 });
  const glassMat = new THREE.MeshStandardMaterial({ color: isPlayer ? 0x7beeff : 0xffb0df, metalness: 0.35, roughness: 0.15, transparent: true, opacity: 0.82 });
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.48, 2.65), bodyMat);
  chassis.position.y = 0.55;
  chassis.castShadow = true;
  group.add(chassis);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 0.78), bodyMat);
  hood.position.set(0, 0.82, -0.76);
  group.add(hood);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.55, 1.18), glassMat);
  cabin.position.set(0, 1.02, 0.25);
  group.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.1, 0.92), darkMat);
  roof.position.set(0, 1.31, 0.28);
  group.add(roof);
  for (const x of [-0.76, 0.76]) {
    for (const z of [-0.82, 0.82]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 12), darkMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.37, z);
      group.add(wheel);
    }
  }
  const lightMat = new THREE.MeshBasicMaterial({ color: isPlayer ? 0x31f4ff : 0xff385e });
  for (const x of [-0.48, 0.48]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.12, 0.06), lightMat);
    lamp.position.set(x, 0.62, isPlayer ? -1.34 : 1.34);
    group.add(lamp);
  }
  const glow = new THREE.PointLight(isPlayer ? 0x20dfff : 0xff267e, isPlayer ? 1.3 : 0.7, 5);
  glow.position.set(0, 0.6, isPlayer ? -1.6 : 1.6);
  group.add(glow);
  return group;
}

const player = makeCar(0x13a9c7, true);
player.position.set(0, 0, 5);
scene.add(player);

const traffic = [];
const laneX = [-4, 0, 4];
const trafficColors = [0xff267e, 0xffb52e, 0x8855ff, 0x35e69b, 0xe7f1ff];
function spawnTraffic(z = -85) {
  const car = makeCar(trafficColors[Math.floor(Math.random() * trafficColors.length)]);
  const lane = Math.floor(Math.random() * laneX.length);
  car.position.set(laneX[lane], 0, z);
  car.userData.passed = false;
  scene.add(car);
  traffic.push(car);
}
for (let i = 0; i < 5; i++) spawnTraffic(-24 - i * 18);

let running = false;
let gameOver = false;
let paused = false;
let score = 0;
let speed = 30;
let playerLane = 1;
let targetX = 0;
let lastTime = 0;
let spawnTimer = 0;
let best = Number(localStorage.getItem('neonRacerBest') || 0);
bestEl.textContent = String(best).padStart(6, '0');

function updateHud() {
  scoreEl.textContent = String(Math.floor(score)).padStart(6, '0');
  speedEl.textContent = String(Math.round(speed * 3.2)).padStart(3, '0');
}
function showOverlay(title, copy, buttonText) {
  overlayTitle.innerHTML = title;
  overlayCopy.innerHTML = copy;
  startBtn.innerHTML = buttonText + ' <span>↗</span>';
  overlay.classList.remove('hidden');
}
function startGame() {
  score = 0;
  speed = 30;
  playerLane = 1;
  targetX = 0;
  player.position.set(0, 0, 5);
  for (let i = traffic.length - 1; i >= 0; i--) {
    scene.remove(traffic[i]);
    traffic.splice(i, 1);
  }
  for (let i = 0; i < 5; i++) spawnTraffic(-25 - i * 18);
  spawnTimer = 0;
  running = true;
  gameOver = false;
  paused = false;
  overlay.classList.add('hidden');
  updateHud();
}
function endGame() {
  running = false;
  gameOver = true;
  const finalScore = Math.floor(score);
  if (finalScore > best) {
    best = finalScore;
    localStorage.setItem('neonRacerBest', String(best));
    bestEl.textContent = String(best).padStart(6, '0');
  }
  showOverlay('CRASHED<span>!</span>', `FINAL SCORE: <b style="color:#28f4ff">${String(finalScore).padStart(6, '0')}</b><br>Watch the traffic and try again.`, 'RACE AGAIN');
}
function steer(direction) {
  if (!running || paused) return;
  playerLane = THREE.MathUtils.clamp(playerLane + direction, 0, 2);
  targetX = laneX[playerLane];
}
function togglePause() {
  if (!running) return;
  paused = !paused;
  if (paused) showOverlay('RACE<br><span>PAUSED</span>', 'Take a breath. The road will wait.', 'RESUME');
  else overlay.classList.add('hidden');
}

window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') steer(-1);
  if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') steer(1);
  if (e.key.toLowerCase() === 'p') togglePause();
  if (e.key === 'Enter') {
    if (!running && !paused) startGame();
    else if (paused) togglePause();
  }
});
startBtn.addEventListener('click', () => {
  if (paused) togglePause();
  else startGame();
});

function resize() {
  const w = mount.clientWidth;
  const h = mount.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
window.addEventListener('resize', resize);
resize();

function animate(time) {
  requestAnimationFrame(animate);
  const dt = Math.min((time - (lastTime || time)) / 1000, 0.04);
  lastTime = time;

  if (running && !paused) {
    score += dt * speed * 2.2;
    speed = Math.min(68, speed + dt * 0.75);
    player.position.x += (targetX - player.position.x) * Math.min(1, dt * 9);
    player.rotation.z = (targetX - player.position.x) * -0.035;
    for (const line of laneLines) {
      line.position.z += speed * dt;
      if (line.position.z > 12) line.position.z -= 144;
    }
    spawnTimer += dt;
    if (spawnTimer > Math.max(0.62, 1.45 - speed * 0.012)) {
      spawnTraffic(-90);
      spawnTimer = 0;
    }
    for (let i = traffic.length - 1; i >= 0; i--) {
      const car = traffic[i];
      car.position.z += speed * dt;
      if (!car.userData.passed && car.position.z > player.position.z + 2) {
        car.userData.passed = true;
        score += 30;
      }
      if (Math.abs(car.position.z - player.position.z) < 1.75 &&
          Math.abs(car.position.x - player.position.x) < 1.35) {
        endGame();
        break;
      }
      if (car.position.z > 18) {
        scene.remove(car);
        traffic.splice(i, 1);
      }
    }
    updateHud();
  }
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
