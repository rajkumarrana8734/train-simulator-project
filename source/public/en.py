F='/mnt/user-data/outputs/western-line-train-sim.html'
R=[# sounds: per-train clips replace the shared ones
("for (const k of ['slow', 'fast', 'brake', 'horn', 'vbhorn', 'vbrun'])","for (const k of ['brake'])"),
("set('slow', on * (1 - fast)); set('fast', on * fast * (vb() ? 0.4 : 1)); set('vbrun', vb() ? on * 0.8 : 0);",""),
("tone = (f) => { if (f === 311) shot(vb() ? 'vbhorn' : 'horn'); };",""),
# announcements: Hindi then English, with the train name
("function announce(text) {","function announce(text, en) {\n  say('📢 ' + en);"),
("if (!window.speechSynthesis) return say('Is phone mein awaaz wali announcement nahi hai');","if (!window.speechSynthesis) return;"),
("speechSynthesis.speak(u);","speechSynthesis.speak(u);\n  const e = new SpeechSynthesisUtterance('Attention please. ' + en); e.lang = 'en-IN'; e.rate = 0.9; speechSynthesis.speak(e);"),
("announce(train.v && n >= 0 ? `अगला स्टेशन ${HI[n]} है।` : `यह ${HI[nearest()]} स्टेशन है। कृपया सावधानी से चढ़ें और उतरें।`);",
 "if (train.v && n >= 0) announce(`${window.trainName(0)} का अगला स्टेशन ${HI[n]} है।`, `The next station for ${window.trainName(1)} is ${Rail.STATIONS[n][0]}.`); else announce(`${window.trainName(0)} ${HI[nearest()]} स्टेशन पर है। कृपया सावधानी से चढ़ें और उतरें।`, `${window.trainName(1)} is at ${Rail.STATIONS[nearest()][0]}. Please board and alight carefully.`);"),
("announce(`कुछ ही देर में गाड़ी ${HI[i]} स्टेशन पहुँचेगी।`);","announce(`कुछ ही देर में ${window.trainName(0)} ${HI[i]} स्टेशन पहुँचेगी।`, `${window.trainName(1)} will arrive at ${Rail.STATIONS[i][0]} shortly.`);"),
("announce(`गाड़ी ${HI[nearest()]} स्टेशन से रवाना हो रही है।`);","announce(`${window.trainName(0)} ${HI[nearest()]} स्टेशन से रवाना हो रही है।`, `${window.trainName(1)} is departing from ${Rail.STATIONS[nearest()][0]}.`);"),
# English text
("Kahan se","From"),("Kahan tak","To"),("Chalo ▶","Start ▶"),
("Power lever upar karo, train chalegi","Push the Power lever up to move"),("Station par rukkar 🚪 se darwaze kholo","Stop at a station, then open the doors with 🚪"),("🚆 se train badlo","Change trains with 🚆"),("Screen par ungli ghumakar camera ghumao","Drag the screen to turn the camera"),
("'Raat ho gayi' : 'Din ho gaya'","'Night mode' : 'Day mode'"),("'Baarish chalu' : 'Baarish band'","'Rain on' : 'Rain off'"),("'Headlight chalu' : 'Headlight band'","'Headlight on' : 'Headlight off'"),
("'Pehle train rokiye'","'Stop the train first'"),("'Aage (forward)' : 'Peeche (reverse)'","'Forward' : 'Reverse'"),("'Emergency brake lag gaya'","'Emergency brake applied'"),("'Train rukne dijiye'","'Wait for the train to stop'"),("'Emergency brake hata'","'Emergency brake released'"),
("Train badalne ke liye pehle rukiye","Stop before changing trains"),("Darwaze kholne ke liye train rokiye","Stop the train to open the doors"),("'Darwaze khul rahe hain' : 'Darwaze band'","'Doors opening' : 'Doors closed'"),
("yatra shubh ho","have a safe journey"),("🔴 Ruko","🔴 Stop"),("🟡 Dheere","🟡 Caution"),("🟢 Chalo","🟢 Proceed"),("Laal signal paar kiya!","You passed a red signal!"),
("'brake lagaiye!' : 'speed kam kijiye'","'apply the brake!' : 'slow down'"),("Smooth chalane ke liye graphics: ","Graphics lowered for smooth play: "),("Graphics ruk gayi: page reload karein","Graphics stopped: please reload the page")]
srcs=['v3.js','intro.js','fix.js','v2.js','adv.js','long.js','perf.js',F]
text={f:open(f).read() for f in srcs}
for a,b in R:
    if not any(a in t for t in text.values()): print('MISSING',a[:50])
    for f in srcs: text[f]=text[f].replace(a,b)
text[F]=text[F].replace('</body>','<script>'+open('sounds3.js').read()+'</script>\n<script>\n'+open('voice.js').read()+'</script>\n</body>')
for f in srcs: open(f,'w').write(text[f])
i=open('index.html').read()
if 'voice.js' not in i: open('index.html','w').write(i.replace('<script src="perf.js"></script>','<script src="perf.js"></script>\n<script src="sounds3.js"></script>\n<script src="voice.js"></script>'))
