import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { initNPCSystem } from './npcs.js';

const loaderEl = document.getElementById('loader');
if (loaderEl) {
  setTimeout(() => loaderEl.classList.add('fade-out'), 300);
}

// --- Scene Setup ---
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf3f4f6);
scene.fog = new THREE.FogExp2(0xf3f4f6, 0.012);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  120
);
const defaultCamPos = new THREE.Vector3(0, 2.6, 22);
const defaultTarget = new THREE.Vector3(12, 2.0, 20);
camera.position.copy(defaultCamPos);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
container.appendChild(renderer.domElement);

// Realistic IBL Environment for reflections on glass, metal & marble
const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;

// --- Procedural Realistic Textures ---
function createWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#75462b';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(40,20,10,0.14)' : 'rgba(160,105,70,0.1)';
    ctx.fillRect(i * 3.2, 0, 1.5, 512);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTerrazzoTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d8d5cf';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 2.5 + 0.5;
    ctx.fillStyle = ['#b8b3aa', '#c9c4bc', '#eceae4', '#8e8a82'][i % 4];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// --- Minecraft-Style Character & Setup ---
const CHARACTER_STYLES = {
  male: [
    { name: 'Explorer', skin: 0xf1c27d, hair: 0x4a3219, shirt: 0x2563eb, pants: 0x1e3a8a },
    { name: 'Curator', skin: 0xe0ac69, hair: 0x1f2937, shirt: 0x334155, pants: 0x0f172a },
    { name: 'Cyber', skin: 0xffdbac, hair: 0x94a3b8, shirt: 0x06b6d4, pants: 0x18181b },
  ],
  female: [
    { name: 'Historian', skin: 0xf1c27d, hair: 0x7c2d12, shirt: 0x059669, pants: 0xf3f4f6 },
    { name: 'Guest', skin: 0xe0ac69, hair: 0x111827, shirt: 0xf43f5e, pants: 0x1e3a8a },
    { name: 'Futurist', skin: 0xffdbac, hair: 0xfacc15, shirt: 0x8b5cf6, pants: 0xe2e8f0 },
  ],
};

function createCharacter(style = CHARACTER_STYLES.male[0], playerName = 'Explorer', gender = 'male') {
  const charGroup = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: style.skin, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: style.hair, roughness: 0.7 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: style.shirt, roughness: 0.55 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: style.pants, roughness: 0.65 });

  const isFemale = gender === 'female';

  // Smooth Humanoid Torso (capsule/rounded)
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(isFemale ? 0.2 : 0.24, 0.45, 8, 16),
    shirtMat
  );
  torso.position.y = 1.2;
  torso.castShadow = true;
  charGroup.add(torso);

  // Smooth Rounded Head + Hair
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 24), skinMat);
  head.position.y = 1.82;
  head.castShadow = true;
  charGroup.add(head);

  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  hairTop.position.y = 1.84;
  charGroup.add(hairTop);

  if (isFemale) {
    const backHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.35, 6, 12), hairMat);
    backHair.position.set(0, 1.62, -0.14);
    charGroup.add(backHair);
  }

  // Smooth Cylindrical Legs
  const legGeo = new THREE.CapsuleGeometry(0.09, 0.56, 6, 12);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.12, 0.42, 0);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.12, 0.42, 0);
  rightLeg.castShadow = true;
  charGroup.add(leftLeg, rightLeg);

  // Smooth Cylindrical Arms
  const armGeo = new THREE.CapsuleGeometry(0.075, 0.48, 6, 12);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.set(-0.31, 1.18, 0);
  leftArm.castShadow = true;
  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.set(0.31, 1.18, 0);
  rightArm.castShadow = true;
  charGroup.add(leftArm, rightArm);

  // Floating Name Tag
  const tagCanvas = document.createElement('canvas');
  tagCanvas.width = 256;
  tagCanvas.height = 64;
  const tCtx = tagCanvas.getContext('2d');
  tCtx.fillStyle = 'rgba(15, 17, 24, 0.75)';
  tCtx.fillRect(16, 12, 224, 40);
  tCtx.font = 'bold 24px Inter, sans-serif';
  tCtx.fillStyle = '#ffffff';
  tCtx.textAlign = 'center';
  tCtx.textBaseline = 'middle';
  tCtx.fillText(playerName || 'Visitor', 128, 33);
  const tagTex = new THREE.CanvasTexture(tagCanvas);
  const tagSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex }));
  tagSprite.position.y = 2.38;
  tagSprite.scale.set(1.6, 0.4, 1);
  charGroup.add(tagSprite);

  charGroup.userData = { leftLeg, rightLeg, leftArm, rightArm, walkTime: 0 };
  return charGroup;
}

let player = createCharacter();
player.position.set(0, 0, 30);
scene.add(player);

// --- 32-NPC Museum Ecosystem (Staff, Visitors & Specialists) ---
const npcSystem = initNPCSystem(scene, createCharacter);

