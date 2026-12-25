const $ = id => document.getElementById(id);

// Templates: [name, top colour, bottom colour, text colour, accent, big art, border art]
const T = [
 ['Classic','#b3122f','#5c0717','#fff','#ffd879','🎄','🎁'],
 ['Snowy night','#14285a','#060d24','#fff','#bfe0ff','⛄','❄️'],
 ['Golden luxury','#2a2110','#0d0a04','#f8e7b0','#f4c35a','🔔','✨'],
 ['Cute cartoon','#ffd6e5','#bfeaff','#3a2352','#c2185b','🦌','🍭'],
 ['Minimal','#ffffff','#eef3ef','#173b2f','#b3122f','🎄','·'],
 ['Family','#1f6b45','#0c3522','#fff','#ffe08a','👨‍👩‍👧‍👦','🏠'],
 ['Friends','#6a2c91','#2b0f4a','#fff','#ffd23f','🥳','🎈'],
 ['Santa','#d7263d','#8c0f22','#fff','#fff1b8','🎅','🎁'],
 ['Winter forest','#d9f1f4','#8fc3cc','#0f3440','#8c0f22','🌲','❄️'],
 ['Starry wish','#090b2b','#3b1d5e','#fff','#ffe66d','🌟','⭐'],
 ['Sweet treats','#fff1d6','#f3c98b','#4a2408','#a3152f','🍰','🍪'],
 ['With love','#ff8fa3','#c9184a','#fff','#fff0c2','💝','❤️']
];

const WISHES = [
 'Happy Christmas! Wishing you a day full of joy, love and laughter.',
 'Merry Christmas and a very Happy New Year!',
 'Warmest wishes to you and your family this Christmas.',
 'Hope your Christmas is cosy, merry and bright.',
 'Sending you lots of love this festive season.',
 'Have a cracking Christmas, mate! See you in the New Year.'
];

// Card data lives after # in the link
const params = new URLSearchParams(location.hash.slice(1));
const isReceived = params.has('s');
let tpl = Math.min(T.length - 1, Math.max(0, parseInt(params.get('t'), 10) || 0));

/* ---------- Card drawing ---------- */
function wrap(c, text, width) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? line + ' ' + word : word;
    if (c.measureText(next).width <= width) { line = next; continue; }
    if (line) lines.push(line);
    line = '';
    // Break very long words without splitting Hindi matras where supported
    const parts = window.Intl && Intl.Segmenter
      ? [...new Intl.Segmenter().segment(word)].map(x => x.segment) : Array.from(word);
    for (const ch of parts) {
      if (c.measureText(line + ch).width > width) { lines.push(line); line = ''; }
      line += ch;
    }
  }
  return lines.concat(line);
}

function draw(canvas, data) {
  const c = canvas.getContext('2d');
  const [, top, bottom, ink, accent, art, deco] = T[data.t];
  const g = c.createLinearGradient(0, 0, 0, 1350);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1350);
  c.strokeStyle = accent; c.lineWidth = 6; c.strokeRect(40, 40, 1000, 1270);
  c.textAlign = 'center'; c.textBaseline = 'middle';

  const text = (str, y, size, colour, font = 'Mukta') => {
    c.fillStyle = colour; c.font = `${size}px ${font}, sans-serif`;
    c.fillText(str, 540, y, 920);
  };
  c.font = '52px sans-serif'; c.fillStyle = accent;
  [[110,110],[970,110],[110,1240],[970,1240],[540,1240]].forEach(([x,y]) => c.fillText(deco, x, y));

  text(art, 270, 220, ink, 'sans-serif');
  text('Merry Christmas', 500, 105, accent, "'Yatra One'");
  if (data.r) text('Dear ' + data.r + ',', 630, 52, ink);

  let size = 60, lines;
  do { c.font = `${size}px Mukta, sans-serif`; lines = wrap(c, data.m, 860); size -= 2; }
  while (lines.length * size * 1.5 > 340 && size > 28);
  lines.forEach((l, i) => text(l, 870 + (i - (lines.length - 1) / 2) * size * 1.5, size, ink));

  if (data.s) text('— ' + data.s, 1130, 58, accent);
}

/* ---------- Card maker ---------- */
const current = () => ({ s: $('from').value.trim(), r: $('to').value.trim(), m: $('msg').value.trim() || WISHES[0], t: tpl });
const render = () => draw($('preview'), current());
const link = () => location.href.split('#')[0] + '#' + new URLSearchParams(current());
const say = m => { $('status').textContent = m; };

T.forEach((t, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = t[5]; b.title = t[0];
  b.setAttribute('aria-label', t[0]);
  b.setAttribute('aria-pressed', i === 0);
  b.style.background = t[1];
  b.onclick = () => {
    tpl = i;
    [...$('templates').children].forEach((x, j) => x.setAttribute('aria-pressed', i === j));
    render();
  };
  $('templates').append(b);
});
WISHES.forEach(w => $('ready').add(new Option(w, w)));
$('msg').value = WISHES[0];
$('ready').onchange = e => { $('msg').value = e.target.value; render(); };
['from', 'to', 'msg'].forEach(id => $(id).oninput = render);

