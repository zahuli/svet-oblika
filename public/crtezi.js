/* INTERAKTIVNI CRTEŽI
   Svaki crtež je funkcija CRTEZI.ime(element, podešavanje) koja puni element.
   Za crteže s tačkama koje se povlače dovoljno je pozvati tabla(...). */
window.CRTEZI = {};
{
const C = window.CRTEZI, U = 40, W = 12, H = 8;               // tabla je 12 x 8 kvadratića
const p = (a) => `${a.x * U} ${a.y * U}`;
const rast = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const stegni = (v, a, b) => Math.max(a, Math.min(b, v));
const krak = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
const kvad = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const lin = (a, b, c = 'ln') => `<path d="M${p(a)}L${p(b)}" class="${c}"/>`;
const pravaKroz = (a, b, c) => { const k = 40 / rast(a, b); return lin(krak(a, b, -k), krak(a, b, k), c); };
const txt = (x, y, s, c = '') => `<text x="${x * U}" y="${y * U}" class="${c}">${s}</text>`;
const mreza = `<defs><pattern id="mr" width="${U}" height="${U}" patternUnits="userSpaceOnUse"><path d="M${U} 0H0V${U}" class="mr"/></pattern></defs><rect width="100%" height="100%" fill="url(#mr)"/>`;
const duzina = (d) => Number.isInteger(+d.toFixed(6)) ? `tačno ${Math.round(d)} cm` : `između ${Math.floor(d)} i ${Math.ceil(d)} cm`;
const strana = (n) => n + (n % 10 === 1 && n !== 11 ? ' strana' : n < 5 ? ' strane' : ' strana');

/* tabla: tacke = [{x,y,ime}], pomeri(T,i,x,y) menja T (vrati false da odbiješ),
   crtaj(T,izbor) -> SVG, poruka(T,izbor) -> tekst, opcije = [[id, natpis]], izaberi(T,id) */
function tabla(el, o) {
  const T = o.tacke || [], opc = o.opcije || [];
  let izbor = opc[0]?.[0];
  el.innerHTML = `<svg viewBox="0 0 ${W * U} ${H * U}" role="group" aria-label="Crtež koji možeš da menjaš">${mreza}<g class="sl"></g>${T.map((t, i) =>
    `<g class="dr" tabindex="0" role="button" aria-label="Pomeri tačku ${t.ime || i + 1}" data-i="${i}"><circle r="26" class="hv"/><circle r="10" class="tk"/></g>`).join('')}<g class="sl im"></g></svg>
    ${opc.length ? `<div class="opc" role="group" aria-label="Šta da prikažem">${opc.map(([id, n]) => `<button data-o="${id}">${n}</button>`).join('')}</div>` : ''}<p class="por" aria-live="polite"></p>`;
  const svg = el.querySelector('svg'), [sl, im] = el.querySelectorAll('.sl'), dr = [...el.querySelectorAll('.dr')];
  const osvezi = () => {
    sl.innerHTML = o.crtaj(T, izbor);
    dr.forEach((g, i) => g.setAttribute('transform', `translate(${T[i].x * U} ${T[i].y * U})`));
    const c = T.length > 2 ? { x: T.reduce((s, t) => s + t.x, 0) / T.length, y: T.reduce((s, t) => s + t.y, 0) / T.length } : null;
    im.innerHTML = T.filter(t => t.ime).map(t => {
      let dx = 0, dy = -.6;
      if (c) { const d = rast(t, c) || 1; dx = (t.x - c.x) / d * .62; dy = (t.y - c.y) / d * .62; }
      if (t.y + dy < .35) dy = .7;
      return txt(stegni(t.x + dx, .35, W - .35), stegni(t.y + dy, .35, H - .35), t.ime, 'ime');
    }).join('');
    el.querySelector('.por').textContent = o.poruka(T, izbor);
    el.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === izbor));
  };
  const idi = (i, x, y) => {
    x = stegni(Math.round(x), 0, W); y = stegni(Math.round(y), 0, H);
    if (x === T[i].x && y === T[i].y) return;
    if (o.pomeri) { if (o.pomeri(T, i, x, y) === false) return; }
    else { if (T.some((t, j) => j !== i && t.x === x && t.y === y)) return; T[i].x = x; T[i].y = y; }
    osvezi();
  };
  dr.forEach((g, i) => {
    g.addEventListener('touchstart', e => e.preventDefault(), { passive: false });   // da dodir povlači tačku, a ne stranicu
    g.addEventListener('pointerdown', e => { g.setPointerCapture(e.pointerId); g.classList.add('akt'); });
    g.addEventListener('pointermove', e => {
      if (!g.hasPointerCapture(e.pointerId)) return;
      const r = svg.getBoundingClientRect();
      idi(i, (e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H);
    });
    for (const n of ['pointerup', 'pointercancel']) g.addEventListener(n, () => g.classList.remove('akt'));
    g.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (d) { e.preventDefault(); idi(i, T[i].x + d[0], T[i].y + d[1]); }
    });
  });
  el.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => { izbor = b.dataset.o; o.izaberi?.(T, izbor); osvezi(); }));
  osvezi();
}
const t = (ime, x, y) => ({ ime, x, y });

