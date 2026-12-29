// Main-line track: profiled rails, concrete sleepers, rail clips and stone ballast
(() => {
scene.traverse((o) => { const p = o.geometry?.parameters; if (!p) return;
  if ((p.width === 0.09 && p.height === 0.18 && Math.abs(Math.abs(o.position.x) - 0.84) < 0.01) || (o.isInstancedMesh && p.width === 2.7 && p.depth === 0.3)) o.material.visible = false; });
const rnd = (a, b) => a + Math.random() * (b - a);
scene.traverse((o) => { const p = o.geometry?.parameters; if (o.isMesh && p?.depth > 1000 && p.width < 1 && p.height < 1) o.geometry = new THREE.BoxGeometry(p.width, p.height, p.depth, 1, 1, Math.ceil(p.depth / 20)); });
const poly = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
const rail = new THREE.ExtrudeGeometry(poly([[-0.075, 0], [0.075, 0], [0.075, 0.012], [0.012, 0.03], [0.012, 0.125], [0.037, 0.137], [0.037, 0.17], [-0.037, 0.17], [-0.037, 0.137], [-0.012, 0.125], [-0.012, 0.03], [-0.075, 0.012]]), { depth: 12500, steps: 500, bevelEnabled: false });
const rust = mat(0x6a4532, 0.75, 0.5), shine = mat(0xd8dde2, 1, 0.22);
for (const x of [-0.84, 0.84]) { const r = new THREE.Mesh(rail, rust); r.position.set(x, 0.138, -12200); r.receiveShadow = true; scene.add(r); const top = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.008, 12500, 1, 1, 625), shine); top.position.set(x, 0.311, -5950); scene.add(top); }
const near = new THREE.Group(); scene.add(near);
function batch(geo, m, n, place) { const mesh = new THREE.InstancedMesh(geo, m, n), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); place(o, i); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }
  mesh.frustumCulled = false; mesh.receiveShadow = true; near.add(mesh); return mesh; }
const sleeper = new THREE.ExtrudeGeometry(poly([[-0.15, 0], [0.15, 0], [0.11, 0.11], [-0.11, 0.11]]), { depth: 2.75, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.02, bevelSegments: 1 });
sleeper.rotateY(Math.PI / 2); sleeper.translate(-1.375, 0.025, 0);
batch(sleeper, mat(0x9a958c, 0, 0.9), 700, (o, i) => (o.position.z = 110 - i * 0.6));
const clip = new THREE.TorusGeometry(0.038, 0.011, 6, 10, Math.PI * 1.5); clip.rotateX(Math.PI / 2);
batch(clip, mat(0x4a3428, 0.8, 0.45), 1600, (o, i) => o.position.set((i % 4 < 2 ? -0.84 : 0.84) + (i % 2 ? 0.095 : -0.095), 0.165, 60 - Math.floor(i / 4) * 0.6));
const stones = batch(new THREE.DodecahedronGeometry(0.055, 0), new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), 6000, (o, i) => {
  o.position.set(rnd(-2.3, 2.3), rnd(0.005, 0.05), rnd(-90, 40)); o.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); o.scale.set(rnd(0.6, 1.3), rnd(0.4, 0.9), rnd(0.6, 1.3)); });
const shades = [0x8d8074, 0x6f655c, 0xa79a8a, 0x574d45], col = new THREE.Color();
for (let i = 0; i < 6000; i++) stones.setColorAt(i, col.setHex(shades[i % 4]));
(function tick() { near.position.z = Math.round(-train.s / 0.6) * 0.6; stones.visible = window.crowdMax !== 8; requestAnimationFrame(tick); })();
})();