function ready() {
  if (!current().s) { say('Please enter your name first.'); $('from').focus(); return false; }
  if (location.protocol === 'file:') say('The link will only work for others once the website is published.');
  else say('');
  return true;
}
const message = () => `${current().s} has sent you a Christmas wish 🎄`;

$('wa').onclick = () => ready() && window.open('https://wa.me/?text=' + encodeURIComponent(message() + '\n' + link()), '_blank');
async function copy() {
  try { await navigator.clipboard.writeText(link()); say('Link copied.'); }
  catch { prompt('Copy this link:', link()); }
}
$('copy').onclick = () => ready() && copy();
$('share').onclick = () => {
  if (!ready()) return;
  if (navigator.share) navigator.share({ text: message(), url: link() }).catch(() => {});
  else copy();
};
$('save').onclick = () => ready() && $('preview').toBlob(blob => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'christmas-card.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

/* ---------- Navigation ---------- */
function go(page) {
  ['home', 'cards', 'games'].forEach(p => $(p).hidden = p !== page);
  document.querySelectorAll('nav button').forEach(b =>
    b.setAttribute('aria-current', b.dataset.go === page ? 'page' : 'false'));
  scrollTo(0, 0);
}
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));

/* ---------- Received card ---------- */
const incoming = isReceived && {
  s: (params.get('s') || '').slice(0, 30), r: (params.get('r') || '').slice(0, 30),
  m: (params.get('m') || WISHES[0]).slice(0, 180), t: tpl
};
if (incoming) {
  $('greet').textContent = `${incoming.s} wishes you a Merry Christmas`;
  $('tree').hidden = true; $('sub').hidden = true; $('received').hidden = false;
  tpl = 0; // new card starts fresh
}
function renderAll() { if (incoming) draw($('received'), incoming); render(); }
go('home'); renderAll();
// Redraw once web fonts arrive
if (document.fonts) Promise.all([
  document.fonts.load('60px Mukta', 'Merry Christmas'), document.fonts.load('100px "Yatra One"')
]).then(renderAll, renderAll);
// Opening another wish link in the same tab
addEventListener('hashchange', () => location.reload());

/* ---------- Snow ---------- */
const snow = $('snow'), sc = snow.getContext('2d');
const flakes = Array.from({ length: 50 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.5 }));
function fit() { snow.width = innerWidth; snow.height = innerHeight; }
addEventListener('resize', fit); fit();
(function fall() {
  sc.clearRect(0, 0, snow.width, snow.height);
  sc.fillStyle = 'rgba(255,255,255,.8)';
  for (const f of flakes) {
    f.y = (f.y + f.r * 0.0005) % 1;
    sc.beginPath(); sc.arc(f.x * snow.width, f.y * snow.height, f.r, 0, 7); sc.fill();
  }
  requestAnimationFrame(fall);
})();

/* ---------- Music: public-domain carols, synthesised bells ---------- */
let audio, timer, step = 0, muted = false;
const N = { G4:392, A4:440, B4:494, C5:523, D5:587, E5:659, F5:698, Fs5:740, G5:784 };
// [note, beats]: Jingle Bells, then We Wish You a Merry Christmas
const tune = (
 'E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 ' +
 'F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 E5 1 D5 1 D5 1 E5 1 D5 2 G5 2 ' +
 'G4 1 C5 1 C5 .5 D5 .5 C5 .5 B4 .5 A4 1 A4 1 A4 1 D5 1 D5 .5 E5 .5 D5 .5 C5 .5 B4 1 G4 1 G4 1 ' +
 'E5 1 E5 .5 F5 .5 E5 .5 D5 .5 C5 1 A4 1 G4 .5 G4 .5 A4 1 D5 1 B4 1 C5 3'
).split(' ');
function bell(freq, len, vol) {
  [[1, 1], [2, .3], [3, .1]].forEach(([mult, level]) => {
    const o = audio.createOscillator(), v = audio.createGain(), now = audio.currentTime;
    o.frequency.value = freq * mult;
    v.gain.setValueAtTime(0.001, now);
    v.gain.exponentialRampToValueAtTime(vol * level, now + .02);
    v.gain.exponentialRampToValueAtTime(0.001, now + len);
    o.connect(v).connect(audio.destination);
    o.start(now); o.stop(now + len);
  });
}
function play() {
  const freq = N[tune[step]], beats = Number(tune[step + 1]);
  step = (step + 2) % tune.length;
  bell(freq, beats * .32 + .5, .12);
  bell(freq / 2, beats * .32 + .3, .04);
  timer = setTimeout(play, beats * 320);
}
function start() {
  if (timer) return;
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  audio.resume(); play();
  $('sound').textContent = '🔊 Music';
}
$('sound').onclick = () => {
  if (!timer) { muted = false; start(); return; }
  clearTimeout(timer); timer = null; muted = true;
  $('sound').textContent = '🔇 Music';
};
// Phones block autoplay, so music begins on the visitor's first tap
addEventListener('click', e => { if (!muted && e.target !== $('sound')) start(); });
