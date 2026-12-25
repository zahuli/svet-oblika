/* Prikaz strana i kviz. Za dodavanje pojmova ovaj fajl ne treba menjati. */
{
const G = window.SADRZAJ, $ = s => document.querySelector(s), app = $('#app'), pocetna = $('#pocetna');
const POJ = new Map();                                       // id -> { p, g, rod, red }
const upisi = (lista, g, rod) => lista.forEach(p => { if (!p.uskoro) POJ.set(p.id, { p, g, rod, red: lista.filter(x => !x.uskoro) }); if (p.deca) upisi(p.deca, g, p); });
G.forEach(g => upisi(g.pojmovi, g, null));
const mesaj = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

let vidjeno = new Set();
try { vidjeno = new Set(JSON.parse(localStorage.getItem('geo-vidjeno') || '[]')); } catch {}
const zapisi = id => { vidjeno.add(id); try { localStorage.setItem('geo-vidjeno', JSON.stringify([...vidjeno])); } catch {} };

const boja = g => `--gb:light-dark(${g.boja[0]},${g.boja[1]})`;
const ikona = p => `<svg viewBox="0 0 100 100" aria-hidden="true">${p.ikona}</svg>`;
const plocica = p => p.uskoro
  ? `<div class="pl usk">${ikona(p)}<b>${p.naziv}</b><small>Uskoro</small></div>`
  : `<a class="pl" href="#${p.id}">${ikona(p)}<b>${p.naziv}</b>${vidjeno.has(p.id) ? '<svg class="ok" viewBox="0 0 24 24" role="img" aria-label="Pogledano"><circle cx="12" cy="12" r="12"/><path d="M6 12.5l4 4 8-9"/></svg>' : ''}</a>`;

function prikaziPocetnu(grupa) {
  pocetna.hidden = false; app.innerHTML = ''; app.hidden = true; document.title = 'Svet oblika';
  $('#oblasti').innerHTML = G.map(g => `<section class="band" data-g="${g.id}" style="${boja(g)}"><h2>${g.naziv}</h2><p>${g.opis}</p><div class="mre">${g.pojmovi.map(plocica).join('')}</div></section>`).join('');
  const s = grupa && document.querySelector(`[data-g="${grupa}"]`);
  s ? s.scrollIntoView() : scrollTo(0, 0);
}
function strana(html, naslov) {
  pocetna.hidden = true; app.hidden = false; app.innerHTML = html; document.title = naslov + ' · Svet oblika';
  scrollTo(0, 0); app.querySelector('h1')?.focus({ preventScroll: true });
}
function prikaziPojam({ p, g, rod, red }) {
  zapisi(p.id);
  const i = red.indexOf(p), pre = red[i - 1], sl = red[i + 1];
  const vrste = p.deca || [];
  strana(`<div class="poj" style="${boja(g)}"><nav class="put" aria-label="Putanja"><a href="#${g.id}">${g.naziv}</a>${rod ? `<a href="#${rod.id}">${rod.naziv}</a>` : ''}</nav>
    <div class="dva"><div class="crt"></div><div class="obj"><h1 tabindex="-1">${rod ? `${p.naziv} ${rod.naziv.toLowerCase()}` : p.naziv}</h1>${p.vise ? '<span class="vis">Za radoznale</span>' : ''}
    ${p.tekst.map(t => `<p>${t}</p>`).join('')}<p class="zap"><b>Zapamti</b>${p.zapamti}</p>
    <h2>Gde to viđamo?</h2><ul>${p.primeri.map(x => `<li>${x}</li>`).join('')}</ul></div></div>
    ${vrste.length ? `<h2 class="vr">Vrste: ${p.naziv.toLowerCase()}</h2><div class="mre">${vrste.map(plocica).join('')}</div>` : ''}
    <nav class="dalje" aria-label="Sledeći pojam">${pre ? `<a class="dug" href="#${pre.id}">◀ ${pre.naziv}</a>` : '<span></span>'}${sl ? `<a class="dug" href="#${sl.id}">${sl.naziv} ▶</a>` : '<a class="dug" href="#kviz">Probaj kviz ▶</a>'}</nav></div>`, p.naziv);
  const [ime, pod] = [].concat(p.crtez);
  window.CRTEZI[ime]?.($('.crt'), pod);
}

/* Kviz se pravi iz svih pojmova. Pitanja o gradivu "za radoznale" dolaze samo ako je dete otvorilo taj pojam. */
function napraviPitanja() {
  return mesaj([...POJ.values()].filter(x => x.p.zagonetka && (!x.p.vise || vidjeno.has(x.p.id)))).slice(0, 6).map(x => {
    const losi = new Set([x.p.id, ...(x.p.izbegni || [])]);
    const dobar = y => !losi.has(y.id) && !y.uskoro && !(y.izbegni || []).includes(x.p.id);
    let d = mesaj(x.red.filter(dobar));
    if (d.length < 2) d = d.concat(mesaj([...POJ.values()].filter(y => !y.rod && y.g !== x.g).map(y => y.p).filter(dobar)));
    return { p: x.p, g: x.g, slika: !x.rod && Math.random() < .5, izbor: mesaj([x.p, ...d.slice(0, 2)]) };
  });
}
function kviz() {
  const P = napraviPitanja(); let i = 0, poeni = 0;
  const pitanje = () => {
    const q = P[i]; let prvi = true;
    strana(`<div class="poj kv" style="${boja(q.g)}"><p class="br-p">Pitanje ${i + 1} od ${P.length}</p><h1 tabindex="-1">${q.slika ? 'Šta je na slici?' : q.p.zagonetka}</h1>
      ${q.slika ? `<div class="vel">${ikona(q.p)}</div>` : ''}<div class="odg">${q.izbor.map(o => `<button data-id="${o.id}">${q.slika ? '' : ikona(o)}<b>${o.naziv}</b></button>`).join('')}</div><p class="por" aria-live="polite"></p><button class="dug" id="sled" hidden>Dalje ▶</button></div>`, 'Kviz');
    app.querySelectorAll('.odg button').forEach(b => b.addEventListener('click', () => {
      const tacno = b.dataset.id === q.p.id;
      b.classList.add(tacno ? 'da' : 'ne');
      if (tacno) {
        if (prvi) poeni++;
        $('.kv .por').textContent = 'Tačno! ' + q.p.zapamti;
        app.querySelectorAll('.odg button').forEach(x => x.disabled = true);
        $('#sled').hidden = false; $('#sled').focus();
      } else { prvi = false; b.disabled = true; $('.kv .por').textContent = 'Nije to. Probaj ponovo!'; }
    }));
    $('#sled').addEventListener('click', () => ++i < P.length ? pitanje() : kraj());
  };
  const kraj = () => {
    strana(`<div class="poj kv" style="${boja(G[0])}"><h1 tabindex="-1">${poeni === P.length ? 'Sve iz prve, bravo!' : 'Kviz je gotov!'}</h1><div class="zv" role="img" aria-label="${poeni} od ${P.length} zvezdica">${P.map((_, j) => `<svg viewBox="0 0 24 24" class="${j < poeni ? 'pun' : ''}"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.900l-6.400 3.500 1.400-7.100-5.300-5 7.200-.9z"/></svg>`).join('')}</div><p>Iz prve pogođeno: ${poeni} od ${P.length}.</p><div class="dalje"><a class="dug" href="#">Na početak</a><button class="dug" id="opet">Igraj ponovo</button></div></div>`, 'Kviz');
    $('#opet').addEventListener('click', kviz);
  };
  pitanje();
}
const ruta = () => {
  let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch {}
  if (h === 'kviz') kviz(); else if (POJ.has(h)) prikaziPojam(POJ.get(h)); else prikaziPocetnu(h);
};
addEventListener('hashchange', ruta); ruta();
}
