# Ahmad Faraz — 3D & Web Design Portfolio

A responsive, static portfolio that leads with actual 3D project renders, drawings and interactive models, followed by recent website work and CV-aligned background information.

## Preview

Serve the repository through HTTP for interactive 3D:

```sh
python -m http.server 8000
```

Open http://localhost:8000. Directly opening `index.html` also supports the galleries and site navigation; interactive models need an HTTP origin. There is no build step.

## Content

- Six personal 3D studies: aluminium pergola, glass partition, bi-fold doors, commercial façade, modular workshop and a Yharnam-inspired gothic game environment.
- Twenty render/drawing views and twelve model configurations.
- Project metadata in `projects.js`; project previews and models in `assets/projects/`.
- Model files and images adapted from the supplied `D:\3d models` collection. GLB exports are self-contained. Original Blender/FBX source files and external texture folders remain outside the repository.
- Renders are resized/compressed as WebP without changing their content. Architectural drawing sheets communicate design intent, not independently verified fabrication specifications.
- Recent websites are listed first in the web section: Daniel Martin Surplus, PLC MRO and DM Automation. The featured screenshot shows the real Daniel Martin Surplus site. Nine distinct website links are included.
- Current CV: `assets/documents/Ahmad-Faraz-CV.pdf`, including the live portfolio URL and English proficiency.

## Interaction and accessibility

Project filters, keyboard-operable gallery buttons, Escape dismissal, focus restoration, native modal focus containment, mobile navigation and reduced-motion support. Models load only on demand. Viewer failures leave the render gallery available.

## Dependencies

- Locally hosted Google `<model-viewer>` 4.1.0, loaded only when an interactive view is requested. License: `assets/vendor/model-viewer-LICENSE.txt`.
- Locally hosted Montserrat Regular/Bold. SIL Open Font License: `assets/fonts/OFL.txt`.
- No external trackers, contact-form backend or API keys.

## Deployment

GitHub Pages: main branch, repository root. All asset paths are relative so the site works under `/ahmad-faraz-design-portfolio/`.

## Checks performed

Desktop/mobile browser checks cover all six galleries, all twelve model configurations, filters, keyboard dismissal, navigation and layouts at 320, 390 and 768 pixels. Assets and links are checked locally before publishing.
