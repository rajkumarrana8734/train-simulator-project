(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
train.boost = 3; // quicker pick-up for game play

// Touch levers that work on every phone (the old sliders stay as hidden state)
for (const [name, vert] of [['Power', true], ['Brake', false]]) {
  const inp = document.querySelector(`input[aria-label=${name}]`), el = document.createElement('div'), knob = document.createElement('div');
  el.className = 'k'; el.dataset.lever = name;
  el.style.cssText = vert ? 'right:12px;bottom:84px;width:48px;height:42vh;touch-action:none' : 'left:12px;bottom:14px;width:40vw;max-width:260px;height:42px;touch-action:none';
  knob.style.cssText = 'position:absolute;width:36px;height:36px;border-radius:50%;background:#2f7fe0;border:2px solid #fff;pointer-events:none';
  el.append(knob); document.body.append(el); inp.style.display = 'none';
  const set = (e) => {
    const r = el.getBoundingClientRect(), f = Math.max(0, Math.min(1, vert ? (r.bottom - 20 - e.clientY) / (r.height - 40) : (e.clientX - r.left - 20) / (r.width - 40)));
    if (name === 'Power' && f > 0) {
      if (train.emergency) { if (train.v) return say('Wait for the train to stop'); press('e'); }
      if (train.s <= -150 && train.dir < 0 && !train.v) train.dir = 1;
    }
    inp.value = f * inp.max; inp.dispatchEvent(new Event('input'));
  };
  el.onpointerdown = (e) => { el.setPointerCapture(e.pointerId); set(e); };
  el.onpointermove = (e) => { if (el.hasPointerCapture(e.pointerId)) set(e); };
  (function draw() { const f = inp.value / inp.max;
    knob.style.left = vert ? '4px' : `calc(${f} * (100% - 40px))`; knob.style.bottom = vert ? `calc(${f} * (100% - 40px))` : '1px';
    requestAnimationFrame(draw); })();
}

renderer.render = renderer.render.bind(renderer);
// Cloudy sky
scene.traverse((o) => { const p = o.geometry?.parameters; if (p && p.radius === 1200) {
  o.material.fragmentShader = `uniform vec3 top,low;varying vec3 p;
  float h(vec2 v){return fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);}
  float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec3 d=normalize(p);vec3 c=mix(low,top,pow(max(d.y,0.001),.5));vec2 u=d.xz/(d.y+.15)*1.6;
  float f=n(u)*.5+n(u*2.1)*.27+n(u*4.3)*.15+n(u*9.)*.08;c=mix(c,min(low*1.3,vec3(1.)),smoothstep(.5,.78,f)*smoothstep(0.,.15,d.y));gl_FragColor=vec4(c,1.);}`;
  o.material.needsUpdate = true; } });

// Rolling hills in place of the cones
const hill = new THREE.IcosahedronGeometry(150, 4), a = hill.attributes.position, col = [], v = new THREE.Vector3(), c = new THREE.Color();
for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i);
  const k = 1 + 0.18 * Math.sin(v.x * 0.05) * Math.cos(v.z * 0.06) + 0.08 * Math.sin((v.x + v.y) * 0.13);
  a.setXYZ(i, v.x * k, v.y * k * 0.5 - 30, v.z * k); c.setHex(0x4f6b3a).lerp(new THREE.Color(0x8a7a5c), Math.max(0, Math.sin(v.x * 0.09 + v.z * 0.04))); col.push(c.r, c.g, c.b); }
hill.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); hill.computeVertexNormals();
scene.traverse((o) => { if (o.isInstancedMesh && o.geometry.parameters?.radius === 130) { o.geometry = hill; o.material = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }); } });

// Weathered plaster on buildings
const pc = document.createElement('canvas'); pc.width = pc.height = 128; const g = pc.getContext('2d');
g.fillStyle = '#eee'; g.fillRect(0, 0, 128, 128);
for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(70,55,40,${rnd(0.03, 0.14)})`; g.fillRect(rnd(0, 128), rnd(0, 128), rnd(1, 4), rnd(1, 14)); }
const plaster = new THREE.CanvasTexture(pc);
const walls = [0xd9a066, 0xc96f5a, 0xe8dcc0, 0x7fa6b8, 0xb9b9b4, 0xe9a08c, 0x8fb595, 0xc0c4ee, 0xb5705a, 0xead9a8, 0xd8c48e];
scene.traverse((o) => { if (o.material && !o.material.map && walls.includes(o.material.color?.getHex())) { o.material.map = plaster; o.material.needsUpdate = true; } });

// Grass tufts, palm trees and people
const blade = new THREE.ConeGeometry(0.25, 0.6, 4, 1, true);
many(blade, new THREE.MeshStandardMaterial({ color: 0x5f7f32, side: THREE.DoubleSide, roughness: 1 }), 14000, (o) => {
  o.position.set([rnd(-9, -8.2), rnd(2.8, 4.8), rnd(-14.2, -13.2), rnd(8.8, 9.9), rnd(18.2, 26)][Math.floor(rnd(0, 5))], -0.1, rnd(-6300, 150)); o.scale.setScalar(rnd(0.5, 1.4)); });
const palms = Array.from({ length: 160 }, () => [rnd(19, 34) * (Math.random() < 0.5 ? -1 : 1), rnd(-6300, 100), rnd(7, 11)]);
many(new THREE.CylinderGeometry(0.16, 0.3, 1, 7), mat(0x7a6248), 160, (o, i) => { const [x, z, h] = palms[i]; o.position.set(x, h / 2 - 0.4, z); o.scale.y = h; });
const frond = new THREE.ConeGeometry(0.5, 3.6, 4); frond.rotateZ(-Math.PI / 2); frond.translate(1.8, 0, 0); frond.scale(1, 0.15, 1);
many(frond, mat(0x3d6b28), 1120, (o, i) => { const [x, z, h] = palms[i % 160]; o.position.set(x, h - 0.4, z); o.rotation.set(0, (i / 160 | 0) * 0.9, -0.3, 'YXZ'); });
const folk = Array.from({ length: 160 }, (_, i) => [rnd(-7.4, -3), -Rail.STATIONS[i % 4][1] + rnd(-40, 160)]);
for (const [geo, color, y] of [[new THREE.CylinderGeometry(0.18, 0.25, 1.3, 8), 0x2d4f7c, 1.45], [new THREE.SphereGeometry(0.17, 8, 8), 0xa86f4c, 2.28]])
  many(geo, mat(color), 160, (o, i) => o.position.set(folk[i][0], y, folk[i][1]));
})();
