import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { StereoEffect } from 'three/examples/jsm/effects/StereoEffect.js';

document.body.style.cssText = 'margin:0;overflow:hidden;background:#000';

// dist = distancia al Sol, vel = velocidad de órbita (rad/s, más lento mientras más lejos)
const datos = [
  {
    nombre: 'Sol', radio: 9, dist: 0, vel: 0, color: 0xffcc33, brillo: true,
    texto: 'Es la estrella en el centro del Sistema Solar. Mide unos 1.39 millones de km de diámetro y su superficie está a unos 5,500 °C.'
  },
  {
    nombre: 'Mercurio', radio: 0.7, dist: 14, vel: 0.15, color: 0xa89f91,
    texto: 'El planeta más cercano al Sol. Mide 4,879 km de diámetro, está a 57.9 millones de km del Sol y da una vuelta a su órbita en solo 88 días.'
  },
  {
    nombre: 'Venus', radio: 1.1, dist: 19, vel: 0.11, color: 0xe6c27a,
    texto: 'El planeta más caliente, con unos 465 °C por su densa atmósfera. Mide 12,104 km de diámetro y está a 108.2 millones de km del Sol.'
  },
  {
    nombre: 'Tierra', radio: 1.2, dist: 24, vel: 0.09, color: 0x2e7de0,
    texto: 'Nuestro hogar y el único planeta con vida conocida. Mide 12,742 km de diámetro, está a 149.6 millones de km del Sol y el 71% de su superficie es agua.'
  },
  {
    nombre: 'Marte', radio: 0.9, dist: 29, vel: 0.07, color: 0xd1552e,
    texto: 'El planeta rojo. Mide 6,779 km de diámetro, está a 227.9 millones de km del Sol y tiene el volcán más grande conocido, el Monte Olimpo.'
  },
  {
    nombre: 'Júpiter', radio: 2.4, dist: 37, vel: 0.045, color: 0xd9a066,
    texto: 'El planeta más grande. Mide 139,820 km de diámetro, está a 778.5 millones de km del Sol y tiene una tormenta gigante llamada la Gran Mancha Roja.'
  },
  {
    nombre: 'Saturno', radio: 2, dist: 47, vel: 0.035, color: 0xe3d08c,
    texto: 'Famoso por sus anillos de hielo y roca. Mide 116,460 km de diámetro y está a 1,434 millones de km del Sol.'
  },
  {
    nombre: 'Urano', radio: 1.5, dist: 56, vel: 0.025, color: 0x8fd8e0,
    texto: 'Un gigante de hielo que gira "acostado" sobre su costado. Mide 50,724 km de diámetro y está a 2,871 millones de km del Sol.'
  },
  {
    nombre: 'Neptuno', radio: 1.5, dist: 64, vel: 0.02, color: 0x3a5fd9,
    texto: 'El planeta más lejano, con los vientos más rápidos del Sistema Solar. Mide 49,244 km de diámetro y está a 4,495 millones de km del Sol.'
  },
];

// ---------- Escena, cámara y renderizador ----------
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 800);
camera.position.set(0, 80, 95); // vista desde arriba para ver las órbitas

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.domElement.style.display = 'block';
document.body.appendChild(renderer.domElement);

const efecto = new StereoEffect(renderer); // pantalla dividida para visor VR
let modoVR = false;

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 0);
controls.update();

const cargador = new THREE.TextureLoader();
const rutaTexturas = `${import.meta.env.BASE_URL}textures/`;

// ---------- Fondo de espacio (public/textures/fondo.jpg) ----------
cargador.load(`${rutaTexturas}fondo.jpg`, (t) => {
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.SRGBColorSpace;
  scene.background = t;
});

// ---------- Luces ----------
scene.add(new THREE.AmbientLight(0xffffff, 0.8));
scene.add(new THREE.PointLight(0xffffff, 4, 0, 0)); // luz del Sol (sin caída con la distancia)

// ---------- Sol y planetas ----------
const cuerpos = [];
datos.forEach((d, i) => {
  const material = d.brillo
    ? new THREE.MeshBasicMaterial({ color: d.color })
    : new THREE.MeshLambertMaterial({ color: d.color, emissive: d.color, emissiveIntensity: 0.35 }); // brillo
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(d.radio, 48, 24), material);
  d.angulo = i * 0.9; // ángulo inicial distinto para que no queden alineados
  mesh.userData = d;
  scene.add(mesh);
  cuerpos.push(mesh);

  // Textura: sol.jpg, mercurio.jpg, jupiter.jpg... Si falta el archivo, se queda el color sólido.
  const archivo = d.nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  cargador.load(`${rutaTexturas}${archivo}.jpg`, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    material.map = t;
    material.color.set(0xffffff);
    if (!d.brillo) {
      material.emissiveMap = t; // mantiene el brillo con la textura
      material.emissive.set(0xffffff);
    }
    material.needsUpdate = true;
  });
});