// Character Setup UI Logic
let selectedGender = 'male';
let selectedStyleIdx = 0;
const styleGrid = document.getElementById('style-grid');

function renderStyleOptions() {
  styleGrid.innerHTML = '';
  CHARACTER_STYLES[selectedGender].forEach((st, idx) => {
    const card = document.createElement('div');
    card.className = 'style-card' + (idx === selectedStyleIdx ? ' active' : '');
    const hex = '#' + st.shirt.toString(16).padStart(6, '0');
    card.innerHTML = `<div class="style-swatch" style="background:${hex}"></div><div class="style-name">${st.name}</div>`;
    card.addEventListener('click', () => {
      selectedStyleIdx = idx;
      renderStyleOptions();
    });
    styleGrid.appendChild(card);
  });
}
renderStyleOptions();

document.querySelectorAll('.gender-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.gender-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedGender = btn.dataset.gender;
    selectedStyleIdx = 0;
    renderStyleOptions();
  });
});

document.getElementById('btn-next-step').addEventListener('click', () => {
  renderStyleOptions();
  document.getElementById('setup-step-1').style.display = 'none';
  document.getElementById('setup-step-2').style.display = 'block';
});

document.getElementById('btn-back-step').addEventListener('click', () => {
  document.getElementById('setup-step-2').style.display = 'none';
  document.getElementById('setup-step-1').style.display = 'block';
});

document.getElementById('btn-change-char').addEventListener('click', () => {
  document.getElementById('setup-step-2').style.display = 'none';
  document.getElementById('setup-step-1').style.display = 'block';
  document.getElementById('setup-overlay').classList.remove('hidden');
});

const myPlayerId = 'p_' + Math.random().toString(36).slice(2, 9);
let myPlayerName = 'Explorer';
const remotePlayers = {};

document.getElementById('btn-google-login').addEventListener('click', () => {
  const gName = prompt('Google Account Name:', 'Arjun Kumar');
  const gEmail = prompt('Google Email:', 'arjun@gmail.com');
  if (gName) document.getElementById('player-name').value = gName.trim();
  if (gEmail) document.getElementById('player-email').value = gEmail.trim();
});

document.getElementById('btn-enter-museum').addEventListener('click', () => {
  const nameVal = document.getElementById('player-name').value.trim() || 'Visitor';
  const emailVal = document.getElementById('player-email').value.trim();
  myPlayerName = nameVal;
  const style = CHARACTER_STYLES[selectedGender][selectedStyleIdx];
  const oldPos = player.position.clone();
  scene.remove(player);
  player = createCharacter(style, nameVal, selectedGender);
  player.position.copy(oldPos);
  scene.add(player);
  document.getElementById('setup-overlay').classList.add('hidden');
  const brandTag = document.querySelector('.brand-tag');
  if (brandTag) {
    brandTag.textContent = `VISITOR: ${nameVal.toUpperCase()} (${selectedGender.toUpperCase()})`;
  }

  // Save login to backend SQLite DB
  fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: nameVal, email: emailVal, gender: selectedGender, styleIdx: selectedStyleIdx }),
  }).catch(() => {});
});

// Live Chat & Real-Time Multiplayer Sync
const chatMsgsEl = document.getElementById('chat-messages');
document.getElementById('chat-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = document.getElementById('chat-input');
  const msg = inp.value.trim();
  if (!msg) return;
  inp.value = '';
  fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sender: myPlayerName, message: msg }),
  }).catch(() => {});
});

setInterval(() => {
  fetch('/api/pos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: myPlayerId, name: myPlayerName, gender: selectedGender,
      styleIdx: selectedStyleIdx, x: player.position.x, z: player.position.z, yaw,
    }),
  }).catch(() => {});

  fetch('/api/players')
    .then((r) => r.json())
    .then((list) => {
      list.forEach((rp) => {
        if (rp.id === myPlayerId) return;
        if (!remotePlayers[rp.id]) {
          const st = (CHARACTER_STYLES[rp.gender] || CHARACTER_STYLES.male)[rp.styleIdx || 0];
          const mesh = createCharacter(st, rp.name, rp.gender);
          scene.add(mesh);
          remotePlayers[rp.id] = mesh;
        }
        remotePlayers[rp.id].position.set(rp.x, 0, rp.z);
        remotePlayers[rp.id].rotation.y = rp.yaw || 0;
      });
    }).catch(() => {});

  fetch('/api/chat')
    .then((r) => r.json())
    .then((msgs) => {
      chatMsgsEl.innerHTML = msgs.map((m) => `<div class="chat-msg"><strong>${m.sender}:</strong> ${m.message}</div>`).join('');
      chatMsgsEl.scrollTop = chatMsgsEl.scrollHeight;
    }).catch(() => {});
}, 1000);

