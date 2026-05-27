# HTML → PDF (Desktop app)

Jednoduchá Windows aplikace: **vložíš HTML (Ctrl+V)** a klikneš **Generate PDF**.
Vygeneruje se **formátované PDF** (věrné CSS) pomocí headless Chromia.

## Požadavky
- Node.js (LTS)

## Instalace
V terminálu ve složce projektu:

```bash
npm install
```

## Spuštění

```bash
npm start
```

## Použití
- Vlož HTML do pole (Ctrl+V).
- Klikni **Generate PDF**.
- Vyber, kam uložit `.pdf`.

## Poznámky
- PDF se generuje jako A4 a tiskne se i pozadí (`printBackground: true`).
- Pokud HTML odkazuje na lokální soubory (obrázky/CSS), používej absolutní cesty nebo data URI.

