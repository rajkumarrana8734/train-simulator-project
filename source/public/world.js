// Scenery: leafy trees, grass, mountains, windowed buildings, marked road, stronger shadows
(() => {
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const img = (b64, type, rx = 1, ry = 1) => { const i = new Image(), t = new THREE.Texture(i); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; i.onload = () => (t.needsUpdate = true); i.src = `data:image/${type};base64,` + b64; return t; };
const canvas = (w, h, draw, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };

// hide the old cartoon scenery
const grass = new THREE.MeshStandardMaterial({ map: img(ENV.grass, 'jpeg', 140, 1000), color: 0xc8e6a8, roughness: 1 });
scene.traverse((o) => { const p = o.geometry?.parameters, m = o.material; if (!m) return;
  if (p?.width === 900 && p.height === 1) { o.material = grass; return; }
  const tree = m.alphaTest > 0 && o.isInstancedMesh, trunk = o.isInstancedMesh && p && ((p.width === 0.3 && p.height === 3) || p.radiusTop === 0.15 || p.radiusTop === 0.16 || p.radius === 0.5 || p.radius === 0.25);
  const hill = o.isInstancedMesh && m.vertexColors, block = o.isInstancedMesh && p && ((p.width === 1 && (p.height === 1 || p.height === 3 || p.height === 0.18)) || (p.width === 0.1 && p.height === 1.5));
  const tower = !o.isInstancedMesh && p && p.width === 9 && p.depth === 9;
  if (tree || trunk || hill || block || tower) m.visible = false; });

// chunks along the line, so only nearby scenery is drawn
const chunks = [], chunk = (i) => chunks[i] || (chunks[i] = scene.add(new THREE.Group()).children[scene.children.length - 1]);
function scatter(geo, m, spots, depth) {
  const by = {}; spots.forEach((s) => (by[Math.floor((s[2] + 13000) / 500)] ||= []).push(s));
  for (const k in by) { const mesh = new THREE.InstancedMesh(geo, m, by[k].length), o = new THREE.Object3D();
    by[k].forEach(([x, y, z, sc, ry], i) => { o.position.set(x, y, z); o.scale.setScalar(sc); o.rotation.y = ry; o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); });
    mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; if (depth) mesh.customDepthMaterial = depth; chunk(+k).add(mesh); } }

// trees: branching trunk plus hundreds of textured leaf sprigs
function merge(list) { const pos = [], uv = [], nor = [];
  for (const g of list) { const n = g.index ? g.toNonIndexed() : g; pos.push(...n.attributes.position.array); uv.push(...n.attributes.uv.array); nor.push(...n.attributes.normal.array); }
  const out = new THREE.BufferGeometry(); [['position', pos, 3], ['uv', uv, 2], ['normal', nor, 3]].forEach(([k, a, s]) => out.setAttribute(k, new THREE.Float32BufferAttribute(a, s))); return out; }
function limb(a, b, r0, r1) { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), 7, 1, true);
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()))); g.translate(...a.clone().add(b).multiplyScalar(0.5).toArray()); return g; }
const bark = new THREE.MeshStandardMaterial({ map: img(ENV.bark, 'jpeg', 2, 2), roughness: 1 });
for (const [leafData, spread, height] of [[ENV.leaf, 3.2, 3], [ENV.leaf2, 2.6, 3.6], [ENV.leaf, 4, 2.6]]) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), top = V(0, height, 0), wood = [limb(V(0, 0, 0), top, 0.32, 0.2)], leaves = [], o = new THREE.Object3D();
  const clumps = [V(0, height + spread, 0)];
  for (let i = 0; i < 6; i++) { const end = V(Math.cos(i * 1.05) * spread * 0.75, height + rnd(0.8, 2.6), Math.sin(i * 1.05) * spread * 0.75); wood.push(limb(top, end, 0.14, 0.04)); clumps.push(end); }
  for (let i = 0; i < 300; i++) { const c = clumps[i % clumps.length], g = new THREE.PlaneGeometry(1.25, 1.25);
    o.position.set(rnd(-1, 1), rnd(-0.8, 0.9), rnd(-1, 1)).multiplyScalar(spread * 0.42).add(c); o.rotation.set(rnd(-1, 1), rnd(0, 6.3), rnd(-1, 1)); o.updateMatrix(); g.applyMatrix4(o.matrix);
    const n = o.position.clone().sub(V(0, height, 0)).normalize(); for (let k = 0; k < 4; k++) g.attributes.normal.setXYZ(k, n.x, n.y, n.z); leaves.push(g); }
  const map = img(leafData, 'png'), mat1 = new THREE.MeshStandardMaterial({ map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8, color: 0xd8ffc0 });
  const spots = Array.from({ length: 330 }, () => { const x = pick([() => rnd(-19.5, -16), () => rnd(19, 23), () => rnd(60, 150), () => rnd(-150, -60)])(); return [x, -0.4, rnd(-12300, 180), rnd(0.8, 1.35), rnd(0, 6.3)]; });
  scatter(merge(wood), bark, spots); scatter(merge(leaves), mat1, spots, new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.45 }));
}

