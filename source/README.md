# Western Line train simulator
Offline: open public/index.html in a browser (internet needed for Three.js).

Full game with multiplayer (Node 20+ and MongoDB):
1. npm install
2. Copy .env.example to .env and set JWT_SECRET: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
3. npm start, then open http://localhost:3000

Keys: W/S power, D/A brake, R reverser, E emergency, H horn, C camera, L headlight, T day/night, Y rain.

Before going online: serve over HTTPS, enable MongoDB authentication, run npm audit.
