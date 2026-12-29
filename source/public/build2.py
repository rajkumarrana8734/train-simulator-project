F='/mnt/user-data/outputs/western-line-train-sim.html'; h=open(F).read()
a="function human(sit) {\n  const g = new THREE.Group()"; assert a in h
h=h.replace("if (woman) { part(h.head, G.ball, hair","if (!window.HUMANS) window.HUMANS = [];\n  window.HUMANS.push(h);\n  if (woman) { part(h.head, G.ball, hair")
x="if (ac && buf[want] && playing !== want) { loop?.s.stop(); loop = play(want, 0, true); playing = want; }"; assert x in h
h=h.replace(x,"if (ac && playing !== want && (buf[want] || want === 'vb_run')) { loop?.s.stop(); loop = buf[want] ? play(want, 0, true) : null; playing = want; }")
s='<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/SkeletonUtils.js"></script>\n'
s+=''.join('<script>\n'+open(f).read()+'</script>\n' for f in ['env-asset.js','world.js','humans.js'])
h=h.replace('</body>',s+'</body>'); open(F,'w').write(h); print(len(h.encode()))
