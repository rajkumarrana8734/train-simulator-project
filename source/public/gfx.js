(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
// Water shader: moving ripples over the real reflection
let water;
const old = scene.children.find((o) => o.getRenderTarget);
if (old) {
  water = new THREE.Reflector(new THREE.PlaneGeometry(900, 260), { textureWidth: 512, textureHeight: 512, shader: {
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, time: { value: 0 } },
    vertexShader: 'uniform mat4 textureMatrix;varying vec4 v;varying vec3 w;void main(){v=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D tDiffuse;uniform float time;varying vec4 v;varying vec3 w;void main(){vec2 r=vec2(sin(w.x*.9+time*1.7)+sin((w.x+w.z)*.37-time),cos(w.z*1.1+time*1.3)+sin(w.x*.23+w.z*.6+time*.8));vec4 p=v;p.xy+=r*.006*p.w;vec3 m=texture2DProj(tDiffuse,p).rgb;float f=pow(1.-abs(normalize(cameraPosition-w).y),3.);gl_FragColor=vec4(mix(vec3(.05,.19,.22),m,.35+.6*f)+vec3(pow(max(r.x*r.y*.25,0.),4.))*.25,1.);}' } });
  water.rotation.x = -Math.PI / 2; water.position.copy(old.position); scene.remove(old); scene.add(water);
}

// Procedural footbridges and street lamps (instanced)
const iron = mat(0x40678a, 0.8, 0.4), pole = mat(0x55595e, 0.85, 0.35);
for (const [, s] of Rail.STATIONS) { const z = -s - 45;
  box(25, 0.3, 3, iron, -0.5, 9, z); for (const x of [-12.9, 11.8]) box(0.5, 9.4, 0.5, iron, x, 4.3, z);
  for (const d of [-1.45, 1.45]) { box(25, 0.12, 0.1, iron, -0.5, 10.3, z + d); for (let x = -12.5; x <= 11.5; x += 2) box(0.1, 1.3, 0.1, iron, x, 9.7, z + d); } }
const bulb = new THREE.MeshStandardMaterial({ color: 0xfff1cc, emissive: 0xffc266, emissiveIntensity: 0 });
many(new THREE.CylinderGeometry(0.09, 0.14, 7, 8), pole, 260, (o, i) => o.position.set(18.6, 3, 150 - i * 47));
many(new THREE.BoxGeometry(1.8, 0.1, 0.12), pole, 260, (o, i) => o.position.set(17.8, 6.5, 150 - i * 47));
many(new THREE.SphereGeometry(0.28, 10, 8), bulb, 260, (o, i) => o.position.set(16.9, 6.35, 150 - i * 47));

// Emissive windows: light up only the window pixels of existing textures
const done = new Set();
function lit(m) {
  if (!m.map?.image?.getContext || done.has(m)) return; const src = m.map.image; if (src.width !== 1024 && src.width !== 128) return;
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d'); g.drawImage(src, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data; let n = 0;
  for (let i = 0; i < p.length; i += 4) { const win = (Math.abs(p[i] - 16) < 6 && Math.abs(p[i + 1] - 28) < 6 && Math.abs(p[i + 2] - 42) < 6) || (p[i] > 240 && Math.abs(p[i + 1] - 216) < 9 && Math.abs(p[i + 2] - 122) < 9);
    if (win) n++; p[i] = win ? 255 : 0; p[i + 1] = win ? 196 : 0; p[i + 2] = win ? 110 : 0; }
  if (n < 50) return; g.putImageData(d, 0, 0); m.emissiveMap = new THREE.CanvasTexture(c); m.emissive.set(0xffffff); m.emissiveIntensity = 0; m.needsUpdate = true; done.add(m);
}
const houseGlass = []; scene.traverse((o) => { const p = o.geometry?.parameters; if (p && p.width === 0.1 && p.height === 1.5) { houseGlass.push(o.material); o.material.emissive.set(0xffb95e); o.material.emissiveIntensity = 0; } });

// Particles: brake sparks and diesel smoke
function particles(n, size, color, add) {
  const pos = new Float32Array(n * 3).fill(-99), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity: add ? 1 : 0.35, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  pts.frustumCulled = false; scene.add(pts); return { pos, geo, live: Array.from({ length: n }, () => ({ t: 9 })) };
}
const sparks = particles(160, 0.14, 0xffa030, true), smoke = particles(90, 1.3, 0x55555a, false);
function emit(set, dt, on, life, start, gravity) {
  set.live.forEach((q, i) => { q.t += dt;
    if (q.t > life) { if (!on || Math.random() > dt * 8) return set.pos.set([0, -99, 0], i * 3); Object.assign(q, { t: 0 }, start()); }
    q.vy -= gravity * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; set.pos.set([q.x, q.y, q.z], i * 3); });
  set.geo.attributes.position.needsUpdate = true;
}

