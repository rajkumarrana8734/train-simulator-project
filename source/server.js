import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import './public/physics.js';

const { JWT_SECRET, MONGO_URI, PORT = 3000 } = process.env;
if (!JWT_SECRET || JWT_SECRET.length < 32 || !MONGO_URI) throw new Error('Set MONGO_URI and a JWT_SECRET of 32+ characters in .env');

const User = mongoose.model('User', new mongoose.Schema({
  name: { type: String, unique: true, required: true },
  hash: { type: String, required: true },
  fails: { type: Number, default: 0 },
  lockUntil: { type: Date, default: new Date(0) },
}));

const app = express();
app.use(helmet({ contentSecurityPolicy: { directives: {
  scriptSrc: ["'self'", 'https://cdnjs.cloudflare.com'],
  upgradeInsecureRequests: null,
} } }));
app.use(express.json({ limit: '2kb' }));
app.use(express.static('public'));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }));

const valid = (b) => typeof b?.name === 'string' && /^\w{3,16}$/.test(b.name)
  && typeof b.password === 'string' && b.password.length >= 10 && Buffer.byteLength(b.password) <= 72;
const sign = (u) => jwt.sign({ name: u.name }, JWT_SECRET, { expiresIn: '2h', algorithm: 'HS256' });
const dummy = bcrypt.hashSync(crypto.randomUUID(), 12);

app.post('/api/register', async (req, res, next) => {
  try {
    if (!valid(req.body)) return res.status(400).json({ error: 'Name: 3-16 letters or numbers. Password: 10+ characters.' });
    const u = await User.create({ name: req.body.name, hash: await bcrypt.hash(req.body.password, 12) });
    res.json({ token: sign(u) });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ error: 'That name is taken.' });
    next(e);
  }
});

app.post('/api/login', async (req, res, next) => {
  try {
    const fail = () => res.status(401).json({ error: 'Login failed. Check details or wait 15 minutes.' });
    if (!valid(req.body)) return fail();
    const u = await User.findOne({ name: req.body.name });
    const ok = await bcrypt.compare(req.body.password, u?.hash ?? dummy);
    if (!u || u.lockUntil > new Date()) return fail();
    if (!ok) {
      u.fails += 1;
      if (u.fails >= 5) { u.fails = 0; u.lockUntil = new Date(Date.now() + 900000); }
      await u.save();
      return fail();
    }
    u.fails = 0; await u.save();
    res.json({ token: sign(u) });
  } catch (e) { next(e); }
});
app.use((err, req, res, next) => { console.error(err); res.status(err.status || 500).json({ error: 'Request failed.' }); });

const http = createServer(app);
const io = new Server(http, { maxHttpBufferSize: 1024 });
const rooms = new Map();

io.use((socket, next) => {
  try {
    socket.data.name = jwt.verify(socket.handshake.auth?.token, JWT_SECRET, { algorithms: ['HS256'] }).name;
    next();
  } catch { next(new Error('Please log in again.')); }
});

io.on('connection', (socket) => {
  let room = null, count = 0, since = Date.now();
  socket.use((packet, next) => {
    if (Date.now() - since > 1000) { since = Date.now(); count = 0; }
    if (++count <= 20) next();
  });
  const leave = () => {
    if (!room) return;
    rooms.get(room)?.delete(socket.id);
    if (!rooms.get(room)?.size) rooms.delete(room);
    socket.leave(room); room = null;
  };
  const enter = (code, reply) => {
    leave(); room = code; socket.join(code);
    rooms.get(code).set(socket.id, { name: socket.data.name, ...Rail.newTrain() });
    reply({ code });
  };
  socket.on('create', (reply) => {
    if (typeof reply !== 'function') return;
    if (rooms.size >= 500) return reply({ error: 'Server is full.' });
    const code = crypto.randomBytes(5).toString('hex').toUpperCase();
    rooms.set(code, new Map());
    enter(code, reply);
  });
  socket.on('join', (code, reply) => {
    if (typeof reply !== 'function') return;
    const r = typeof code === 'string' && rooms.get(code);
    if (!r || r.size >= 8) return reply({ error: 'Room not found or full.' });
    enter(code, reply);
  });
  socket.on('control', (c) => {
    const t = rooms.get(room)?.get(socket.id);
    if (t) Rail.control(t, c);
  });
  socket.on('disconnect', leave);
});

setInterval(() => {
  for (const [code, players] of rooms) {
    for (const t of players.values()) Rail.step(t, 0.05);
    io.to(code).volatile.emit('state', [...players].map(([id, t]) => ({ id, ...t })));
  }
}, 50);

await mongoose.connect(MONGO_URI);
http.listen(PORT, () => console.log(`http://localhost:${PORT}`));
