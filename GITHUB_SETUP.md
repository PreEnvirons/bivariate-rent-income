# GitHub Setup — `bivariate-rent-income`

Publica el visor bivariado alquiler × renta (Balears y Canarias) en GitHub Pages,
en la organización **PreEnvirons** (misma convención que `bivariate-urban-access`).

> Requiere `gh` autenticado (`gh auth status` → cuenta PreEnvirons).

---

## 1. Crear el repo y subirlo

```bash
cd ~/Cowork_Links/"Articulo 1 GRATET"/ISBNPA_2026/bivariate-rent-income

git init
git add .
git commit -m "Initial commit: bivariate rent × income viewer (Balears & Canarias)"

gh repo create PreEnvirons/bivariate-rent-income \
  --public \
  --description "Coropleta bivariada: alquiler (SERPAVI 2024) × renta neta por persona (ADRH 2021) · secciones censales · Illes Balears y Canarias" \
  --source=. \
  --remote=origin \
  --push
```

## 2. Activar GitHub Pages

```bash
gh api repos/PreEnvirons/bivariate-rent-income/pages \
  --method POST \
  --field source[branch]=main \
  --field source[path]=/
```

Sitio en ~1 min: **https://preenvirons.github.io/bivariate-rent-income/**

## 3. Actualizaciones futuras

Los GeoJSON se regeneran desde el proyecto de análisis
(`SERPAVI_ADRH/export_geojson_visor.R`, escribe en `data/` de esta carpeta).
Luego:

```bash
git add .
git commit -m "Update data / viewer"
git push
```

---

## Estructura publicada

```
bivariate-rent-income/
├── index.html          ← entry point (GitHub Pages)
├── css/style.css
├── js/app.js
├── data/
│   ├── balears.geojson
│   ├── laspalmas.geojson
│   ├── sctenerife.geojson
│   └── meta.json
├── README.md
├── .gitignore
└── GITHUB_SETUP.md
```