/* ---------- linije ---------- */
C.tacka = el => tabla(el, { tacke: [t('A', 4, 5), t('B', 8, 3)], crtaj: () => '', poruka: () => 'Povuci tačke i premesti ih gde želiš.' });
C.prava = el => tabla(el, { tacke: [t('A', 4, 5), t('B', 8, 3)], crtaj: T => pravaKroz(T[0], T[1]), poruka: () => 'Povuci tačke. Prava uvek ide do ivice slike i nastavlja se dalje.' });
C.poluprava = el => tabla(el, { tacke: [t('O', 2, 6), t('A', 6, 4)], crtaj: T => lin(T[0], krak(T[0], T[1], 40 / rast(T[0], T[1]))), poruka: () => 'Tačka O je početak. Pomeri tačku A i okreni polupravu.' });
C.duz = el => tabla(el, { tacke: [t('A', 3, 5), t('B', 9, 5)], crtaj: T => lin(T[0], T[1]), poruka: T => `Ako je svaki kvadratić širok 1 cm, duž je dugačka ${duzina(rast(...T))}.` });
C.kriva = el => tabla(el, {
  tacke: [t('', 1, 5), t('', 4, 2), t('', 8, 6), t('', 11, 3)],
  crtaj: T => { let d = `M${p(T[0])}`; for (let i = 0; i < 3; i++) { const a = T[i - 1] || T[i], b = T[i], c = T[i + 1], e = T[i + 2] || c;
    d += `C${p({ x: b.x + (c.x - a.x) / 5, y: b.y + (c.y - a.y) / 5 })} ${p({ x: c.x - (e.x - b.x) / 5, y: c.y - (e.y - b.y) / 5 })} ${p(c)}`; } return `<path d="${d}" class="ln"/>`; },
  poruka: () => 'Povuci tačke i savij liniju kako ti se sviđa.' });
C.izlomljena = el => tabla(el, {
  tacke: [t('A', 2, 6), t('B', 4, 2), t('C', 8, 6), t('D', 10, 2)], opcije: [['o', 'Otvorena'], ['z', 'Zatvorena']],
  crtaj: (T, o) => `<path d="M${T.map(p).join('L')}${o === 'z' ? 'Z' : ''}" class="ln"/>`,
  poruka: (T, o) => o === 'z' ? 'Kraj je spojen s početkom, pa je linija zatvorena. Ima 4 duži.' : 'Kraj nije spojen s početkom, pa je linija otvorena. Ima 3 duži.' });

const naPravoj = (a, b, c) => (b.x - a.x) * (c.y - a.y) === (b.y - a.y) * (c.x - a.x);
C.paralelne = el => tabla(el, {
  tacke: [t('A', 2, 3), t('B', 9, 2), t('C', 5, 6)],
  pomeri: (T, i, x, y) => { const n = T.map((q, j) => j === i ? { x, y } : q); if (naPravoj(...n)) return false; T[i].x = x; T[i].y = y; },
  crtaj: ([a, b, c]) => pravaKroz(a, b) + pravaKroz(c, { x: c.x + b.x - a.x, y: c.y + b.y - a.y }, 'ln d'),
  poruka: () => 'Pomeraj tačke koliko hoćeš: ove dve prave se nikad neće sresti.' });