// Simple Third-Person Follow Controls
let yaw = -Math.PI / 2.4;
let pitch = 0.18;
let isDragging = false;
let lastMouse = { x: 0, y: 0 };

function updateCameraLook() {
  const camDist = 4.6;
  const camHeight = 2.5 + pitch * 2.2;
  const targetCamPos = new THREE.Vector3(
    player.position.x - Math.sin(yaw) * camDist,
    camHeight,
    player.position.z - Math.cos(yaw) * camDist
  );
  camera.position.lerp(targetCamPos, 0.18);
  camera.lookAt(player.position.x, 1.6, player.position.z);
  player.rotation.y = yaw;
}
updateCameraLook();

renderer.domElement.addEventListener('pointerdown', (e) => {
  isDragging = true;
  lastMouse = { x: e.clientX, y: e.clientY };
});
window.addEventListener('pointerup', () => { isDragging = false; });
window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  glideActive = false;
  const dx = e.clientX - lastMouse.x;
  const dy = e.clientY - lastMouse.y;
  lastMouse = { x: e.clientX, y: e.clientY };
  yaw -= dx * 0.005;
  pitch = THREE.MathUtils.clamp(pitch + dy * 0.003, -0.1, 0.65);
});

// --- Lighting ---
const ambientLight = new THREE.AmbientLight(0xeef2ff, 1.1);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xfff6e8, 0x262b38, 0.9);
scene.add(hemiLight);

// Main architectural directional light for crisp pillar & pedestal shadows
const dirLight = new THREE.DirectionalLight(0xfff8ee, 1.4);
dirLight.position.set(12, 16, 10);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 60;
dirLight.shadow.camera.left = -30;
dirLight.shadow.camera.right = 30;
dirLight.shadow.camera.top = 22;
dirLight.shadow.camera.bottom = -22;
dirLight.shadow.bias = -0.0005;
scene.add(dirLight);

// Overhead gallery lights along the oval
[
  [0, 8.5, 0],
  [-16, 8.5, 0],
  [16, 8.5, 0],
  [0, 8.5, -10],
  [0, 8.5, 10],
].forEach(([x, y, z]) => {
  const pl = new THREE.PointLight(0xfff2dc, 45, 38, 1.4);
  pl.position.set(x, y, z);
  scene.add(pl);
});

const exhibits = [];
const interactables = [];

// --- Museum Architecture (Grand Wide Ring / Donut Oval Corridor) ---
const OVAL_RX = 64;
const OVAL_RZ = 44;
const INNER_RX = 24;
const INNER_RZ = 16;

