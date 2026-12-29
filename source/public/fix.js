// Every button confirms what it did
for (const [name, msg] of [['Night', () => (night ? 'Night mode' : 'Day mode')], ['Rain', () => (rain.visible ? 'Rain on' : 'Rain off')],
  ['Light', () => (head.intensity ? 'Headlight on' : 'Headlight off')], ['Reverser', () => (train.v ? 'Stop the train first' : train.dir > 0 ? 'Forward' : 'Reverse')],
  ['Camera', () => 'Camera: ' + views[view]], ['STOP', () => (train.emergency ? 'Emergency brake applied' : train.v ? 'Wait for the train to stop' : 'Emergency brake released')]]) {
  const b = document.querySelector(`[aria-label=${name}]`), old = b.onclick;
  b.onclick = (e) => { old.call(b, e); setTimeout(() => say(msg()), 30); };
}
