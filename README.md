# Luma — Sculptural lighting

[Live demo](https://m1rariel.github.io/luma-luminaires/)

![Forma in walnut with its pleated linen shade illuminated](docs/preview.jpg)

An interactive catalogue of three fictional lights. Scroll through Forma, Aure and Rune, then explore their materials and studio notes. Built with Vue 3, strict TypeScript, Vite and Three.js.

## Explore the collection

- Scroll or use the arrows to change lights. Open **Index** to jump to a piece.
- Move the pointer or drag horizontally across the scene on a touch screen to shift the view.
- Choose walnut, natural oak or black ash. The selection carries over between pieces.
- Drag the dimmer or focus it and use the arrow keys. Home and End set minimum and maximum brightness.
- Open **View details** to download a plain-text specification for the current lamp and finish. Escape closes the panel.

This is a portfolio concept. Dimensions, materials and electrical specifications are illustrative. There is no checkout, account, tracking or backend.

## Local development

Use Node.js 22.12+ and npm. Development was tested with Node.js 24.

```sh
npm install
npm run dev
```

To run the strict type check and build the static site, then serve it locally:

```sh
npm run build
npm run preview
```

Vite uses a relative base (`./`). Serve the contents of `dist/` over HTTP from the root or a subdirectory.

## Rendering

- `src/studio.ts` builds the lathed profiles, fluting, handle and pedestal. It interpolates the camera, materials and individual parts as the active piece changes.
- `src/surface.ts` implements stylized GLSL shading for timber, brass, fabric, paper and opal glass. Procedural grain, contact shadows and pools of light share a small deterministic noise texture. The lighting is an artistic approximation.
- Frames are requested on demand and suspended outside the viewport. Reduced motion disables interpolation and parallax.
- Without WebGL 2, or after context loss, local WebP renders replace the canvas. The dimmer adjusts image brightness in this mode. A separate set of renders covers portrait screens.
- `src/collection.ts` holds the product text and creates the downloadable specification locally.

## Assets and credits

All models, shaders, brand artwork and the favicon were created for this project. The WebP images and README preview were captured from the scene in Chromium. All assets are served locally.

- [Instrument Serif](https://github.com/google/fonts/tree/main/ofl/instrumentserif) — [SIL Open Font License 1.1](public/fonts/instrumentserif-OFL.txt)
- [DM Sans](https://github.com/google/fonts/tree/main/ofl/dmsans) — [SIL Open Font License 1.1](public/fonts/dmsans-OFL.txt)
