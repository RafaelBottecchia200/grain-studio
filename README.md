# Grain Studio

![React](https://img.shields.io/badge/React-19-405f4b) ![Three.js](https://img.shields.io/badge/Three.js-WebGL-554931) ![Status](https://img.shields.io/badge/status-interactive_demo-39734c) ![License](https://img.shields.io/badge/license-MIT-4d5a50)

Design a personalized serving board, inspect it in 3D and export the engraving as a millimeter-scaled vector drawing.

![Teak board with a personalized engraving and its configuration controls](docs/workshop.png)

## Why I built this

Personalizing wood products involves two decisions: whether the inscription looks right on the board and where it belongs on the engraving bed. Grain Studio connects the visual proof to a dimensioned drawing. The classic preset uses the 445 × 335 × 30 mm proportions of a teak barbecue board.

## Try the workshop

1. Choose a board size and a teak or walnut finish.
2. Type a name or short inscription. Adjust its width and horizontal or vertical position.
3. Drag to orbit, scroll to zoom and use **Reset view** to restore the starting angle.
4. Choose **Save PNG** for a proof of the current view. Choose **Export SVG** for black vector outlines on a transparent page sized to the board.

The SVG uses the top-left corner as its origin. A 10 mm inset keeps the artwork inside the face. Position controls travel across the remaining free space after sizing. The SVG contains only engraving outlines; dimensions describe its page. Confirm document units when importing into engraving software. Wood grain and shading are simulated.

## Architecture and stack

| Component                      | Responsibility                                                                                            |
| ------------------------------ | --------------------------------------------------------------------------------------------------------- |
| React and TypeScript           | Keep product, text and positioning controls in sync.                                                      |
| OpenType.js                    | Convert supported Latin characters into portable glyph outlines using a bundled DejaVu Serif subset.      |
| Layout module                  | Fit outline bounds in millimeters and supply one transform to the preview and SVG serializer.             |
| Canvas texture                 | Generate deterministic wood grain and composite the same engraving paths onto the board.                  |
| Three.js and React Three Fiber | Render the rounded board, lighting and orbit controls. A flat proof is available when 3D rendering fails. |
| Vite                           | Build a static application. The production build includes all fonts and assets.                           |

## Getting started

Install Node.js 22.13 or newer and npm. From the repository root:

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. No backend, credentials or paid service is required.

## Verification

```sh
npm test
npm run build
npm run preview
```

The tests cover placement limits, physical dimensions and the transform written to SVG. The production build type-checks the application and bundles its static assets into `dist/`.

## Screenshots and GIFs

The overview is captured from the production build. Replace `docs/workshop.png` to refresh it. For a walkthrough, record an edit, an orbit and both exports, save it as `docs/workshop.gif`, and embed it here with Markdown image syntax.

## License

Application code is distributed under the [MIT license](LICENSE). The bundled font retains its [DejaVu and Bitstream notices](public/FONT-LICENSE.txt).