C.seku = el => {
  const presek = ([a, b, c, d]) => { const n = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x); if (!n) return null; return krak(a, b, ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / n); };
  tabla(el, {
    tacke: [t('A', 2, 2), t('B', 10, 6), t('C', 2, 6), t('D', 9, 1)],
    crtaj: T => { const s = presek(T); return pravaKroz(T[0], T[1]) + pravaKroz(T[2], T[3], 'ln d') + (s ? `<circle cx="${s.x * U}" cy="${s.y * U}" r="13" class="pr"/>` : ''); },
    poruka: T => { const s = presek(T), [a, b, c, d] = T;
      if (!s) return naPravoj(a, b, c) ? 'Sada se prave poklapaju: to je jedna ista prava.' : 'Sada su prave paralelne i ne seku se. Pomeri neku tačku.';
      if (!((b.x - a.x) * (d.x - c.x) + (b.y - a.y) * (d.y - c.y))) return 'Bravo, ove prave su normalne: između njih je prav ugao!';
      return s.x < 0 || s.x > W || s.y < 0 || s.y > H ? 'Prave se seku, ali izvan ove slike.' : 'Kružić pokazuje presek. Možeš li da napraviš prav ugao?'; } });
};
const znakUgla = (o, a, b, r = .9) => {                       // luk, ili kvadratić za prav ugao
  const A = krak(o, a, r / rast(o, a)), B = krak(o, b, r / rast(o, b)), s = (a.x - o.x) * (b.x - o.x) + (a.y - o.y) * (b.y - o.y);
  if (!s) return `<path d="M${p(A)}L${p({ x: A.x + B.x - o.x, y: A.y + B.y - o.y })}L${p(B)}L${p(o)}Z" class="pov"/>`;
  const smer = (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x) > 0 ? 1 : 0;
  return `<path d="M${p(o)}L${p(A)}A${r * U} ${r * U} 0 0 ${smer} ${p(B)}Z" class="pov"/>`;
};
C.ugao = el => {
  const O = { x: 5, y: 6 }, D = { x: 11, y: 6 };
  tabla(el, {
    tacke: [t('', 9, 2)], opcije: [['ostar', 'Oštar'], ['prav', 'Prav'], ['tup', 'Tup']],
    izaberi: (T, o) => Object.assign(T[0], { ostar: { x: 9, y: 2 }, prav: { x: 5, y: 2 }, tup: { x: 2, y: 3 } }[o]),
    pomeri: (T, i, x, y) => { if (y >= O.y) return false; T[0].x = x; T[0].y = y; },
    crtaj: ([b]) => znakUgla(O, D, b, 1.4) + lin(O, krak(O, D, 9)) + lin(O, krak(O, b, 40 / rast(O, b))) + `<circle cx="${O.x * U}" cy="${O.y * U}" r="7" class="tk"/>` + txt(O.x, O.y + .7, 'teme', 'mali'),
    poruka: ([b]) => b.x === O.x ? 'Ovo je prav ugao, kao ćošak sveske.' : b.x > O.x ? 'Ovo je oštar ugao. Manji je od pravog ugla.' : 'Ovo je tup ugao. Veći je od pravog ugla.' });
};

/* ---------- slike ---------- */
const OPC = [['o', 'Slika'], ['s', 'Stranice'], ['t', 'Temena']];
function mnogo(V, o, dodatak = '') {                          // V = temena redom
  const c = { x: V.reduce((s, v) => s + v.x, 0) / V.length, y: V.reduce((s, v) => s + v.y, 0) / V.length };
  let s = `<path d="M${V.map(p).join('L')}Z" class="ob"/>${dodatak}`;
  if (o === 's') s += V.map((v, i) => { const m = krak(v, V[(i + 1) % V.length], .5); return lin(v, V[(i + 1) % V.length], 'ln b' + i % 4) + broj(m, i + 1); }).join('');
  if (o === 't') s += V.map((v, i) => broj(krak(c, v, 1 - .75 / rast(c, v)), i + 1) + `<circle cx="${v.x * U}" cy="${v.y * U}" r="14" class="pr"/>`).join('');
  return s;
}
const broj = (a, n) => `<circle cx="${a.x * U}" cy="${a.y * U}" r="14" class="br"/>` + txt(a.x, a.y, n, 'bt');

