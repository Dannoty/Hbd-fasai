const $ = s => document.querySelector(s);
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };

document.querySelectorAll('.name').forEach(n => n.textContent = CONFIG.name);
CONFIG.letter.forEach(t => $('#letter').append(el('p', t)));
$('#letter').append(el('p', CONFIG.from, 'sign'));
CONFIG.photos.forEach(p => {
  const f = el('figure'), i = el('img');
  i.src = p.src; i.alt = p.caption || 'รูปของเรา';
  f.append(i, el('figcaption', p.caption));
  $('#photos').append(f); $('#photos').hidden = false;
});

/* คูปอง (จำไว้ในเครื่องว่าใบไหนใช้แล้ว) */
let used = [];
try { used = JSON.parse(localStorage.getItem('bd-coupons')) || []; } catch (e) {}
CONFIG.coupons.forEach(text => {
  const b = el('button', '', 'coupon'), state = el('span', '', 'state');
  const paint = () => { const on = used.includes(text); b.setAttribute('aria-pressed', on); state.textContent = on ? 'ใช้แล้ว' : 'ใช้ได้'; };
  b.append(el('span', text), state); paint();
  b.onclick = () => {
    used = used.includes(text) ? used.filter(t => t !== text) : used.concat(text);
    try { localStorage.setItem('bd-coupons', JSON.stringify(used)); } catch (e) {}
    paint();
  };
  $('#coupons').append(b);
});

/* เทียน */
const candles = [...document.querySelectorAll('.candle')];
const colors = ['#cf2f55', '#5d9c6b', '#ff8fa5'];
candles.forEach((c, i) => {
  c.innerHTML = `<rect x="-21" y="40" width="42" height="86" fill="transparent"/>
    <rect x="-7" y="80" width="14" height="44" rx="4" fill="${colors[i]}" stroke="#5b2838" stroke-width="3"/>
    <path d="M-6 94L6 88M-6 110L6 104" stroke="#fffaf5" stroke-width="3"/>
    <path d="M0 80V72" stroke="#5b2838" stroke-width="3"/>
    <g class="flame"><path d="M0 47C10 58 12 74 0 74C-12 74-10 58 0 47Z" fill="#ffcf5c" stroke="#e8772e" stroke-width="3"/></g>
    <g class="smoke" fill="#a98b94"><circle cx="0" cy="66" r="5"/><circle cx="6" cy="54" r="4"/></g>`;
  c.onclick = () => blowOut(c);
  c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); blowOut(c); } };
});

function blowOut(c) {
  if (c.classList.contains('out')) return;
  c.classList.add('out');
  if (candles.every(x => x.classList.contains('out'))) {
    $('#hint').textContent = 'เย้! ขอให้คำอธิษฐานเป็นจริงนะ';
    $('#blow').hidden = true; $('#read').hidden = false;
    confetti(160);
  }
}
$('#blow').onclick = () => candles.forEach((c, i) => setTimeout(() => blowOut(c), i * 180));

/* เพลง Happy Birthday สังเคราะห์ในเบราว์เซอร์ */
let ctx, master, songTimer;
const N = { G4:392, A4:440, B4:493.9, C5:523.3, D5:587.3, E5:659.3, F5:698.5, G5:784 };
const SONG = ("G4 .75,G4 .25,A4 1,G4 1,C5 1,B4 2,G4 .75,G4 .25,A4 1,G4 1,D5 1,C5 2," +
  "G4 .75,G4 .25,G5 1,E5 1,C5 1,B4 1,A4 1.5,F5 .75,F5 .25,E5 1,C5 1,D5 1,C5 2").split(',').map(s => s.split(' '));
function stopSong() { clearTimeout(songTimer); if (master) { master.disconnect(); master = null; } $('#music').textContent = 'เล่นเพลง'; }
function playSong() {
  stopSong();
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = ctx || new AC(); ctx.resume();
  master = ctx.createGain(); master.gain.value = .22; master.connect(ctx.destination);
  let t = ctx.currentTime + .15; const beat = .48;
  SONG.forEach(([note, len]) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), d = len * beat;
    o.type = 'triangle'; o.frequency.value = N[note];
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1, t + .02);
    g.gain.exponentialRampToValueAtTime(.001, t + d + .12);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .15); t += d;
  });
  $('#music').textContent = 'ปิดเพลง';
  songTimer = setTimeout(stopSong, (t - ctx.currentTime + .3) * 1000);
}
$('#music').onclick = () => master ? stopSong() : playSong();

/* พลุกระดาษรูปหัวใจ */
const cv = $('#fx'), g2 = cv.getContext('2d');
let bits = [], running = false;
function confetti(n) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const d = devicePixelRatio || 1;
  cv.width = innerWidth * d; cv.height = innerHeight * d; g2.setTransform(d, 0, 0, d, 0, 0);
  const pal = ['#cf2f55', '#ff8fa5', '#ffcf5c', '#5d9c6b', '#fffaf5'];
  for (let i = 0; i < n; i++) bits.push({
    x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * .8,
    vy: 2 + Math.random() * 3, vx: Math.random() * 2 - 1, r: Math.random() * 6,
    s: 6 + Math.random() * 8, c: pal[i % pal.length], heart: i % 2 === 0 });
  if (!running) { running = true; requestAnimationFrame(tick); }
}
function tick() {
  g2.clearRect(0, 0, innerWidth, innerHeight);
  bits = bits.filter(b => b.y < innerHeight + 30);
  bits.forEach(b => {
    b.x += b.vx; b.y += b.vy; b.r += .05;
    g2.save(); g2.translate(b.x, b.y); g2.rotate(Math.sin(b.r) * .8); g2.fillStyle = b.c;
    const s = b.s;
    if (b.heart) {
      g2.beginPath(); g2.moveTo(0, s * .9);
      g2.bezierCurveTo(-s * 1.4, 0, -s * .7, -s, 0, -s * .3);
      g2.bezierCurveTo(s * .7, -s, s * 1.4, 0, 0, s * .9); g2.fill();
    } else g2.fillRect(-s / 2, -s / 4, s, s / 2);
    g2.restore();
  });
  if (bits.length) requestAnimationFrame(tick); else running = false;
}

/* เปลี่ยนฉาก */
function show(id) {
  document.querySelectorAll('.scene').forEach(s => s.hidden = s.id !== id);
  scrollTo(0, 0);
  const h = $('#' + id + ' h2'); if (h) h.focus({ preventScroll: true });
}
let opening = false;
$('#gift').onclick = () => {
  if (opening) return; opening = true;
  $('#gift').classList.add('open'); confetti(60);
  $('#music').hidden = false; playSong();
  setTimeout(() => show('s-cake'), 900);
};
$('#read').onclick = () => { show('s-letter'); confetti(90); };
$('#again').onclick = () => {
  stopSong(); $('#music').hidden = true; opening = false;
  $('#gift').classList.remove('open');
  candles.forEach(c => c.classList.remove('out'));
  $('#hint').textContent = 'หลับตาอธิษฐาน แล้วแตะเทียนเพื่อเป่านะ';
  $('#blow').hidden = false; $('#read').hidden = true;
  show('s-gift');
};
