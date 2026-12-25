# Svet oblika

Geometrija za drugi razred: HTML, CSS i JavaScript, bez servera i bez instalacije.

## Fajlovi

- `public/sadrzaj.js`: pojmovi, objašnjenja i pitanja za kviz. Ovde se dodaje sadržaj.
- `public/crtezi.js`: interaktivni crteži
- `public/app.js`: prikaz strana i kviz
- `public/index.html`: izgled i početna slika
- `render.yaml`: podešavanja za Render

## Pokretanje na računaru

    python3 -m http.server 8000 --directory public

Zatim otvori http://localhost:8000

## Postavljanje na Render

1. Napravi novi GitHub repozitorijum i pošalji u njega sve iz ovog foldera.
2. Na Renderu izaberi **+ New**, pa **Static Site** (ne Web Service) i poveži repozitorijum.
3. Upiši:
   - Build Command: ostavi prazno, a ako Render traži vrednost, upiši `echo ok`
   - Publish Directory: `public`
4. Potvrdi pravljenje sajta.

Umesto koraka 2 i 3 možeš da izabereš **+ New**, pa **Blueprint**: tada se podešavanja čitaju iz `render.yaml`.

Posle toga svaki push na povezanu granu ponovo postavlja sajt.
