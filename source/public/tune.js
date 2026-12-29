// Darker ballast and sleepers like the reference photo, and a truly dark night
scene.traverse((o) => { const p = o.geometry?.parameters; if (!p) return;
  if (o.material.bumpMap) o.material.color.setHex(0xb5a794);
  if (o.isInstancedMesh && p.depth === 0.3 && (p.width === 2.7 || p.width === 2.6)) o.material.color.setHex(0x6b5646); });
(() => { const day = scene.environment; let was = false;
  (function tick() { if (night !== was) { was = night; scene.environment = night ? null : day; } requestAnimationFrame(tick); })(); })();