function buildGallery() {
  const gallery = new THREE.Group();

  // Ring-shaped Floor (with hollow center)
  const floorShape = new THREE.Shape();
  floorShape.absellipse(0, 0, OVAL_RX, OVAL_RZ, 0, Math.PI * 2, false, 0);
  const floorHole = new THREE.Path();
  floorHole.absellipse(0, 0, INNER_RX, INNER_RZ, 0, Math.PI * 2, true, 0);
  floorShape.holes.push(floorHole);
  const floorGeo = new THREE.ShapeGeometry(floorShape, 96);
  floorGeo.rotateX(-Math.PI / 2);
  // Polished light terrazzo/concrete floor
  const floorMat = new THREE.MeshStandardMaterial({
    map: createTerrazzoTexture(),
    roughness: 0.16,
    metalness: 0.08,
    envMapIntensity: 0.9,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.receiveShadow = true;
  gallery.add(floor);

  // Outer Oval Wall (alternating warm wood panels & gallery white)
  const whiteWallMat = new THREE.MeshStandardMaterial({
    color: 0xf0efec,
    roughness: 0.75,
  });
  const woodWallMat = new THREE.MeshStandardMaterial({
    map: createWoodTexture(),
    roughness: 0.55,
    metalness: 0.05,
  });
  const wallSegments = 72;
  const wallHeight = 10;
  for (let i = 0; i < wallSegments; i++) {
    const a1 = (i / wallSegments) * Math.PI * 2;
    const a2 = ((i + 1) / wallSegments) * Math.PI * 2;
    const x1 = Math.cos(a1) * OVAL_RX;
    const z1 = Math.sin(a1) * OVAL_RZ;
    const x2 = Math.cos(a2) * OVAL_RX;
    const z2 = Math.sin(a2) * OVAL_RZ;

    const segLen = Math.hypot(x2 - x1, z2 - z1) + 0.15;
    const isWood = Math.floor(i / 6) % 2 === 0;
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(segLen, wallHeight, 0.5),
      isWood ? woodWallMat : whiteWallMat
    );
    seg.position.set((x1 + x2) / 2, wallHeight / 2, (z1 + z2) / 2);
    seg.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    seg.receiveShadow = true;
    gallery.add(seg);
  }

  // Inner Oval Wall (creates the hollow center of the ring)
  for (let i = 0; i < wallSegments; i++) {
    const a1 = (i / wallSegments) * Math.PI * 2;
    const a2 = ((i + 1) / wallSegments) * Math.PI * 2;
    const x1 = Math.cos(a1) * INNER_RX;
    const z1 = Math.sin(a1) * INNER_RZ;
    const x2 = Math.cos(a2) * INNER_RX;
    const z2 = Math.sin(a2) * INNER_RZ;

    const segLen = Math.hypot(x2 - x1, z2 - z1) + 0.15;
    const isWood = Math.floor(i / 6) % 2 === 1;
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(segLen, wallHeight, 0.5),
      isWood ? woodWallMat : whiteWallMat
    );
    seg.position.set((x1 + x2) / 2, wallHeight / 2, (z1 + z2) / 2);
    seg.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    seg.receiveShadow = true;
    gallery.add(seg);
  }

  // Sleek Brushed-Metal Square Pillars arranged in an inner oval loop
  const colGeo = new THREE.BoxGeometry(1.05, 9.9, 1.05);
  const colMat = new THREE.MeshStandardMaterial({
    color: 0x5c616b,
    roughness: 0.3,
    metalness: 0.55,
  });
  const colCount = 14;
  for (let i = 0; i < colCount; i++) {
    const angle = (i / colCount) * Math.PI * 2;
    const x = Math.cos(angle) * (OVAL_RX - 4.5);
    const z = Math.sin(angle) * (OVAL_RZ - 3.2);
    const col = new THREE.Mesh(colGeo, colMat);
    col.position.set(x, 4.75, z);
    col.castShadow = true;
    col.receiveShadow = true;
    gallery.add(col);
  }

  // Ring-shaped Roof (matches the ring floor)
  const roofShape = new THREE.Shape();
  roofShape.absellipse(0, 0, OVAL_RX + 0.5, OVAL_RZ + 0.5, 0, Math.PI * 2, false, 0);
  const roofHole = new THREE.Path();
  roofHole.absellipse(0, 0, INNER_RX - 0.5, INNER_RZ - 0.5, 0, Math.PI * 2, true, 0);
  roofShape.holes.push(roofHole);
  const roofGeo = new THREE.ShapeGeometry(roofShape, 96);
  roofGeo.rotateX(Math.PI / 2);
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.75,
    side: THREE.DoubleSide,
  });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = wallHeight;
  gallery.add(roof);

  // Black Track-Lighting Grid on Ceiling + Glowing Track Spotlights
  const trackMat = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.5, metalness: 0.6 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff7e6 });
  const bulbGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.18, 10);
  for (let x = -22; x <= 22; x += 6) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, OVAL_RZ * 2 - 2), trackMat);
    rail.position.set(x, wallHeight - 0.1, 0);
    gallery.add(rail);
    for (let z = -12; z <= 12; z += 6) {
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(x, wallHeight - 0.25, z);
      gallery.add(bulb);
    }
  }
  for (let z = -12; z <= 12; z += 6) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(OVAL_RX * 2 - 4, 0.16, 0.16), trackMat);
    rail.position.set(0, wallHeight - 0.1, z);
    gallery.add(rail);
  }

  // Modern Museum Bench in Center
  const benchGroup = new THREE.Group();
  const benchTop = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.18, 1.3),
    new THREE.MeshStandardMaterial({ color: 0x6b707a, roughness: 0.5 })
  );
  benchTop.position.y = 0.55;
  benchTop.castShadow = true;
  benchGroup.add(benchTop);
  [-1.5, 1.5].forEach((bx) => {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.46, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x2b2e36, roughness: 0.4 })
    );
    leg.position.set(bx, 0.23, 0);
    benchGroup.add(leg);
  });
  gallery.add(benchGroup);

  // 18 Empty Square Painting Frames along the Outer Oval Wall
  const artCount = 18;
  for (let i = 0; i < artCount; i++) {
    const angle = (i / artCount) * Math.PI * 2;
    const wx = Math.cos(angle) * (OVAL_RX - 0.95);
    const wz = Math.sin(angle) * (OVAL_RZ - 0.95);

    const artGroup = new THREE.Group();
    artGroup.position.set(wx, 4.2, wz);
    artGroup.lookAt(0, 4.2, 0);

    // Outer Square Frame
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 2.5, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xb8962e, metalness: 0.7, roughness: 0.3 })
    );
    artGroup.add(frame);

    // Curated Procedural Art Canvas (clickable for details & artist name)
    const artC = document.createElement('canvas');
    artC.width = 256;
    artC.height = 256;
    const aCtx = artC.getContext('2d');
    const palettes = [
      ['#1e293b', '#d4af37', '#f8fafc'],
      ['#0f172a', '#38bdf8', '#818cf8'],
      ['#27272a', '#f43f5e', '#fbbf24'],
      ['#064e3b', '#34d399', '#fef3c7'],
      ['#312e81', '#c084fc', '#f472b6'],
    ];
    const pal = palettes[i % palettes.length];
    aCtx.fillStyle = pal[0];
    aCtx.fillRect(0, 0, 256, 256);
    aCtx.fillStyle = pal[1];
    aCtx.beginPath();
    aCtx.arc(128 + ((i * 23) % 40) - 20, 128, 65, 0, Math.PI * 2);
    aCtx.fill();
    aCtx.fillStyle = pal[2];
    aCtx.fillRect(40 + ((i * 17) % 60), 50, 90, 22);
    const artTex = new THREE.CanvasTexture(artC);
    artTex.colorSpace = THREE.SRGBColorSpace;

    const canvas = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 2.15),
      new THREE.MeshStandardMaterial({
        map: artTex,
        roughness: 0.75,
      })
    );
    canvas.position.z = 0.07;
    canvas.userData.paintingIndex = i;
    interactables.push(canvas);
    artGroup.add(canvas);

    gallery.add(artGroup);
  }

  scene.add(gallery);
}
buildGallery();

