// Realistic skinned people: Microsoft Rocketbox avatars (MIT)
(() => {
const bytes = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0)).buffer, protos = [], UP = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
const tex = (b64, type) => { const img = new Image(), t = new THREE.Texture(img); t.flipY = false; t.anisotropy = 4; img.onload = () => (t.needsUpdate = true); img.src = `data:image/${type};base64,` + b64; return t; };
HUM.forEach((h) => {
  const maps = { body: tex(h.tex.body, 'jpeg'), head: tex(h.tex.head, 'jpeg'), opacity: h.tex.opacity && tex(h.tex.opacity, 'png') };
  new THREE.GLTFLoader().parse(bytes(h.glb), '', (g) => {
    g.scene.traverse((o) => { if (!o.isMesh) return; const part = o.material.name.split('_').pop();
      o.material = new THREE.MeshStandardMaterial({ map: maps[part] || maps.body, skinning: true, roughness: part === 'head' ? 0.55 : 0.85, alphaTest: part === 'opacity' ? 0.4 : 0, side: part === 'opacity' ? THREE.DoubleSide : THREE.FrontSide });
      o.castShadow = true; o.frustumCulled = false; });
    g.scene.updateMatrixWorld(true);
    const head = g.scene.getObjectByName('Bip01_Head'); head.getWorldPosition(UP); g.scene.scale.setScalar(1.55 / UP.y);
    protos.push(g.scene);
  });
});
const q = new THREE.Quaternion(), r = new THREE.Quaternion(), v = new THREE.Vector3();
function rig(model) { // remember each limb's rest pose so it can be turned about the body's own axes
  model.updateMatrixWorld(true); const bones = {};
  for (const n of ['L_UpperArm', 'R_UpperArm', 'L_Forearm', 'R_Forearm', 'L_Thigh', 'R_Thigh', 'L_Calf', 'R_Calf', 'Head', 'Spine1']) {
    const b = model.getObjectByName('Bip01_' + n); if (!b) continue;
    bones[n] = { b, rest: b.quaternion.clone(), parent: b.parent.getWorldQuaternion(new THREE.Quaternion()), side: Math.sign(b.getWorldPosition(v).x) }; }
  return bones; }
function turn(j, x, z = 0) { if (!j) return; q.setFromAxisAngle(Z, z); r.setFromAxisAngle(X, x); q.premultiply(r);
  j.b.quaternion.copy(j.parent).invert().multiply(q).multiply(j.parent).multiply(j.rest); }

const live = []; let next = 0;
function dress() {
  for (const h of window.HUMANS || []) { if (h.real || !protos.length) continue;
    const m = THREE.SkeletonUtils.clone(protos[next++ % protos.length]); h.g.children.forEach((c) => (c.visible = false)); h.g.scale.setScalar(1);
    const sit = h.legs[0].rotation.x < -1; const bones = rig(m); if (sit) m.position.y = -0.42;
    h.g.add(m); h.real = true; live.push({ h, bones, sit, last: new THREE.Vector3(), walk: 0, t: Math.random() * 9 }); }
}
let prev = performance.now();
(function tick(now) {
  const dt = Math.min(((now || prev) - prev) / 1000, 0.1); prev = now || prev;
  if (protos.length === HUM.length) dress();
  for (const p of live) { let o = p.h.g, seen = true; while (o) { if (!o.visible) seen = false; o = o.parent; }
    if (!seen || window.paused) continue;
    p.h.g.getWorldPosition(v); p.walk = !p.sit && v.distanceTo(p.last) > 0.004 ? 1 : 0; p.last.copy(v); p.t += dt;
    const b = p.bones, s = p.walk ? Math.sin(p.t * 5.5) : 0;
    for (const [side, k] of [['L', 1], ['R', -1]]) {
      const arm = b[side + '_UpperArm'], phone = p.h.act === 'phone' && side === 'R' && !p.walk;
      turn(arm, phone ? -0.5 : p.sit ? -0.45 : -s * k * 0.35, arm ? -arm.side * 0.66 : 0);
      turn(b[side + '_Forearm'], phone ? -1.5 : p.sit ? -0.8 : -0.12);
      turn(b[side + '_Thigh'], p.sit ? -1.5 : s * k * 0.42);
      turn(b[side + '_Calf'], p.sit ? 1.5 : Math.max(0, -s * k) * 0.7); }
    turn(b.Head, p.h.act === 'phone' ? 0.25 : Math.sin(p.t * 0.7) * 0.04, Math.sin(p.t * 0.4) * 0.08);
    turn(b.Spine1, Math.sin(p.t * 1.7) * 0.012);
  }
  requestAnimationFrame(tick);
})();
})();