// buildings with framed windows, balconies, AC units and shop fronts
function facade(wall) { return canvas(512, 640, (g) => {
  const box2 = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  box2(wall, 0, 0, 512, 640); for (let i = 0; i < 2500; i++) box2(`rgba(60,40,20,${rnd(0.02, 0.08)})`, rnd(0, 512), rnd(0, 640), 2, rnd(2, 12));
  for (let f = 0; f < 4; f++) { const y = f * 128; box2('#0003', 0, y + 118, 512, 10); box2('#fff8', 0, y + 114, 512, 4);
    for (let c = 0; c < 4; c++) { const x = c * 128 + 24; box2('#f4f1ea', x - 6, y + 22, 92, 80); const gl = g.createLinearGradient(x, y + 28, x + 80, y + 96); gl.addColorStop(0, '#9fd0f0'); gl.addColorStop(0.5, '#2c4a66'); gl.addColorStop(1, '#16273a');
      g.fillStyle = gl; g.fillRect(x, y + 28, 80, 68); box2('#e8e4da', x + 38, y + 28, 4, 68); box2('#e8e4da', x, y + 50, 80, 3); box2('#0005', x - 6, y + 102, 92, 7);
      if ((f + c) % 3 === 0) { box2('#333a', x - 10, y + 78, 100, 4); for (let k = -10; k < 90; k += 9) box2('#333', x + k, y + 78, 3, 30); }
      if (Math.random() < 0.25) { box2('#e6e6e6', x + 52, y + 92, 34, 20); box2('#888', x + 58, y + 96, 22, 12); } } }
  for (let c = 0; c < 4; c++) { const x = c * 128; box2(pick(['#c62828', '#1565c0', '#2e7d32', '#f9a825', '#6a1b9a']), x + 6, 516, 116, 30); g.fillStyle = '#fff'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.fillText(pick(['चाय', 'किराना', 'मेडिकल', 'HOTEL', 'MOBILE', 'मिठाई', 'BANK']), x + 64, 538); box2('#20303c', x + 14, 550, 100, 90); box2('#ffffff30', x + 20, 556, 30, 80); }
}); }
const roof = new THREE.MeshStandardMaterial({ color: 0x8d8880, roughness: 1 }), tank = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.5 });
const tanks = [];
for (const wall of ['#e9c9a0', '#d8776a', '#9fc4d8', '#f0e3c0', '#a9cf9c', '#d9a4c8']) {
  const face = new THREE.MeshStandardMaterial({ map: facade(wall), roughness: 0.75 });
  for (const h of [12, 18]) { const g = new THREE.BoxGeometry(10, h, 11); g.translate(0, h / 2, 0);
    const uv = g.attributes.uv; if (h === 18) for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 1.5);
    const spots = Array.from({ length: 80 }, () => { const left = Math.random() < 0.5; return [left ? -pick([31, 44]) : pick([33, 47]), -0.4, Math.round(rnd(-12200, 120) / 14) * 14, 1, 0]; });
    scatter(g, [face, face, roof, roof, face, face], spots); spots.forEach(([x, , z]) => tanks.push([x + rnd(-3, 3), h + 0.4, z + rnd(-3, 3), 1, 0])); } }
const drum = new THREE.CylinderGeometry(1, 1, 1.6, 14); scatter(drum, tank, tanks);

