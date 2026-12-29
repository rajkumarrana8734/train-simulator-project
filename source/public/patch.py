import re
F='/mnt/user-data/outputs/western-line-train-sim.html'
def cut(s,a,b):
    i=s.find(a); j=s.find(b,i); return s[:i]+s[j:] if i>=0 and j>i else s
for f in ['game.js','cab.js','real.js','v2.js','people.js','look.js',F]:
    s=open(f).read()
    s=cut(s,'// Drag anywhere on the view','// Cloudy sky')                         # old rotate code
    s=re.sub(r"\n\s*if \(view === 0\) cam\.setViewOffset\(.*\n\s*else cam\.clearViewOffset\(\);",'',s)
    s=re.sub(r"\n\s*if \(now < until\) \{ c\.position\.set\(.*",'',s)              # old door camera
    s=re.sub(r"\n\s*c\.position\.set\(0\.12 \+ sway.*c\.updateMatrixWorld\(\); \}",' }',s)
    s=s.replace("if (view === 0) {\n    const top = H * 0.1","if (false) {\n    const top = H * 0.1") # flat 2D cab
    s=s.replace("][view];\n  const look","][view] || V(10, 8, z + 30);\n  const look").replace("][view];\n  cam.position","][view] || V(0, 3, z);\n  cam.position")
    s=s.replace("side * 1.56, 2.45","side * 1.585, 2.45")                           # flickering windows
    if f==F: s=s.replace('</body>','<script>\n'+open('camera.js').read()+'</script>\n</body>')
    open(f,'w').write(s)
i=open('index.html').read()
if 'camera.js' not in i: open('index.html','w').write(i.replace('<script src="voice.js"></script>','<script src="voice.js"></script>\n<script src="camera.js"></script>'))