// --- Exhibit Data & Creation ---

const exhibitConfigs = [
  {
    id: 'golden-knot',
    name: 'The Golden Knot',
    category: 'ANCIENT SCULPTURE',
    meta: 'c. 300 BCE • Cast Electrum & Gold',
    desc: 'An unbroken topological torus knot symbolizing eternity and cosmic continuity. Notice how the continuous surface catches the gallery spotlight from every angle.',
    position: new THREE.Vector3(32, 0, 0),
    color: 0xd4af37,
  },
  {
    id: 'celestial-orrery',
    name: 'Celestial Orrery',
    category: 'ASTRONOMY',
    meta: '18th Century • Brass & Sapphire Glass',
    desc: 'A mechanical model of planetary motion. Three concentric orbits demonstrate harmonic resonance around a luminous central star.',
    position: new THREE.Vector3(9.9, 0, 20.9),
    color: 0x60a5fa,
  },
  {
    id: 'aether-crystal',
    name: 'Aether Crystal',
    category: 'MINERALOGY',
    meta: 'Deep Mantle • Synthetic Bismuth-Quartz',
    desc: 'A faceted icosahedral lattice grown under extreme pressure. Its iridescent planes refract ambient light into shifting spectral highlights.',
    position: new THREE.Vector3(-25.9, 0, 12.9),
    color: 0xa78bfa,
  },
  {
    id: 'helix-of-life',
    name: 'Helix of Life',
    category: 'BIOMOLECULAR ART',
    meta: 'Contemporary • Anodized Titanium',
    desc: 'A sculptural tribute to the double-helix blueprint of life, rendered in floating luminous nodes and precision-machined rungs.',
    position: new THREE.Vector3(-25.9, 0, -12.9),
    color: 0x34d399,
  },
  {
    id: 'harmonic-wave',
    name: 'Harmonic Wave',
    category: 'KINETIC PHYSICS',
    meta: '2025 • Brushed Steel & Light',
    desc: 'Twelve coupled oscillators moving in phase-shifted sine waves, illustrating how simple individual motions create complex emergent beauty.',
    position: new THREE.Vector3(9.9, 0, -20.9),
    color: 0xf472b6,
  },
];

function createPedestal(pos, accentColor) {
  const group = new THREE.Group();
  group.position.copy(pos);

  // Sleek Matte Black Pedestal
  const pedGeo = new THREE.BoxGeometry(1.7, 1.3, 1.7);
  const pedMat = new THREE.MeshStandardMaterial({
    color: 0x14161a,
    roughness: 0.35,
    metalness: 0.25,
  });
  const ped = new THREE.Mesh(pedGeo, pedMat);
  ped.position.y = 0.65;
  ped.castShadow = true;
  ped.receiveShadow = true;
  group.add(ped);

  // Glowing White LED Base Plate
  const ledBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 0.05, 1.56),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  ledBase.position.y = 1.32;
  group.add(ledBase);

  // Glass Display Case (Vitrine)
  const glassGeo = new THREE.BoxGeometry(1.62, 1.85, 1.62);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.16,
    roughness: 0.05,
    metalness: 0.1,
    reflectivity: 0.95,
  });
  const glassCase = new THREE.Mesh(glassGeo, glassMat);
  glassCase.position.y = 2.25;
  group.add(glassCase);

  // Black Top Cap + Glowing LED Strip
  const topCap = new THREE.Mesh(
    new THREE.BoxGeometry(1.68, 0.08, 1.68),
    new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.3, metalness: 0.5 })
  );
  topCap.position.y = 3.21;
  group.add(topCap);

  const topLed = new THREE.Mesh(
    new THREE.BoxGeometry(1.54, 0.02, 1.54),
    new THREE.MeshBasicMaterial({ color: 0xe6f7ff })
  );
  topLed.position.y = 3.16;
  group.add(topLed);

  // Subtle dark metal frame edges on the glass vitrine
  const edges = new THREE.EdgesGeometry(glassGeo);
  const frameLines = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color: 0x2a2d34, transparent: true, opacity: 0.65 })
  );
  frameLines.position.y = 2.25;
  group.add(frameLines);

  // Accent trim ring
  const trimGeo = new THREE.BoxGeometry(1.74, 0.06, 1.74);
  const trimMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.35,
    roughness: 0.2,
    metalness: 0.8,
  });
  const trim = new THREE.Mesh(trimGeo, trimMat);
  trim.position.y = 1.28;
  group.add(trim);

  // Dedicated Spotlight (no extra shadow pass for smooth 60fps)
  const spot = new THREE.SpotLight(0xfff6e5, 35, 16, Math.PI / 5, 0.45, 1.2);
  spot.position.set(pos.x, 7.5, pos.z + 1.5);
  spot.target = ped;
  scene.add(spot);

  return group;
}