// Bloom and color grading
const gl2 = renderer.capabilities.isWebGL2, opt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
const full = new (gl2 ? THREE.WebGLMultisampleRenderTarget : THREE.WebGLRenderTarget)(1, 1, opt), a = new THREE.WebGLRenderTarget(1, 1, opt), b = a.clone();
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), post = new THREE.Scene(); post.add(quad);
const shader = (uniforms, code) => new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 u;' + code });
const blur = shader({ t: { value: null }, d: { value: new THREE.Vector2() }, cut: { value: 0 } }, 'uniform vec2 d;uniform float cut;void main(){vec3 s=vec3(0.);float w[5];w[0]=.23;w[1]=.19;w[2]=.12;w[3]=.055;w[4]=.02;for(int i=-4;i<=4;i++){vec3 c=texture2D(t,u+d*float(i)).rgb;c*=smoothstep(cut-.08,cut+.05,max(c.r,max(c.g,c.b))*step(.001,cut)+(1.-step(.001,cut))*2.);s+=c*w[i<0?-i:i];}gl_FragColor=vec4(s,1.);}');
const grade = shader({ t: { value: null }, glow: { value: a.texture }, k: { value: 0.3 }, mb: { value: 0 } }, 'uniform sampler2D glow;uniform float k,mb;void main(){vec2 q=u-.5;vec2 st=q*dot(q,q)*mb;vec3 c=(texture2D(t,u).rgb+texture2D(t,u-st).rgb+texture2D(t,u-st*2.).rgb+texture2D(t,u-st*3.).rgb)*.25+texture2D(glow,u).rgb*k;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.14);c=mix(c,c*c*(3.-2.*c),.22);c*=mix(vec3(.96,.99,1.05),vec3(1.04,1.,.95),smoothstep(.2,.8,l));gl_FragColor=vec4(c,1.);}');
const size = new THREE.Vector2(); let prev = performance.now(), slow = 0, bloom = true, night0 = null;
const under = renderer.render;
const pass = (m, target) => { quad.material = m; renderer.setRenderTarget(target); under(post, ortho); };
renderer.render = (s, c) => {
  if (c !== cam) return under(s, c);
  const now = performance.now(), raw = (now - prev) / 1000, dt = Math.min(raw, 0.05); prev = now;
  if (water) water.material.uniforms.time.value = now / 1000;
  mine.traverse((o) => o.material && lit(o.material));
  if (night0 === null) scene.traverse((o) => o.material && lit(o.material));
  night0 = night; const glow = night ? 1 : 0;
  done.forEach((m) => (m.emissiveIntensity = glow * 0.9)); houseGlass.forEach((m) => (m.emissiveIntensity = glow * 0.7)); bulb.emissiveIntensity = glow * 2;
  const v = Math.abs(train.v), z = -train.s, run = !window.paused;
  emit(sparks, run ? dt : 0, train.brake > 2 && v > 3, 0.45, () => ({ x: Math.random() < 0.5 ? -0.9 : 0.9, y: 0.35, z: z + rnd(-9, 70), vx: rnd(-1.5, 1.5), vy: rnd(0.5, 2.5), vz: rnd(2, 7) }), 12);
  emit(smoke, run ? dt : 0, train.mass === 900000, 2.5, () => ({ x: rnd(-0.3, 0.3), y: 4.3, z: z - 4 + rnd(-1, 1), vx: rnd(-0.4, 0.4), vy: rnd(1, 2), vz: v * 0.4 }), 0);
  // turn bloom off on phones that cannot keep up
  if (run && bloom && now > 25000) { slow = raw > 0.055 ? slow + raw : Math.max(0, slow - raw); if (slow > 4) bloom = false; }
  if (!bloom || window.noBloom) { renderer.setRenderTarget(null); return under(s, c); }
  renderer.getDrawingBufferSize(size);
  if (full.width !== size.x || full.height !== size.y) { full.setSize(size.x, size.y); a.setSize(size.x >> 2, size.y >> 2); b.setSize(size.x >> 2, size.y >> 2); }
  renderer.setRenderTarget(full); under(s, c);
  blur.uniforms.t.value = full.texture; blur.uniforms.cut.value = night ? 0.6 : 0.95; blur.uniforms.d.value.set(5 / size.x, 0); pass(blur, b);
  blur.uniforms.t.value = b.texture; blur.uniforms.cut.value = 0; blur.uniforms.d.value.set(0, 5 / size.y); pass(blur, a);
  grade.uniforms.t.value = full.texture; grade.uniforms.k.value = night ? 1.1 : 0.3; grade.uniforms.mb.value = Math.min(Math.abs(train.v) / 40, 1) * 0.045; pass(grade, null);
};
const css = document.createElement('style'); css.textContent = 'body>canvas:first-child{filter:none!important}'; document.head.append(css);
})();
