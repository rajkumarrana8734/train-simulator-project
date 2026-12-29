F='/mnt/user-data/outputs/western-line-train-sim.html'
R=[("const TRAINS = {\n  'Vande Bharat'","const TRAINS = {\n  'WAP-7': [123000, 4500000, (g) => { const h = new THREE.Group(); h.name = 'wap7-holder'; electric(h, 0xe9e6dc, 0xc0392b); g.add(h); }],\n  'Vande Bharat'"),
("200000: [80, 2, 3] };","200000: [80, 2, 3], 123000: [140, 1.5, 1] };"),
("200000: 'metro' };","200000: 'metro', 123000: 'raj' };"),
("raj: ['राजधानी एक्सप्रेस', 'Rajdhani Express']","raj: ['रेलगाड़ी', 'the train']"),
("function join(group) {","function join(group) {\n  if (train.mass === 123000 || group.userData.train === false) return;"),
("const [eyeY, eyeZ] = EYE[train.mass] || EYE[1200000];","const mark = train.mass === 123000 && mine.getObjectByName('CabEye'), [eyeY, eyeZ] = mark ? [mark.position.y, mark.position.z] : EYE[train.mass] || EYE[1200000];"),
("const a = ext.a, b = ext.b, mid = a + 18;","const a = ext.a, b = ext.b, c0 = (a + b) / 2, mid = Math.min(a + 18, c0);"),
("V(0, 2.5, b - 14)","V(0, 2.5, Math.max(b - 14, c0))"),("V(0, 2.5, a + 8)","V(0, 2.5, Math.min(a + 8, c0))"),
("SHOTS.map(([n]) => `<option>${n}</option>`).join('')","'<option>WAP-7</option>' + SHOTS.map(([n]) => `<option>${n}</option>`).join('')")]
srcs={'v2':'v2.js','adv':'adv.js','voice':'voice.js','v3':'v3.js','cam':'camera.js','intro':'intro.js','F':F}
text={k:open(f).read() for k,f in srcs.items()}
# the Rajdhani name is only renamed for the light engine
R[3]=("window.trainName = (i) => NAMES[KEY[train.mass] || 'raj'][i];","window.trainName = (i) => (train.mass === 123000 ? ['डब्ल्यू ए पी सात इंजन', 'WAP-7 locomotive'] : NAMES[KEY[train.mass] || 'raj'])[i];")
for a,b in R:
    if a not in text['F']: print('MISSING',a[:60])
    for k in text: text[k]=text[k].replace(a,b)
for k,f in srcs.items(): open(f,'w').write(text[k])
h=text['F']
L='https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'
h=h.replace('</body>','<script src="%s"></script>\n<script>'%L+open('wap7-asset.js').read()+'</script>\n<script>\n'+open('track.js').read()+'</script>\n<script>\n'+open('wap7.js').read()+'</script>\n</body>'); open(F,'w').write(h)
i=open('index.html').read()
if 'wap7.js' not in i: open('index.html','w').write(i.replace('<script src="camera.js"></script>','<script src="camera.js"></script>\n<script src="%s"></script>\n<script src="wap7-asset.js"></script>\n<script src="track.js"></script>\n<script src="wap7.js"></script>'%L))
print(len(h.encode()), 'bytes')
