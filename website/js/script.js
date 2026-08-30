import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/* ===========================================================
   Cartridge data — edit freely. `img` should point at a real
   cover crop from /images/<Game>/ once you have one; until then
   a generated label is drawn instead.
   =========================================================== */
const GAMES = [
    { title: "The Legend of Zelda", code: "HAC-P-AZEL", color: "#3E7C5A", tag: "Adventure",  blurb: "This game is truly breathtaking." },
    { title: "Mario Kart World",     code: "HAC-P-AMKW", color: "#F0763C", tag: "Racing",     blurb: "This is Nintendo's best-selling game, and playing it greatly relaxes me!" },
    { title: "Minecraft",            code: "HAC-P-AMCR", color: "#7A9B57", tag: "Sandbox",    blurb: "Currently mid-way through a base I'll never finish." },
    { title: "Dead By Daylight",     code: "HAC-P-ADBD", color: "#8B1E2B", tag: "Horror",     blurb: "Always the one hiding in a locker." },
    { title: "The Binding of Isaac", code: "HAC-P-ATBI", color: "#A8B33D", tag: "Roguelike",  blurb: "Died to the same boss more times than I'll admit." },
    { title: "PVZ",                  code: "HAC-P-APVZ", color: "#E8B93A", tag: "Tower Def.", blurb: "Sunflowers first, always." },
    { title: "Splatoon",             code: "HAC-P-ASPL", color: "#FF4FA0", tag: "Shooter",    blurb: "Ink coverage over kills, every match." },
    { title: "Animal Crossing",      code: "HAC-P-AACR", color: "#6FBF73", tag: "Life Sim",   blurb: "A very casual game where you can build the island of your dreams." },
];

const canvas = document.getElementById('cart-canvas');
const hud = document.getElementById('hud');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- basic scene ---------- */
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x14121a, 0.028);

const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
camera.position.set(0, 3.4, 11);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x14121a, 1);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.minDistance = 6;
controls.maxDistance = 16;
controls.maxPolarAngle = Math.PI / 2.05;
controls.target.set(0, 2, 0);
controls.autoRotate = !reduceMotion;
controls.autoRotateSpeed = 0.6;

/* ---------- lighting ---------- */
scene.add(new THREE.AmbientLight(0x554b5c, 0.9));

const keyLight = new THREE.PointLight(0xffc857, 40, 30);
keyLight.position.set(4, 8, 6);
scene.add(keyLight);

const rimLight = new THREE.PointLight(0x4ce0d2, 25, 30);
rimLight.position.set(-6, 4, -4);
scene.add(rimLight);

/* ---------- shelf ---------- */
const shelfGroup = new THREE.Group();
const shelfMat = new THREE.MeshStandardMaterial({ color: 0x3b2a20, roughness: 0.85 });
[0, 1].forEach((row) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(11, 0.18, 1.4), shelfMat);
    shelf.position.set(0, row * 3.1, 0);
    shelfGroup.add(shelf);
});
shelfGroup.position.y = 0.6;
scene.add(shelfGroup);

/* ---------- cartridge label texture ---------- */
function makeLabelTexture(game) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 320;
    const ctx = c.getContext('2d');

    ctx.fillStyle = game.color;
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, 0, c.width, 64);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 20px Work Sans, sans-serif';
    ctx.textAlign = 'center';
    wrapText(ctx, game.title, c.width / 2, 36, 220, 22);

    ctx.font = '600 13px monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(game.tag.toUpperCase(), c.width / 2, c.height - 46);

    ctx.font = '11px monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText(game.code, c.width / 2, c.height - 20);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '', lines = [];
    words.forEach((w) => {
        const test = line + w + ' ';
        if (ctx.measureText(test).width > maxWidth && line) {
            lines.push(line); line = w + ' ';
        } else line = test;
    });
    lines.push(line);
    const startY = y + (lines.length > 1 ? 0 : 10);
    lines.forEach((l, i) => ctx.fillText(l.trim(), x, startY + i * lineHeight));
}

/* ---------- build cartridges ---------- */
const CART_W = 1.1, CART_H = 1.4, CART_D = 0.08;
const cartridges = [];
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

GAMES.forEach((game, i) => {
    const row = i < 4 ? 0 : 1;
    const col = i % 4;
    const x = (col - 1.5) * 2.5;
    const y = row * 3.1 + 1.55;

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.35, metalness: 0.05 });
    const labelMat = new THREE.MeshStandardMaterial({ map: makeLabelTexture(game), roughness: 0.5 });
    const mats = [bodyMat, bodyMat, bodyMat, bodyMat, labelMat, bodyMat];

    const cart = new THREE.Mesh(new THREE.BoxGeometry(CART_W, CART_H, CART_D), mats);
    cart.position.set(x, y, 0);
    cart.userData = { game, baseY: y, baseZ: 0, index: i, selected: false };
    scene.add(cart);
    cartridges.push(cart);
});

/* ---------- interaction ---------- */
let activeCart = null;

function setActive(cart) {
    if (activeCart) {
        activeCart.userData.selected = false;
    }
    activeCart = cart;
    if (cart) {
        cart.userData.selected = true;
        renderHud(cart.userData.game);
    } else {
        renderHud(null);
    }
}

function renderHud(game) {
    if (!game) {
        hud.classList.remove('active');
        hud.innerHTML = '<p class="hud-empty">// select a cartridge to inspect &gt;</p>';
        return;
    }
    hud.classList.add('active');
    hud.innerHTML = `
        <span class="hud-code">${game.code}</span>
        <h3>${game.title}</h3>
        <p>${game.blurb}</p>
        <div class="hud-bar"></div>
    `;
}
renderHud(null);

function onPointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
}

function onClick() {
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(cartridges);
    if (hits.length) {
        const cart = hits[0].object;
        setActive(activeCart === cart ? null : cart);
    } else {
        setActive(null);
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

/* ---------- animation loop ---------- */
const clock = new THREE.Clock();
function tick() {
    const t = clock.getElapsedTime();

    cartridges.forEach((cart) => {
        const d = cart.userData;
        const targetZ = d.selected ? 1.6 : 0;
        const targetScale = d.selected ? 1.18 : 1;
        cart.position.z += (targetZ - cart.position.z) * 0.15;
        cart.scale.x += (targetScale - cart.scale.x) * 0.15;
        cart.scale.y += (targetScale - cart.scale.y) * 0.15;
        cart.scale.z += (targetScale - cart.scale.z) * 0.15;

        if (!reduceMotion) {
            cart.position.y = d.baseY + Math.sin(t * 0.9 + d.index) * 0.05;
            cart.rotation.y = d.selected ? 0 : Math.sin(t * 0.5 + d.index) * 0.05;
        }
    });

    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
}
tick();
