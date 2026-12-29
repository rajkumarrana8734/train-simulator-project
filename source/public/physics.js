(function (g) {
  const STATIONS = [['Mumbai Central', 0], ['Borivali', 1500], ['Vapi', 4000], ['Surat', 6000], ['Vadodara', 8800], ['Ahmedabad', 11600]];
  const newTrain = () => ({ s: 0, v: 0, throttle: 0, brake: 3, dir: 1, emergency: false, bp: 3.8 });
  function step(t, dt) {
    const mass = t.mass || 1200000;
    const target = t.emergency ? 0 : 5 - t.brake * 0.3;
    const rate = t.emergency ? 4 : 1.6;
    t.bp += Math.max(-rate * dt, Math.min(rate * dt, target - t.bp));
    const speed = Math.abs(t.v);
    const power = t.brake || t.emergency ? 0 : t.throttle / 8;
    const traction = power * Math.min(322000, (t.power || 4500000) / Math.max(speed, 1)) * t.dir * (t.boost || 1) * (t.vmax && speed * 3.6 >= t.vmax ? 0 : 1);
    const braking = ((5 - t.bp) / 5) * mass * 2.1 * (t.brakeK || 1);
    const drag = 15000 + 300 * speed + 12 * speed * speed;
    let v = t.v + (traction / mass) * dt;
    const loss = ((braking + drag) / mass) * dt;
    v = Math.abs(v) <= loss ? 0 : v - Math.sign(v) * loss;
    t.v = v;
    t.s += v * dt;
    if (t.s < -150 || t.s > 11700) { t.s = Math.max(-150, Math.min(11700, t.s)); t.v = 0; }
  }
  // Only accepts legal control values; position and speed can never be set by a client.
  function control(t, c) {
    if (!c || typeof c !== 'object') return;
    if (Number.isInteger(c.throttle) && c.throttle >= 0 && c.throttle <= 8) t.throttle = c.throttle;
    if (Number.isInteger(c.brake) && c.brake >= 0 && c.brake <= 5) t.brake = c.brake;
    if ((c.dir === 1 || c.dir === -1) && t.v === 0 && t.throttle === 0) t.dir = c.dir;
    if (typeof c.emergency === 'boolean' && (c.emergency || t.v === 0)) t.emergency = c.emergency;
  }
  g.Rail = { STATIONS, newTrain, step, control };
})(globalThis);