// mountains: ridged terrain on both sides, green slopes, rock and snow on top
const noise = (x, z) => Math.abs(Math.sin(x * 0.021 + Math.sin(z * 0.009) * 2)) * 0.5 + Math.abs(Math.sin(z * 0.013 + x * 0.006)) * 0.32 + Math.abs(Math.sin((x + z) * 0.047)) * 0.12 + Math.abs(Math.sin((x - z) * 0.11)) * 0.06;
const rock = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, map: canvas(256, 256, (g) => { g.fillStyle = '#ddd'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = rnd(110, 255) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(rnd(0, 256), rnd(0, 256), rnd(1, 4), rnd(3, 14)); } }, 14, 260) });
for (const side of [-1, 1]) { const g = new THREE.PlaneGeometry(330, 13500, 28, 700); g.rotateX(-Math.PI / 2); g.translate(side * 335, 0, -6000);
  const p = g.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), rise = Math.sin(Math.PI * Math.min(1, Math.max(0, (Math.abs(x) - 170) / 330))), n = noise(x, z), y = rise * n * n * 210;
    p.setY(i, y - 1); c.setHex(y < 45 ? 0x4f9a2f : y < 85 ? 0x3f6e2a : y < 160 ? 0x7d6a52 : 0xf2f5f8).offsetHSL(0, 0, rnd(-0.04, 0.04)); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); scene.add(new THREE.Mesh(g, rock)); }

// grass tufts near the line
const blade = canvas(128, 128, (g) => { for (let i = 0; i < 70; i++) { g.strokeStyle = `hsl(${rnd(75, 110)},70%,${rnd(25, 50)}%)`; g.lineWidth = 3; const x = rnd(20, 108); g.beginPath(); g.moveTo(x, 128); g.quadraticCurveTo(x + rnd(-10, 10), 70, x + rnd(-30, 30), rnd(10, 70)); g.stroke(); } });
const tuft = merge([0, 1.05, 2.1].map((a) => { const g = new THREE.PlaneGeometry(0.8, 0.6); g.translate(0, 0.3, 0); g.rotateY(a); return g; }));
const tufts = new THREE.InstancedMesh(tuft, new THREE.MeshStandardMaterial({ map: blade, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 }), 3500), o = new THREE.Object3D();
for (let i = 0; i < 3500; i++) { o.position.set(pick([rnd(2.8, 4.6), rnd(8.8, 9.8), rnd(-14.2, -13), rnd(18.3, 28), rnd(-30, -23)]), -0.4, rnd(-150, 60)); o.rotation.y = rnd(0, 6); o.scale.setScalar(rnd(0.6, 1.4)); o.updateMatrix(); tufts.setMatrixAt(i, o.matrix); }
tufts.frustumCulled = false; scene.add(tufts);

// asphalt road with lane markings
const asphalt = canvas(256, 512, (g) => { g.fillStyle = '#44484d'; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 9000; i++) { const v = rnd(40, 130) | 0; g.fillStyle = `rgb(${v},${v},${v + 4})`; g.fillRect(rnd(0, 256), rnd(0, 512), 2, 2); }
  g.fillStyle = '#f4f4ee'; g.fillRect(10, 0, 5, 512); g.fillRect(241, 0, 5, 512); g.fillStyle = '#ffd23a'; g.fillRect(125, 40, 6, 220); }, 1, 1);
const road = new THREE.PlaneGeometry(8, 13000); road.rotateX(-Math.PI / 2); asphalt.repeat.set(1, 1300);
const way = new THREE.Mesh(road, new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.8 })); way.position.set(14, -0.28, -6000); way.receiveShadow = true; scene.add(way);

// crisp shadows and richer light
sun.shadow.mapSize.set(2048, 2048); sun.shadow.map?.dispose(); sun.shadow.map = null;
Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, far: 260 }); sun.shadow.camera.updateProjectionMatrix();
const under = renderer.render;
renderer.render = (s, c) => { if (c !== cam) return under(s, c);
  if (!night && !rain.visible) { sun.intensity = 1.8; hemi.intensity = 0.3; scene.fog.far = 1500; scene.fog.near = 320; } else scene.fog.near = 100;
  const z = -train.s; chunks.forEach((g, k) => (g.visible = Math.abs(k * 500 - 12750 - z) < (window.crowdMax === 8 ? 450 : 750)));
  tufts.position.z = Math.round(z / 10) * 10; under(s, c); };
})();
