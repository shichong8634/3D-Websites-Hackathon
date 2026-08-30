import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/* ===========================================================
   Game photo reels — folder + explicit filenames, matching
   your existing /images/<Game>/ structure.
   =========================================================== */
const GAMES = [
    { title: "The Legend of Zelda", color: "#3E7C5A", folder: "images/Zelda/", files: ["Z1.jpg","Z2.jpg","Z3.jpg","Z4.jpg","Z5.jpg","Z6.jpg","Z7.jpg","Z8.jpg","Z9.jpg","Z10.jpg","Z11.jpg","Z12.jpg"] },
    { title: "Mario Kart World",     color: "#F0763C", folder: "images/Mario/", files: ["MKW1.jpg","MKW2.jpg","MKW3.jpg"] },
    { title: "Minecraft",            color: "#7A9B57", folder: "images/Minecraft/", files: ["MC1.jpg","MC2.jpg","MC3.jpg","MC5.jpg"] },
    { title: "Dead By Daylight",     color: "#8B1E2B", folder: "images/Dead By Daylight/", files: ["DBD1.jpg","DBD2.jpg","DBD3.jpg"] },
    { title: "The Binding of Isaac", color: "#A8B33D", folder: "images/The Binding Of Isaac/", files: ["TBOI1.jpg","TBOI2.jpg"] },
    { title: "PVZ",                  color: "#E8B93A", folder: "images/PVZ/", files: ["PVZ1.jpg","PVZ2.jpg","PVZ3.jpg"] },
    { title: "Splatoon",             color: "#FF4FA0", folder: "images/Splatoon/", files: ["S1.jpg","S2.jpg"] },
    { title: "Animal Crossing",      color: "#6FBF73", folder: "images/Animal Crossing/", files: ["AC1.jpg","AC2.jpg","AC3.jpg","AC4.jpg","AC5.jpg","AC6.jpg"] },
];

const canvas = document.getElementById('gallery-canvas');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x14121a, 0.03);

const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
camera.position.set(0, 1.6, 10.5);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x14121a, 1);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.minDistance = 7;
controls.maxDistance = 15;
controls.maxPolarAngle = Math.PI / 2.1;
controls.target.set(0, 1.4, 0);
controls.autoRotate = !reduceMotion;
controls.autoRotateSpeed = 0.4;

scene.add(new THREE.AmbientLight(0x554b5c, 1.0));
const key = new THREE.PointLight(0x4ce0d2, 35, 30);
key.position.set(-4, 6, 6);
scene.add(key);
const rim = new THREE.PointLight(0xffc857, 20, 30);
rim.position.set(6, 4, -3);
scene.add(rim);

/* ---------- arcade cabinet screens ---------- */
const loader = new THREE.TextureLoader();
const SCREEN_W = 1.9, SCREEN_H = 1.35;
const screens = [];
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function placeholderTexture(game) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 180;
    const ctx = c.getContext('2d');
    ctx.fillStyle = game.color;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#fff';
    ctx.font = '600 15px Work Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('drop a photo in', c.width / 2, c.height / 2 - 8);
    ctx.font = '11px monospace';
    ctx.fillText(game.folder, c.width / 2, c.height / 2 + 14);
    return new THREE.CanvasTexture(c);
}

GAMES.forEach((game, i) => {
    const angle = (i / GAMES.length) * Math.PI * 2;
    const radius = 4.4;
    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius - 1.5;

    const cabinetMat = new THREE.MeshStandardMaterial({ color: 0x221f28, roughness: 0.7 });
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(SCREEN_W + 0.25, SCREEN_H + 0.5, 0.25), cabinetMat);

    const fallback = placeholderTexture(game);
    const screenMat = new THREE.MeshStandardMaterial({ map: fallback, emissive: new THREE.Color(game.color), emissiveIntensity: 0.15 });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN_W, SCREEN_H), screenMat);
    screen.position.z = 0.13;
    cabinet.add(screen);

    loader.load(game.folder + game.files[0], (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        screenMat.map = tex;
        screenMat.needsUpdate = true;
    }, undefined, () => { /* keep placeholder if the real photo isn't in place yet */ });

    cabinet.position.set(x, 1.4, z);
    cabinet.lookAt(0, 1.4, 0);
    cabinet.userData = { game, index: i };
    scene.add(cabinet);
    screens.push(cabinet);
});

/* ---------- lightbox / photo reel ---------- */
const overlay = document.getElementById('reel-overlay');
const reelTitle = document.getElementById('reel-title');
const reelCount = document.getElementById('reel-count');
const reelTrack = document.getElementById('reel-track');
const reelClose = document.getElementById('reel-close');

function openReel(game) {
    reelTitle.textContent = game.title;
    reelCount.textContent = `${game.files.length} photo${game.files.length > 1 ? 's' : ''}`;
    reelTrack.innerHTML = '';
    game.files.forEach((f) => {
        const img = document.createElement('img');
        img.src = game.folder + f;
        img.alt = `${game.title} screenshot`;
        img.loading = 'lazy';
        reelTrack.appendChild(img);
    });
    overlay.classList.add('open');
    requestAnimationFrame(() => highlightCenter());
}
function closeReel() {
    overlay.classList.remove('open');
}
reelClose.addEventListener('click', closeReel);
overlay.addEventListener('click', (e) => { if (e.target === overlay) closeReel(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeReel(); });

function highlightCenter() {
    const imgs = [...reelTrack.querySelectorAll('img')];
    const trackCenter = reelTrack.scrollLeft + reelTrack.clientWidth / 2;
    let closest = null, minDist = Infinity;
    imgs.forEach((img) => {
        const dist = Math.abs((img.offsetLeft + img.clientWidth / 2) - trackCenter);
        if (dist < minDist) { minDist = dist; closest = img; }
        img.classList.remove('is-center');
    });
    if (closest) closest.classList.add('is-center');
}
reelTrack.addEventListener('scroll', () => requestAnimationFrame(highlightCenter));

/* ---------- pointer interaction on 3D screens ---------- */
function onPointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
}
function onClick() {
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(screens, true);
    if (hits.length) {
        let obj = hits[0].object;
        while (obj && !obj.userData.game) obj = obj.parent;
        if (obj) openReel(obj.userData.game);
    }
}
canvas.addEventListener('pointermove', onPointerMove);
canvas.addEventListener('click', onClick);

/* ---------- resize ---------- */
function onResize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
}
window.addEventListener('resize', onResize);
onResize();

/* ---------- loop ---------- */
const clock = new THREE.Clock();
function tick() {
    const t = clock.getElapsedTime();
    if (!reduceMotion) {
        screens.forEach((s, i) => {
            s.position.y = 1.4 + Math.sin(t * 0.8 + i) * 0.04;
        });
    }
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
}
tick();