function buildExhibits() {
  exhibitConfigs.forEach((cfg, idx) => {
    const group = createPedestal(cfg.position, cfg.color);
    let artMesh;

    if (cfg.id === 'golden-knot') {
      artMesh = new THREE.Group();
      artMesh.position.y = 2.15;
      const cushion = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.48, 0.22, 32),
        new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.9 })
      );
      cushion.position.y = -0.68;
      artMesh.add(cushion);
      const knot = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.52, 0.13, 220, 36),
        new THREE.MeshStandardMaterial({ color: 0xf5cf5b, metalness: 0.95, roughness: 0.12 })
      );
      artMesh.add(knot);
    } else if (cfg.id === 'celestial-orrery') {
      artMesh = new THREE.Group();
      artMesh.position.y = 2.25;
      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 32, 32),
        new THREE.MeshStandardMaterial({
          color: 0xffd166,
          emissive: 0xff9f1c,
          emissiveIntensity: 0.9,
        })
      );
      artMesh.add(sun);

      [0.48, 0.72, 0.96].forEach((r, i) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(r, 0.014, 16, 72),
          new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.2 })
        );
        ring.rotation.x = Math.PI / 2 + i * 0.22;
        ring.rotation.y = i * 0.4;
        const planet = new THREE.Mesh(
          new THREE.SphereGeometry(0.08 + i * 0.02, 24, 24),
          new THREE.MeshStandardMaterial({
            color: [0x38bdf8, 0xf43f5e, 0xa78bfa][i],
            roughness: 0.3,
            metalness: 0.3,
          })
        );
        planet.position.set(r, 0, 0);
        ring.add(planet);
        artMesh.add(ring);
      });
    } else if (cfg.id === 'aether-crystal') {
      artMesh = new THREE.Group();
      artMesh.position.y = 2.1;
      const cushion = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.48, 0.24, 32),
        new THREE.MeshStandardMaterial({ color: 0x0f1014, roughness: 0.92 })
      );
      cushion.position.y = -0.62;
      artMesh.add(cushion);

      const crystalMat = new THREE.MeshStandardMaterial({
        color: 0xe0e7ff,
        emissive: 0x6366f1,
        emissiveIntensity: 0.2,
        metalness: 0.3,
        roughness: 0.05,
        transparent: true,
        opacity: 0.88,
      });
      const mainShard = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.28, 0.95, 6), crystalMat);
      mainShard.position.y = -0.05;
      artMesh.add(mainShard);

      [0, 1, 2, 3].forEach((i) => {
        const a = (i / 4) * Math.PI * 2;
        const shard = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.14, 0.55, 6), crystalMat);
        shard.position.set(Math.cos(a) * 0.22, -0.22, Math.sin(a) * 0.22);
        shard.rotation.z = Math.cos(a) * 0.35;
        shard.rotation.x = Math.sin(a) * 0.35;
        artMesh.add(shard);
      });
    } else if (cfg.id === 'helix-of-life') {
      artMesh = new THREE.Group();
      artMesh.position.y = 2.25;
      const nodeGeo = new THREE.SphereGeometry(0.075, 16, 16);
      const matA = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 0.4 });
      const matB = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4 });
      for (let i = -6; i <= 6; i++) {
        const angle = i * 0.5;
        const y = i * 0.13;
        const n1 = new THREE.Mesh(nodeGeo, matA);
        n1.position.set(Math.cos(angle) * 0.42, y, Math.sin(angle) * 0.42);
        const n2 = new THREE.Mesh(nodeGeo, matB);
        n2.position.set(Math.cos(angle + Math.PI) * 0.42, y, Math.sin(angle + Math.PI) * 0.42);
        artMesh.add(n1, n2);
      }
    } else if (cfg.id === 'harmonic-wave') {
      artMesh = new THREE.Group();
      artMesh.position.y = 2.25;
      const barGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.9, 16);
      const barMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, metalness: 0.75, roughness: 0.2 });
      for (let i = 0; i < 9; i++) {
        const bar = new THREE.Mesh(barGeo, barMat);
        bar.position.x = (i - 4) * 0.16;
        bar.userData.phase = i * 0.55;
        artMesh.add(bar);
      }
    }

    artMesh.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.userData.exhibitIndex = idx;
        interactables.push(child);
      }
    });

    group.add(artMesh);
    scene.add(group);
    exhibits.push({ ...cfg, group, artMesh });
  });
}
buildExhibits();

