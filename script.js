{
const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');

/* Opening story: 227 dots move through four layouts as the page scrolls. */
const cv = $('cv'), c = cv.getContext('2d');
const groups = [38,34,31,28,26,22,19,16,13];            // illustrative split, adds up to 227
const own = groups.flatMap((n, g) => Array.from({length: n}, (_, k) => [g, k]));
let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
const seed = own.map(() => [rnd(), rnd(), rnd()]);
const INK = [29,29,31], BLUE = [0,102,204];
let W, H, r, pts = [], hubs = [];

const layout = () => {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d,0,0,d,0,0);
  const m = W <= 760, cw = Math.min(W, 1080), edge = (W - cw) / 2;
  const x0 = m ? 24 : edge + cw * .53, x1 = m ? W - 24 : W - edge - 40, y0 = m ? 76 : H * .18, y1 = m ? H * .43 : H * .82;
  const w = x1 - x0, h = y1 - y0, col = m ? 19 : 15, rows = Math.ceil(own.length / col), bw = w / 9, st = Math.min((bw - 6) / 2, h / 19);
  r = m ? 2.8 : Math.min(5, w / 95);
  hubs = groups.map((_, g) => [x0 + w * (.17 + .33 * (g % 3)), y0 + h * (.17 + .33 * Math.floor(g / 3))]);
  pts = own.map(([g, k], i) => {
    const a = k * 2.4, q = Math.sqrt(k + 1.5) * r * 1.8;
    return [
      [x0 + seed[i][0] * w, y0 + seed[i][1] * h],
      [x0 + (i % col + .5) * w / col, y0 + (Math.floor(i / col) + .5) * h / rows],
      [hubs[g][0] + Math.cos(a) * q, hubs[g][1] + Math.sin(a) * q],
      [x0 + g * bw + (k % 2 + .5) * st, y1 - (Math.floor(k / 2) + .5) * st]
    ];
  });
};
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const draw = t => {
  const p = Math.min(3, Math.max(0, scrollY / innerHeight)), i = Math.min(2, Math.floor(p));
  let f = Math.min(1, Math.max(0, (p - i - .15) / .7)); if (still) f = f > .5 ? 1 : 0;
  const q = i + f, line = Math.max(0, 1 - Math.abs(q - 2) * 2);
  c.clearRect(0, 0, W, H);
  if (line) { c.strokeStyle = `rgba(0,0,0,${.16 * line})`; c.lineWidth = 1; for (const h of hubs) { c.beginPath(); c.moveTo(...hubs[4]); c.lineTo(...h); c.stroke(); } }
  pts.forEach((o, j) => {
    const e = ease(Math.min(1, Math.max(0, f * 1.4 - seed[j][2] * .4))), a = o[i], b = o[i + 1], drift = still ? 0 : Math.max(0, 1 - q) * 7;
    const x = a[0] + (b[0] - a[0]) * e + Math.sin(t / 1600 + j) * drift, y = a[1] + (b[1] - a[1]) * e + Math.cos(t / 1900 + j * 2) * drift;
    const mix = seed[j][0] < .13 && i === 2 ? e : 0;
    c.fillStyle = `rgb(${INK.map((v, n) => v + (BLUE[n] - v) * mix | 0)})`;
    c.globalAlpha = i === 0 ? .18 + .82 * Math.max(e, seed[j][2] ** 2) : 1 - (i === 2 && !(seed[j][0] < .13) ? .72 * e : 0);
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  });
  c.globalAlpha = 1;
};
layout(); draw(0);
const ro = new ResizeObserver(() => { layout(); draw(0); }); ro.observe(cv);
const loop = t => { if (scrollY < innerHeight * 4) draw(t); requestAnimationFrame(loop); };
requestAnimationFrame(loop);

/* Budget example: [heading, explanation, bars as [label, value, highlighted]] */
const steps = [
  ['Maintenance is 24% over budget', 'Budget tracking compares actual expense with the approved budget each month and flags any material variance.', [['Budget', 100], ['Actual', 124, 1]]],
  ['Repairs explain most of the gap', 'Breaking the 24-point variance into cost drivers shows materials and labour close to plan. Repairs account for 17 of it.', [['Materials', 3], ['Labour', 4], ['Repairs', 17, 1]]],
  ['One fault keeps coming back', 'Job records trace most repair cost to repeat failures on the same equipment. The root cause is the lack of preventive maintenance.', [['Repeat repairs', 13, 1], ['One-off repairs', 4]]],
  ['Move to preventive maintenance', 'I recommend a preventive maintenance SOP with an approval step for repeat repairs, then track the next cycle to confirm the variance closes.', [['Budget', 100], ['Before', 124], ['After', 103, 1]]]
];
const tabs = [...$('tabs').children];
const show = n => {
  const [title, text, bars] = steps[n], max = Math.max(...bars.map(b => b[1]));
  tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  $('ct').textContent = title; $('cp').textContent = text;
  $('bars').innerHTML = bars.map(([l, v, hot]) => `<div class="bar${hot ? ' hot' : ''}"><div><span>${l}</span><b>${v}</b></div><i style="width:${v / max * 100}%"></i></div>`).join('');
};
tabs.forEach((b, i) => b.onclick = () => show(i)); show(0);

const rise = document.querySelectorAll('main h2, .list, .card, .nums, .shots, .facts');
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), {threshold: .05});
rise.forEach(e => { e.classList.add('rise'); io.observe(e); });

document.querySelectorAll('.shot').forEach(b => b.onclick = () => {
  const i = b.querySelector('img'); Object.assign($('dlg').querySelector('img'), {src: i.src, alt: i.alt}); $('dlg').showModal();
});
$('dlg').onclick = () => $('dlg').close();
$('copy').onclick = async e => {
  try { await navigator.clipboard.writeText('pnebhan@gmail.com'); e.target.textContent = 'Copied'; }
  catch { e.target.textContent = 'Select the address above'; }
};
}
