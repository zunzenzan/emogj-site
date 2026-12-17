# emogj — onlinewebone

Raccolta di emoji/GIF animate, creato da **Nico Raider** — Webmaster **NSO**.

## Novità v2
- 🔍 Ricerca istantanea (tasto `/`) e filtri GIF / Statiche / 🎲 Random
- 🖼️ Anteprima grande con frecce ← →, tasto `D` per scaricare
- ⬇ **Download vero** del file (anche da GitHub Pages / CDN)
- 🔗 Copia link CDN jsDelivr e copia codice `<img>` HTML
- Link diretto a un'emoji: `tuosito/#nomefile.gif`
- Codice leggibile, header fisso, griglia responsive

## Come aggiungere emoji
Metti le immagini nella cartella `emogj/` (png, jpg, gif, webp, svg).
Il nome del file diventa il nome mostrato (`gatto-ballerino.gif` → "gatto ballerino").

## Opzione A — GitHub Pages (gratis, consigliata)
1. Carica tutto sulla repo.
2. Su GitHub: **Settings → Pages → Source: GitHub Actions**.
3. A ogni push su `main` il sito si ripubblica da solo (`.github/workflows/pages.yml`).
   Il sito sarà su `https://zunzenzan.github.io/emogj-site/`.

## Opzione B — Server Node (Render, Railway, VPS)
```bash
npm install
npm start      # http://localhost:5000
```
Qui le nuove immagini in `emogj/` compaiono da sole senza riavviare.

## Build statica manuale
`npm run build` → crea `dist/` pronta da caricare su qualsiasi hosting.

## Personalizza
- Colori: in cima a `public/style.css` (`:root`)
- Emoji per pagina / repo CDN: in cima a `public/script.js`

## Link CDN
- `https://cdn.jsdelivr.net/gh/zunzenzan/emogj-site@main/emogj/NOMEFILE.gif`
- `https://raw.githubusercontent.com/zunzenzan/emogj-site/main/emogj/NOMEFILE.gif`
