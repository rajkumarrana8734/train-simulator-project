(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
// Second half of the line: reuse the scenery further ahead, shown only when near
const near = [], far = [], people = [0.18, 0.17];
for (const o of [...scene.children]) {
  if (!o.isMesh || o.type !== 'Mesh') continue;
  const p = o.geometry.parameters || {};
  const moving = p.radius === 1200 || p.radiusBottom === 5 || o.material.blending === THREE.AdditiveBlending || o.isReflector || o.getRenderTarget;
  if (moving || (o.position.x > -8.5 && o.position.x < -1.9) || people.includes(p.radiusTop || p.radius)) continue;
  let c;
  if (o.isInstancedMesh) { c = new THREE.InstancedMesh(o.geometry, o.material, o.count); c.instanceMatrix = o.instanceMatrix; c.frustumCulled = false; }
  else c = new THREE.Mesh(o.geometry, o.material);
  c.position.copy(o.position); c.rotation.copy(o.rotation); c.scale.copy(o.scale); c.position.z -= 6500; c.position.y -= 0.004;
  c.visible = false; c.castShadow = o.castShadow; c.receiveShadow = o.receiveShadow; c.customDepthMaterial = o.customDepthMaterial;
  if (o.visible) { scene.add(c); far.push(c); near.push(o); }
}

// Glossy road vehicles
const paint = (c) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.65, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
const glass = mat(0x0b1622, 0.95, 0.04), tyre = mat(0x111111, 0, 0.9), hub = mat(0xd5d9dd, 1, 0.18);
const lamp = new THREE.MeshBasicMaterial({ color: 0xfff4c8 }), tail = new THREE.MeshBasicMaterial({ color: 0xff2418 });
function profile(g, pts, width, m) {
  const s = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
  const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: width, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 4 }), m);
  o.rotation.y = -Math.PI / 2; o.position.x = width / 2; o.castShadow = true; g.add(o);
}
function wheels(g, zs, r) {
  for (const z of zs) for (const x of [-0.98, 0.98]) for (const [rr, w, m] of [[r, 0.3, tyre], [r * 0.55, 0.32, hub]]) {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, w, 20), m); o.rotation.z = Math.PI / 2; o.position.set(x, r - 0.25, z); g.add(o); }
}
const lights = (g, len, y) => { for (const x of [-0.6, 0.6]) { box(0.35, 0.16, 0.08, lamp, x, y, len / 2 + 0.12, g); box(0.35, 0.16, 0.08, tail, x, y, -len / 2 - 0.12, g); } };
const cars = scene.children.filter((o) => o.isGroup && o.userData.speed);
cars.forEach((car, i) => {
  car.children.forEach((c) => (c.visible = false));
  const col = paint([0xb3121b, 0xe8eaec, 0x10161f, 0x1f4fa8, 0x8c939a, 0x1d6b45][i % 6]);
  if (i % 7 === 0) { // bus
    profile(car, [[-4, 0.4], [4, 0.4], [4.1, 2], [3.7, 2.9], [-4, 2.9]], 1.95, paint(0xc8102e));
    box(2.24, 0.8, 7, glass, 0, 2.15, -0.2, car); box(1.9, 1, 0.1, glass, 0, 2.1, 4.16, car); wheels(car, [-2.8, 2.6], 0.55); lights(car, 8, 0.85);
  } else if (i % 7 === 3) { // truck
    profile(car, [[1.4, 0.5], [3.6, 0.5], [3.7, 1.6], [3.4, 2.7], [1.4, 2.7]], 2, paint(0xf2a007));
    box(2.3, 2.2, 4.8, mat(0x6e7a86, 0.7, 0.45), 0, 1.9, -1.4, car); box(2.05, 0.8, 0.1, glass, 0, 2.15, 3.66, car); wheels(car, [-2.9, -1.5, 2.6], 0.55); lights(car, 7.6, 0.9);
  } else {
    profile(car, [[-2.1, 0.3], [2.1, 0.3], [2.2, 0.75], [1.9, 0.95], [0.9, 1.05], [-1.4, 1.1], [-2.15, 0.95]], 1.7, col);
    profile(car, [[-1.45, 1.1], [1, 1.05], [0.35, 1.65], [-0.8, 1.68]], 1.55, glass);
    box(1.6, 0.07, 1.25, col, 0, 1.76, -0.22, car); wheels(car, [-1.4, 1.4], 0.42); lights(car, 4.3, 0.75);
  }
  car.rotation.y = car.userData.dir > 0 ? 0 : Math.PI;
});

// Station alert shown before each stop
const bar = document.createElement('div');
bar.style.cssText = 'position:fixed;left:50%;top:104px;transform:translateX(-50%);z-index:4;display:none;background:#f2b705;color:#111;border-radius:10px;padding:8px 16px;font:800 14px system-ui;white-space:nowrap;box-shadow:0 4px 14px #0009;pointer-events:none';
document.body.append(bar);
let alerted = '';
requestAnimationFrame(function tick() {
  near.forEach((o) => (o.visible = train.s < 8200)); far.forEach((o) => (o.visible = train.s > 4800));
  const ahead = train.dir > 0 ? Rail.STATIONS.find(([, s]) => s > train.s + 40) : [...Rail.STATIONS].reverse().find(([, s]) => s < train.s - 40);
  const d = ahead ? Math.abs(ahead[1] - train.s) : 1e9, show = !window.paused && d < 600;
  bar.style.display = show ? 'block' : 'none';
  if (show) {
    bar.textContent = `🚉 ${ahead[0]} ${Math.round(d)} m — ${d < 250 ? 'apply the brake!' : 'slow down'}`;
    if (alerted !== ahead[0]) { alerted = ahead[0]; navigator.vibrate?.(200); tone(311); }
  }
  requestAnimationFrame(tick);
});
})();