const opisTrougla = V => {
  const s = [[0, 1], [1, 2], [2, 0]].map(([a, b]) => kvad(V[a], V[b])).sort((a, b) => a - b);
  const jed = s.filter((x, i) => s.some((y, j) => i !== j && Math.abs(x - y) < 1e-6)).length;
  const r = s[0] + s[1] - s[2];
  return [jed === 3 ? 'jednakostranični' : jed ? 'jednakokraki' : 'raznostranični', Math.abs(r) < 1e-6 ? 'pravougli' : r > 0 ? 'oštrougli' : 'tupougli'];
};
C.trougao = (el, vrsta) => {
  const pocetak = { slobodan: [2, 6, 10, 6, 5, 1], raznostranicni: [1, 6, 10, 7, 4, 2], ostrougli: [2, 7, 9, 7, 5, 1], tupougli: [1, 6, 11, 6, 4, 3], pravougli: [3, 7, 9, 7, 3, 2], jednakokraki: [3, 7, 9, 7, 6, 1], jednakostranicni: [3, 7, 9, 7, 6, 7 - 3 * Math.sqrt(3)] }[vrsta];
  const V = 'ABC'.split('').map((n, i) => t(n, pocetak[2 * i], pocetak[2 * i + 1]));
  const pomeri = {
    jednakostranicni: (T, i, x, y) => { const h = i < 2 ? Math.abs(x - 6) : Math.round((7 - y) / Math.sqrt(3)); if (h < 1 || h > 4) return false; T[0].x = 6 - h; T[1].x = 6 + h; T[2].y = 7 - h * Math.sqrt(3); },
    jednakokraki: (T, i, x, y) => { if (i === 2) { if (y > 6 || y < 1) return false; T[2].y = y; } else { const h = Math.abs(x - 6); if (h < 1 || h > 5) return false; T[0].x = 6 - h; T[1].x = 6 + h; } },
    pravougli: (T, i, x, y) => { if (i === 0) return false; if (i === 1) { if (x < 4) return false; T[1].x = x; } else { if (y > 6) return false; T[2].y = y; } }
  }[vrsta] || ((T, i, x, y) => {
    const n = T.map((q, j) => j === i ? { x, y } : q);
    if (naPravoj(...n)) return false;
    const o = opisTrougla(n);
    if (vrsta === 'raznostranicni' && o[0] !== 'raznostranični' || vrsta === 'ostrougli' && o[1] !== 'oštrougli' || vrsta === 'tupougli' && o[1] !== 'tupougli') return false;
    T[i].x = x; T[i].y = y;
  });
  const poUglu = /pravougli|ostrougli|tupougli/.test(vrsta);
  const uglovi = T => [0, 1, 2].filter(i => vrsta === 'ostrougli' || (() => { const [a, b, c] = [T[i], T[(i + 1) % 3], T[(i + 2) % 3]]; return (b.x - a.x) * (c.x - a.x) + (b.y - a.y) * (c.y - a.y) <= 0; })())
    .map(i => znakUgla(T[i], T[(i + 1) % 3], T[(i + 2) % 3], .8)).join('');
  tabla(el, {
    tacke: V, opcije: OPC, pomeri,
    crtaj: (T, o) => mnogo(T, o, poUglu ? uglovi(T) : ''),
    poruka: (T, o) => o === 's' ? 'Tri stranice: 1, 2, 3.' : o === 't' ? 'Tri temena: 1, 2, 3.' :
      vrsta === 'slobodan' ? `Povuci temena i menjaj trougao. Sada je ${opisTrougla(T).join(' i ')}.` : 'Povuci temena. Trougao se menja, a ostaje iste vrste.' });
};
const cetiri = (T) => { const [a, c] = T; return [a, { x: c.x, y: a.y }, c, { x: a.x, y: c.y }]; };
C.kvadrat = el => tabla(el, {
  tacke: [t('', 3, 7), t('', 8, 2)], opcije: OPC,
  pomeri: (T, i, x, y) => { const s = i ? Math.max(x - T[0].x, T[0].y - y) : Math.max(T[1].x - x, y - T[1].y); if (s < 1 || s > 7) return false;
    if (i) { T[1].x = T[0].x + s; T[1].y = T[0].y - s; } else { if (T[1].x - s < 0 || T[1].y + s > H) return false; T[0].x = T[1].x - s; T[0].y = T[1].y + s; } if (T[1].y < 0) { T[1].y = 0; T[1].x = T[0].x + T[0].y; } },
  crtaj: (T, o) => mnogo(cetiri(T), o),
  poruka: (T, o) => o === 't' ? 'Kvadrat ima 4 temena.' : `Svaka stranica prelazi isti broj kvadratića: ${T[1].x - T[0].x}.` });
