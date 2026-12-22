# NŌMA Architecture Studio

An editorial architecture studio website built around an interactive Three.js building model, quiet project studies, material references and a contact form demonstration.

## Technology

- React 19 and React Router 7
- Vite 8 for development and production builds
- Three.js with React Three Fiber and Drei
- GSAP and ScrollTrigger for camera, level and page motion
- Lenis for smooth page scrolling
- glTF Transform for the optimized building asset

## Features

- Interactive architectural model with level selection, camera views, Explode View and Reassemble Levels.
- Meshopt-compressed glTF model decoded in the browser with Three.js `MeshoptDecoder`.
- Project archive with client-side detail routes and previous/next navigation.
- Responsive layouts, touch-friendly horizontal project browsing and reduced-motion support.
- Contact form field validation presented as a demo. It does not send or store messages.
- A lightweight building fallback when WebGL is unavailable.

## Getting started

Use Node.js 20.19+ or 22.12+ and npm.

```bash
npm ci
npm run dev
```

Vite prints the local development URL in the terminal.

## Production build

```bash
npm run build
npm run preview
```

The production site is written to `dist/`. Vercel uses the included `vercel.json` to build the Vite app and route direct visits to React Router pages through the app entry point.

## Structure

```text
src/
  architecture/   Three.js scene, model loading, camera and level controls
  site/           Home page, projects, materials, contact and navigation
  main.jsx        React entry point and router mount
public/
  assets/         Models, textures, HDRI and editorial imagery
  favicon.svg     NŌMA site icon
  robots.txt      Search crawler policy
source-assets/    Original building GLB kept outside the public build
vercel.json       Vercel build and SPA route configuration
```

## 3D model

The site loads `public/assets/models/NOMA-FINAL.optimized.glb`. Its required Meshopt extension is configured in `src/architecture/ArchitectureModel.jsx`. The original GLB is retained under `source-assets/` as a local source backup and is not copied into the deployed site. The original Blender files are kept separately at the project root.

## Contact form

The form validates its fields and displays a clear preview-only notice. A successful validation does not submit, send, or persist the entered content. Connect a delivery provider only when the studio is ready to receive enquiries.

## Before launch

- Add the production domain to the Vercel project and verify the canonical URL after deployment.
- Set an absolute public Open Graph and Twitter image URL once the production domain is known.
- Confirm the contact form should remain a demo or connect it to an approved delivery service.
- Check the deployed site on the target domain and verify browser support for WebGL.
