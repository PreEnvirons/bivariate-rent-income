# Visor bivariado SERPAVI × ADRH — Illes Balears y Canarias

Visor web interactivo (Leaflet) de la coropleta bivariada **alquiler (SERPAVI 2024)
× renta neta por persona (ADRH/INE 2021)** a nivel de sección censal, clasificada
por **terciles nacionales** de España. Inspirado en
[bivariate-urban-access](https://preenvirons.github.io/bivariate-urban-access/).

## Funciones
- **Selector por isla**: archipiélago completo o isla concreta (Mallorca,
  Menorca, Eivissa, Formentera / Gran Canaria, Lanzarote, Fuerteventura /
  Tenerife, La Palma, La Gomera, El Hierro), con encuadre automático.
- Coropleta bivariada 3×3 (paleta DkBlue) en el mapa (Leaflet).
- **Pestaña de dispersión** (Plotly): alquiler (x) × renta (y), puntos coloreados
  por clase bivariada y líneas de los terciles nacionales.
- Leyenda bivariada **clicable**: pulsa una casilla para resaltar ese grupo
  simultáneamente en el mapa y en la dispersión.
- Tooltip por sección: municipio, alquiler €/m²·mes, renta €/persona y clase.
- Panel lateral con conteos y medianas del área seleccionada.

## Estructura
```
bivariate-rent-income/
├── index.html
├── css/style.css
├── js/app.js
└── data/
    ├── balears.geojson      # secciones 07 (WGS84, con campo isla)
    ├── laspalmas.geojson    # secciones 35
    ├── sctenerife.geojson   # secciones 38
    └── meta.json            # cortes de los terciles
```
Los GeoJSON se generan desde el proyecto de análisis con
`SERPAVI_ADRH/export_geojson_visor.R`, que escribe directamente en `data/` de
esta carpeta (propiedades por feature:
`cusec, municipio, alquiler, renta_eur, ca, cr, bi_class, fill_col`).

## Ejecutar en local
```bash
python3 -m http.server 8765   # desde esta carpeta
# abrir http://localhost:8765
```
(No funciona abriendo `index.html` con `file://` porque los `fetch()` de GeoJSON
requieren un servidor HTTP.)

## Desplegar en GitHub Pages
1. Subir el contenido de esta carpeta a un repo `bivariate-rent-income`.
2. En *Settings → Pages*, seleccionar la rama (raíz).
3. Quedará en `https://preenvirons.github.io/bivariate-rent-income/`.

## Regenerar datos
```r
# desde el proyecto de análisis SERPAVI_ADRH:
source("export_geojson_visor.R")   # reescribe data/*.geojson de esta carpeta
```