const pravoug = (T, i, x, y) => { const n = T.map((q, j) => j === i ? { x, y } : q); if (n[1].x <= n[0].x || n[0].y <= n[1].y) return false; T[i].x = x; T[i].y = y; };
C.pravougaonik = el => tabla(el, {
  tacke: [t('', 2, 6), t('', 10, 2)], opcije: OPC, pomeri: pravoug, crtaj: (T, o) => mnogo(cetiri(T), o),
  poruka: (T, o) => { const a = T[1].x - T[0].x, b = T[0].y - T[1].y; return o === 't' ? 'Pravougaonik ima 4 temena.' : a === b ? `Sve stranice su ${a}. Ovaj pravougaonik je i kvadrat!` : `Dve stranice su dugačke ${a}, a druge dve ${b}.`; } });
C.krug = el => tabla(el, {
  tacke: [t('', 9, 4)], opcije: [['k', 'Krug'], ['l', 'Kružna linija'], ['r', 'Poluprečnik']],
  pomeri: (T, i, x) => { if (x < 7 || x > 9) return false; T[0].x = x; },
  crtaj: ([a], o) => { const O = { x: 6, y: 4 }; return `<circle cx="${6 * U}" cy="${4 * U}" r="${(a.x - 6) * U}" class="${o === 'l' ? 'ln' : 'ob'}"/>` + (o === 'r' ? lin(O, a, 'ln d') : '') + `<circle cx="${6 * U}" cy="${4 * U}" r="6" class="tk"/>` + txt(6, 4.6, 'centar', 'mali'); },
  poruka: (T, o) => ({ k: 'Krug je kružna linija zajedno sa svime što je u njoj. Povuci tačku da ga povećaš ili smanjiš.', l: 'Kružna linija je samo ivica, kao obruč.', r: 'Poluprečnik je rastojanje od centra do kružne linije.' })[o] });
C.mnogougao = el => {
  const im = { 3: 'Trougao', 4: 'Četvorougao', 5: 'Petougao', 6: 'Šestougao', 8: 'Osmougao' };
  tabla(el, {
    opcije: ['5', '6', '8', '3', '4'].map(n => [n, im[n]]),
    crtaj: (T, n) => mnogo([...Array(+n)].map((_, i) => { const u = (i / n - .25 + (n % 2 ? 0 : .5 / n)) * 2 * Math.PI; return { x: 6 + 3.3 * Math.cos(u), y: 4.1 + 3.3 * Math.sin(u) }; }), 's'),
    poruka: (T, n) => `${im[n]}: stranica ima ${n}, i temena ima ${n}.` });
};

/* ---------- merenje ---------- */
C.obim = el => tabla(el, {
  tacke: [t('', 3, 6), t('', 9, 2)], pomeri: pravoug,
  crtaj: T => { const [a, , c] = cetiri(T), w = c.x - a.x, h = a.y - c.y; let s = mnogo(cetiri(T), '');
    for (let i = 0; i <= w; i++) for (const y of [a.y, c.y]) s += `<circle cx="${(a.x + i) * U}" cy="${y * U}" r="5" class="tk"/>`;
    for (let i = 0; i <= h; i++) for (const x of [a.x, c.x]) s += `<circle cx="${x * U}" cy="${(c.y + i) * U}" r="5" class="tk"/>`;
    const kx = w > 1 ? .5 : 0, ky = h > 1 ? .5 : 0;
    return s + (kx && ky ? broj({ x: a.x + w / 2, y: c.y + .55 }, w) + (h > 2 ? broj({ x: a.x + w / 2, y: a.y - .55 }, w) + broj({ x: a.x + .55, y: a.y - h / 2 }, h) + broj({ x: c.x - .55, y: a.y - h / 2 }, h) : '') : ''); },
  poruka: T => { const w = T[1].x - T[0].x, h = T[0].y - T[1].y; return `Ako je stranica kvadratića 1 cm: ${w} + ${h} + ${w} + ${h} = ${2 * (w + h)}. Obim je ${2 * (w + h)} cm.`; } });