// --- UI & Navigation ---
const navEl = document.getElementById('exhibit-nav');
const plaquePanel = document.getElementById('plaque-panel');
const plaqueCategory = document.getElementById('plaque-category');
const plaqueTitle = document.getElementById('plaque-title');
const plaqueMeta = document.getElementById('plaque-meta');
const plaqueDesc = document.getElementById('plaque-desc');
const btnTour = document.getElementById('btn-tour');
const btnReset = document.getElementById('btn-reset');

let activeIndex = -1;
let isTouring = false;
let tourTimer = null;

// Camera glide state
let glideActive = false;
const glideCamTarget = new THREE.Vector3();
const glideLookTarget = new THREE.Vector3();

exhibits.forEach((ex, idx) => {
  const pill = document.createElement('button');
  pill.className = 'nav-pill';
  pill.textContent = ex.name;
  pill.addEventListener('click', () => {
    stopTour();
    focusExhibit(idx);
  });
  navEl.appendChild(pill);
});

function focusExhibit(idx) {
  activeIndex = idx;
  const ex = exhibits[idx];

  // Update nav pills
  document.querySelectorAll('.nav-pill').forEach((p, i) => {
    p.classList.toggle('active', i === idx);
  });

  // Update plaque
  plaqueCategory.textContent = ex.category;
  plaqueTitle.textContent = ex.name;
  plaqueMeta.textContent = ex.meta;
  plaqueDesc.textContent = ex.desc;
  plaquePanel.classList.remove('hidden');

  // Smooth camera glide
  const offset = new THREE.Vector3(0, 2.3, 4.2);
  glideCamTarget.copy(ex.position).add(offset);
  glideLookTarget.set(ex.position.x, 2.0, ex.position.z);
  glideActive = true;
}

function resetView() {
  stopTour();
  activeIndex = -1;
  document.querySelectorAll('.nav-pill').forEach((p) => p.classList.remove('active'));
  plaquePanel.classList.add('hidden');
  glideCamTarget.copy(defaultCamPos);
  glideLookTarget.copy(defaultTarget);
  glideActive = true;
}

function startTour() {
  isTouring = true;
  btnTour.classList.add('active');
  let step = activeIndex >= 0 ? activeIndex : 0;
  focusExhibit(step);
  tourTimer = setInterval(() => {
    step = (step + 1) % exhibits.length;
    focusExhibit(step);
  }, 5500);
}

function stopTour() {
  isTouring = false;
  btnTour.classList.remove('active');
  if (tourTimer) {
    clearInterval(tourTimer);
    tourTimer = null;
  }
}

btnTour.addEventListener('click', () => {
  if (isTouring) stopTour();
  else startTour();
});
btnReset.addEventListener('click', resetView);
document.getElementById('plaque-close').addEventListener('click', () => {
  plaquePanel.classList.add('hidden');
});

// --- Raycasting for Click-to-Inspect ---
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
  glideActive = false; // User took manual control
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 6) return; // Was a drag, not a click

  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(interactables, false);
  if (hits.length > 0) {
    const data = hits[0].object.userData;
    if (typeof data.exhibitIndex === 'number') {
      stopTour();
      focusExhibit(data.exhibitIndex);
    } else if (typeof data.paintingIndex === 'number') {
      stopTour();
      const pIdx = data.paintingIndex + 1;
      plaqueCategory.textContent = 'GALLERY FRAME #' + pIdx;
      plaqueTitle.textContent = 'Untitled Canvas ' + pIdx;
      plaqueMeta.textContent = 'Artist: Curated Collection • 2026';
      plaqueDesc.textContent = 'Reserved square exhibition frame in the main oval ring gallery. Ready for featured artwork.';
      plaquePanel.classList.remove('hidden');
    }
  }
});

// --- WASD / Arrow Key Movement ---
const keys = {};
window.addEventListener('keydown', (e) => { keys[e.code] = true; });
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

// Tablet Virtual Joystick Controls
const joyBase = document.getElementById('joystick-base');
const joyKnob = document.getElementById('joystick-knob');
let joyActive = false;