// ---------- Anillos de Saturno ----------
const saturno = cuerpos.find((c) => c.userData.nombre === 'Saturno');
const anillo = new THREE.Mesh(
  new THREE.RingGeometry(2.8, 4.4, 64),
  new THREE.MeshBasicMaterial({ color: 0xc9b27a, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
);
anillo.rotation.x = Math.PI / 2 - 0.45; // plano e inclinado
scene.add(anillo);

// ---------- Panel de información (arriba al centro) ----------
const panel = document.createElement('div');
panel.style.cssText =
  'position:fixed;top:12px;left:50%;transform:translateX(-50%);width:min(90vw,520px);box-sizing:border-box;padding:16px 48px;background:rgba(0,0,0,.85);color:#fff;font-family:Arial,sans-serif;border-radius:14px;display:none;';
panel.innerHTML =
  '<h2 id="t" style="margin:0 0 8px;text-align:center"></h2><p id="d" style="margin:0"></p>' +
  '<button id="c" style="position:absolute;top:10px;right:10px;width:30px;height:30px;border:none;border-radius:50%;background:#fff;color:#000;font-size:18px;line-height:30px;cursor:pointer;padding:0">×</button>';
document.body.appendChild(panel);
panel.querySelector('#c').onclick = () => (panel.style.display = 'none');

function mostrar(d) {
  panel.querySelector('#t').textContent = d.nombre;
  panel.querySelector('#d').textContent = d.texto;
  panel.style.display = 'block';
}

const ayuda = document.createElement('div');
ayuda.textContent = 'Toca un planeta para ver su información';
ayuda.style.cssText =
  'position:fixed;bottom:0;left:0;right:0;padding:10px;text-align:center;color:#fff;font-family:Arial,sans-serif;';
document.body.appendChild(ayuda);

// ---------- Botón VR / pantalla normal ----------
const botonVR = document.createElement('button');
botonVR.textContent = 'Modo VR';
botonVR.style.cssText =
  'position:fixed;bottom:48px;right:12px;padding:10px 16px;border:none;border-radius:20px;background:#fff;color:#000;font-family:Arial,sans-serif;font-size:15px;cursor:pointer;';
botonVR.onclick = () => {
  modoVR = !modoVR;
  botonVR.textContent = modoVR ? 'Salir de VR' : 'Modo VR';
};
document.body.appendChild(botonVR);

// ---------- Selección por toque (distingue toque de arrastre) ----------
const raycaster = new THREE.Raycaster();
let inicio = null;
renderer.domElement.addEventListener('pointerdown', (e) => {
  inicio = { x: e.clientX, y: e.clientY };
});
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!inicio || modoVR) return; // en modo VR no se selecciona por toque
  const mov = Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y);
  inicio = null;
  if (mov > 8) return;
  const mouse = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(mouse, camera);
  const hit = raycaster.intersectObjects(cuerpos)[0];
  if (hit) mostrar(hit.object.userData);
});


// ---------- Planeta Ferrero ----------
const ferreroMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.35 });
const ferrero = new THREE.Mesh(new THREE.SphereGeometry(2.4, 48, 24), ferreroMat); // mismo tamaño que Júpiter
ferrero.userData = {
  nombre: 'Planeta Ferrero',
  texto: 'La verdad no existe pero estaría divertido, ñom ñom',
  dist: 72, vel: 0.015, angulo: 0,
};
ferrero.visible = false;
scene.add(ferrero);
cargador.load(`${rutaTexturas}ferrero.jpg`, (t) => {
  t.colorSpace = THREE.SRGBColorSpace;
  ferreroMat.map = t;
  ferreroMat.emissiveMap = t;
  ferreroMat.needsUpdate = true;
});

const botonFerrero = document.createElement('button');
botonFerrero.textContent = '🎁';
botonFerrero.style.cssText =
  'position:fixed;bottom:48px;left:12px;width:44px;height:44px;border:none;border-radius:50%;background:#fff;font-size:22px;cursor:pointer;padding:0;';
botonFerrero.onclick = () => {
  ferrero.visible = !ferrero.visible;
  if (ferrero.visible) {
    cuerpos.push(ferrero); // entra a la órbita y se puede tocar
  } else {
    cuerpos.splice(cuerpos.indexOf(ferrero), 1);
    panel.style.display = 'none';
  }
};
document.body.appendChild(botonFerrero);

// ---------- Animación ----------
const reloj = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = reloj.getDelta();
  cuerpos.forEach((c) => {
    const d = c.userData;
    c.rotation.y += 0.3 * dt; // giro lento sobre su propio eje
    if (d.dist > 0) {
      d.angulo += d.vel * dt; // órbita en sentido de las manecillas (vista desde arriba)
      c.position.set(Math.cos(d.angulo) * d.dist, 0, Math.sin(d.angulo) * d.dist);
    }
  });
  anillo.position.copy(saturno.position); // los anillos siguen a Saturno

  if (modoVR) {
    efecto.render(scene, camera);
  } else {
    renderer.setViewport(0, 0, innerWidth, innerHeight); // restablece la vista completa al salir de VR
    renderer.render(scene, camera);
  }
});

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  efecto.setSize(innerWidth, innerHeight);
});