C.simetrija = el => {
  const S = new Set(['5,2', '5,3', '5,4', '5,5', '4,1', '3,1', '2,1', '2,2', '2,3', '3,2', '3,3', '4,3', '4,4', '3,5', '3,6', '4,5']);
  let c = '';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) c += `<rect x="${x * U}" y="${y * U}" width="${U}" height="${U}" class="polje" data-k="${Math.min(x, W - 1 - x)},${y}"${x < 6 ? ` tabindex="0" role="button" aria-label="Kolona ${x + 1}, red ${y + 1}"` : ''}/>`;
  el.innerHTML = `<svg viewBox="0 0 ${W * U} ${H * U}" role="group" aria-label="Polja za bojenje">${mreza}${c}<path d="M${6 * U} 0V${H * U}" class="ln d" stroke-dasharray="14 10"/></svg><div class="opc"><button id="brisi">Obriši sve</button></div><p class="por">Klikni na kvadratiće. S druge strane ose sam se boji odraz.</p>`;
  const osv = () => el.querySelectorAll('.polje').forEach(r => { const on = S.has(r.dataset.k); r.classList.toggle('on', on); if (r.hasAttribute('role')) r.setAttribute('aria-pressed', on); });
  const kl = k => { S.has(k) ? S.delete(k) : S.add(k); osv(); };
  el.querySelector('svg').addEventListener('click', e => e.target.dataset.k && kl(e.target.dataset.k));
  el.querySelector('svg').addEventListener('keydown', e => { if (e.target.dataset.k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); kl(e.target.dataset.k); } });
  el.querySelector('#brisi').addEventListener('click', () => { S.clear(); osv(); });
  osv();
};