if (joyBase && joyKnob) {
  const updateJoy = (e) => {
    const rect = joyBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const maxR = 34;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    keys['ArrowUp'] = dy < -10;
    keys['ArrowDown'] = dy > 10;
    keys['ArrowLeft'] = dx < -10;
    keys['ArrowRight'] = dx > 10;
  };

  joyBase.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    joyActive = true;
    joyBase.setPointerCapture(e.pointerId);
    updateJoy(e);
  });
  joyBase.addEventListener('pointermove', (e) => {
    if (!joyActive) return;
    e.stopPropagation();
    updateJoy(e);
  });
  const resetJoy = () => {
    joyActive = false;
    joyKnob.style.transform = 'translate(0px, 0px)';
    keys['ArrowUp'] = keys['ArrowDown'] = keys['ArrowLeft'] = keys['ArrowRight'] = false;
  };
  joyBase.addEventListener('pointerup', resetJoy);
  joyBase.addEventListener('pointercancel', resetJoy);
}

function handleMovement(delta) {
  const speed = 8.5 * delta;
  const turnSpeed = 2.0 * delta;

  // Easy keyboard turning with A/D or Left/Right
  if (keys['KeyA'] || keys['ArrowLeft']) yaw += turnSpeed;
  if (keys['KeyD'] || keys['ArrowRight']) yaw -= turnSpeed;

  const forward = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const move = new THREE.Vector3();
  if (keys['KeyW'] || keys['ArrowUp']) move.add(forward);
  if (keys['KeyS'] || keys['ArrowDown']) move.sub(forward);

  const { leftLeg, rightLeg, leftArm, rightArm } = player.userData;

  if (move.lengthSq() > 0) {
    glideActive = false;
    move.normalize().multiplyScalar(speed);
    player.position.add(move);

    // Walking limb animation
    player.userData.walkTime += delta * 10;
    const swing = Math.sin(player.userData.walkTime) * 0.45;
    leftLeg.rotation.x = swing;
    rightLeg.rotation.x = -swing;
    leftArm.rotation.x = -swing * 0.7;
    rightArm.rotation.x = swing * 0.7;

    // Keep character inside the ring corridor (between inner wall and outer wall)
    const maxRx = OVAL_RX - 1.8;
    const maxRz = OVAL_RZ - 1.8;
    const outerNorm = (player.position.x / maxRx) ** 2 + (player.position.z / maxRz) ** 2;
    if (outerNorm > 1) {
      const scale = 1 / Math.sqrt(outerNorm);
      player.position.x *= scale;
      player.position.z *= scale;
    }

    const minRx = INNER_RX + 1.8;
    const minRz = INNER_RZ + 1.8;
    const innerNorm = (player.position.x / minRx) ** 2 + (player.position.z / minRz) ** 2;
    if (innerNorm < 1 && innerNorm > 0) {
      const scale = 1 / Math.sqrt(innerNorm);
      player.position.x *= scale;
      player.position.z *= scale;
    }
  } else {
    // Reset limbs to idle
    leftLeg.rotation.x *= 0.85;
    rightLeg.rotation.x *= 0.85;
    leftArm.rotation.x *= 0.85;
    rightArm.rotation.x *= 0.85;
  }

  if (!glideActive) {
    updateCameraLook();
  }
}

// --- Animation Loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  // Animate exhibits
  exhibits.forEach((ex) => {
    if (ex.id === 'golden-knot' || ex.id === 'aether-crystal' || ex.id === 'helix-of-life') {
      ex.artMesh.rotation.y += delta * 0.45;
    } else if (ex.id === 'celestial-orrery') {
      ex.artMesh.children.forEach((child, i) => {
        if (i > 0) child.rotation.z += delta * (0.5 + i * 0.25);
      });
    } else if (ex.id === 'harmonic-wave') {
      ex.artMesh.children.forEach((bar) => {
        bar.position.y = Math.sin(elapsed * 2.6 + bar.userData.phase) * 0.28;
      });
    }
  });

  // Smooth camera glide
  if (glideActive) {
    camera.position.lerp(glideCamTarget, 0.06);
    camera.lookAt(glideLookTarget);
    if (camera.position.distanceTo(glideCamTarget) < 0.04) {
      glideActive = false;
    }
  }

  handleMovement(delta);

  npcSystem.update(delta, elapsed, player.position);

  renderer.render(scene, camera);
}

// --- GLTF/GLB 3D Model Loader Helper ---
const gltfLoader = new GLTFLoader();
window.loadMuseumModel = function (url, x = 0, y = 0, z = 0, scale = 1) {
  gltfLoader.load(
    url,
    (gltf) => {
      const model = gltf.scene;
      model.position.set(x, y, z);
      model.scale.setScalar(scale);
      model.traverse((c) => {
        if (c.isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
        }
      });
      scene.add(model);
    },
    undefined,
    (err) => console.warn('GLB load failed:', url, err)
  );
};

// --- Resize & Loader ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const loader = document.getElementById('loader');
if (loader) {
  setTimeout(() => loader.classList.add('fade-out'), 250);
}

animate();