/* ---------- tela ---------- */
const N = 40, ug = i => i / N * 2 * Math.PI;
function kutija(a, b, c, q) {                                  // q: 0 zatvorena, 1 potpuno otvorena
  const x = a / 2, z = c / 2, f = (90 + 90 * q) * Math.PI / 180, g = Math.PI * q;
  const h = b * Math.sin(f), i = -b * Math.cos(f), y0 = -b / 2 * (1 - q), dz = q * c / 2;
  const F = [
    [[-x, 0, z], [x, 0, z], [x, 0, -z], [-x, 0, -z]],
    [[-x, 0, z], [x, 0, z], [x, h, z + i], [-x, h, z + i]],
    [[-x, 0, -z], [x, 0, -z], [x, h, -z - i], [-x, h, -z - i]],
    [[x, 0, z], [x, 0, -z], [x + i, h, -z], [x + i, h, z]],
    [[-x, 0, z], [-x, 0, -z], [-x - i, h, -z], [-x - i, h, z]],
    [[-x, h, -z - i], [x, h, -z - i], [x, h + c * Math.sin(g), -z - i + c * Math.cos(g)], [-x, h + c * Math.sin(g), -z - i + c * Math.cos(g)]]];
  return F.map(l => ({ t: l.map(v => [v[0], v[1] + y0, v[2] + dz]) }));
}
const TELA = {
  kocka: { f: q => kutija(2.4, 2.4, 2.4, q), otvara: 1 },
  kvadar: { f: q => kutija(3.4, 1.6, 2.2, q), otvara: 1 },
  piramida: { f: () => { const s = 1.5, d = [[-s, -1.2, s], [s, -1.2, s], [s, -1.2, -s], [-s, -1.2, -s]], v = [0, 1.6, 0]; return [{ t: d }, ...d.map((a, i) => ({ t: [a, d[(i + 1) % 4], v] }))]; } },
  valjak: { f: () => { const k = y => [...Array(N)].map((_, i) => [1.25 * Math.cos(ug(i)), y, 1.25 * Math.sin(ug(i))]), a = k(-1.4), b = k(1.4); return [{ t: a, g: 0 }, { t: b, g: 1 }, ...a.map((v, i) => ({ t: [v, a[(i + 1) % N], b[(i + 1) % N], b[i]], g: 2, o: 1 }))]; },
    delovi: 'Dve osnove su krugovi (1 i 2), a između njih je omotač (3).' },
  kupa: { f: () => { const a = [...Array(N)].map((_, i) => [1.45 * Math.cos(ug(i)), -1.3, 1.45 * Math.sin(ug(i))]); return [{ t: a, g: 0 }, ...a.map((v, i) => ({ t: [v, a[(i + 1) % N], [0, 1.7, 0]], g: 1, o: 1 }))]; },
    delovi: 'Osnova je krug (1), a oko nje je omotač (2).' },
  lopta: { lopta: 1 }
};
C.telo = (el, ime) => {
  const M = TELA[ime], obla = M.lopta || M.delovi;
  const opc = M.lopta ? [] : obla ? [['o', 'Telo'], ['s', 'Delovi']] : [['o', 'Telo'], ['s', 'Strane'], ['i', 'Ivice'], ['t', 'Temena']];
  let ry = .6, rx = .42, q = 0, izbor = 'o';
  el.innerHTML = `<svg viewBox="0 0 480 320" class="t3" role="img" tabindex="0" aria-label="${ime}, okreće se povlačenjem ili strelicama"><defs><radialGradient id="lg" cx=".36" cy=".3" r=".75"><stop offset="0" class="g1"/><stop offset="1" class="g2"/></radialGradient></defs>${mreza}<g class="sl"></g></svg>
    <div class="opc" role="group" aria-label="Šta da prikažem"><button data-r="-1" aria-label="Okreni ulevo">◀ Okreni</button><button data-r="1" aria-label="Okreni udesno">Okreni ▶</button>${opc.map(([i, n]) => `<button data-o="${i}">${n}</button>`).join('')}</div>
    ${M.otvara ? '<label class="kl" for="otvori">Otvori kutiju <input type="range" id="otvori" min="0" max="100" value="0"></label>' : ''}<p class="por" aria-live="polite"></p>`;
  const svg = el.querySelector('svg'), sl = el.querySelector('.sl');
  const okr = ([x, y, z], nag) => { const a = x * Math.cos(ry) + z * Math.sin(ry), b = -x * Math.sin(ry) + z * Math.cos(ry); return [a, y * Math.cos(nag) - b * Math.sin(nag), y * Math.sin(nag) + b * Math.cos(nag)]; };
  function lopta() {
    const R = 118, luk = f => { let a = '', b = ''; for (let i = 0; i < 60; i++) { const v = okr(f(i / 60 * 2 * Math.PI), rx), w = okr(f((i + 1) / 60 * 2 * Math.PI), rx), d = `M${240 + v[0] * R} ${160 - v[1] * R}L${240 + w[0] * R} ${160 - w[1] * R}`; if (v[2] + w[2] > 0) a += d; else b += d; } return `<path d="${a}" class="ln t"/><path d="${b}" class="skr"/>`; };
    sl.innerHTML = `<ellipse cx="240" cy="290" rx="100" ry="13" class="sen"/><circle cx="240" cy="160" r="${R}" fill="url(#lg)"/>` + luk(u => [Math.cos(u), 0, Math.sin(u)]) + luk(u => [Math.cos(u), Math.sin(u), 0]) + luk(u => [0, Math.sin(u), Math.cos(u)]);
  }
  function crtaj() {
    if (M.lopta) { lopta(); return 'Povuci loptu i zavrti je. Sa svake strane izgleda isto okruglo.'; }
    const nag = rx + (1.25 - rx) * q, k = 74 - 40 * q;
    const ek = v => [240 + v[0] * k, 160 - v[1] * k];
    const F = M.f(q).map((f, i) => {
      const V = f.t.map(v => okr(v, nag)), c = V.reduce((s, v) => s.map((x, j) => x + v[j] / V.length), [0, 0, 0]);
      const [a, b, d] = V, m = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      let nn = [m[1] * n[2] - m[2] * n[1], m[2] * n[0] - m[0] * n[2], m[0] * n[1] - m[1] * n[0]]; const L = Math.hypot(...nn); nn = nn.map(x => x / L);
      if (q ? nn[2] < 0 : nn[0] * c[0] + nn[1] * c[1] + nn[2] * c[2] < 0) nn = nn.map(x => -x);
      return { V, c, i: f.g ?? i, o: f.o, vid: q > 0 || nn[2] > 1e-6, sv: Math.round(62 + 38 * Math.max(0, -.35 * nn[0] + .7 * nn[1] + .6 * nn[2])) };
    });
    const put = V => 'M' + V.map(v => ek(v).map(x => x.toFixed(1)).join(' ')).join('L') + 'Z';
    const E = new Map(), klj = v => v.map(x => (Math.round(x * 1e3) || 0)).join();
    F.forEach(f => f.V.forEach((v, j) => { const w = f.V[(j + 1) % f.V.length], id = [klj(v), klj(w)].sort().join('|'); E.has(id) ? E.get(id).f.push(f) : E.set(id, { v, w, f: [f] }); }));
    const ed = [...E.values()].map(e => ({ ...e, vid: e.f.some(f => f.vid), glatko: e.f.length > 1 && e.f.every(f => f.o) })).filter(e => !e.glatko || e.f[0].vid !== e.f[1].vid);
    const crta = (e, c) => { const [a, b] = [ek(e.v), ek(e.w)]; return `<path d="M${a.join(' ')}L${b.join(' ')}" class="${c}"/>`; };
    const jaka = izbor === 'i' ? ' iv' : '';
    let s = q ? '' : '<ellipse cx="240" cy="296" rx="140" ry="13" class="sen"/>';
    s += F.filter(f => f.vid).sort((a, b) => a.c[2] - b.c[2]).map(f => {
      const b = izbor === 's' ? `--t:var(--f${f.i % 6})` : '';
      return `<path d="${put(f.V)}" class="st" style="${b};--sv:${f.sv}%"/>` + (q && !f.o ? `<path d="${put(f.V)}" class="ln t"/>` : ''); }).join('');
    if (!q) s += ed.filter(e => !e.vid).map(e => crta(e, 'skr' + jaka)).join('') + ed.filter(e => e.vid).map(e => crta(e, 'ln t' + jaka)).join('');
    const zn = (x, y, n) => `<circle cx="${x}" cy="${y}" r="14" class="br"/><text x="${x}" y="${y}" class="bt">${n}</text>`;
    if (izbor === 's') { const bio = {}; F.filter(f => f.vid).sort((a, b) => b.c[2] - a.c[2]).forEach(f => { if (!bio[f.i]) { bio[f.i] = 1; s += zn(...ek(f.c), f.i + 1); } }); }
    if (izbor === 't') new Map(F.flatMap(f => f.V.map(v => [klj(v), v]))).forEach(v => { const [x, y] = ek(v); s += `<circle cx="${x}" cy="${y}" r="11" class="pr"/>`; });
    sl.innerHTML = s;
    const br = { kocka: [6, 12, 8], kvadar: [6, 12, 8], piramida: [5, 8, 5] }[ime];
    if (q && izbor === 'o') return q === 1 ? 'Ovo je mreža: od ovakvog papira možeš da saviješ kutiju!' : 'Kutija se otvara...';
    if (izbor === 's') return M.delovi || `Ima ${strana(br[0])}. Okreni telo da vidiš sve.`;
    if (izbor === 'i') return q ? 'Zatvori kutiju da prebrojiš ivice.' : `Ima ${br[1]} ivica. Isprekidane su pozadi, pa se inače ne vide.`;
    if (izbor === 't') return q ? 'Zatvori kutiju da prebrojiš temena.' : `Ima ${br[2]} temena. Teme je ćošak u kome se sreću ivice.`;
    return 'Povuci telo i okreni ga kao da ti je u ruci.';
  }
  const osv = () => { el.querySelector('.por').textContent = crtaj(); el.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === izbor)); };
  let m = null;
  svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); m = [e.clientX, e.clientY]; });
  svg.addEventListener('pointermove', e => { if (!m) return; ry += (e.clientX - m[0]) / 110; rx = stegni(rx + (e.clientY - m[1]) / 110, -1.4, 1.4); m = [e.clientX, e.clientY]; osv(); });
  for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, () => m = null);
  svg.addEventListener('keydown', e => { const d = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.2], ArrowDown: [0, .2] }[e.key]; if (d) { e.preventDefault(); ry += d[0]; rx = stegni(rx + d[1], -1.4, 1.4); osv(); } });
  el.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => { ry += b.dataset.r * Math.PI / 6; osv(); }));
  el.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => { izbor = b.dataset.o; osv(); }));
  el.querySelector('#otvori')?.addEventListener('input', e => { q = e.target.value / 100; osv(); });
  osv();
};
}
