# Web Visual Lab

A portfolio of small browser graphics experiments by Peng Jiang. Each experiment has an independent entry point and a short explanation of its technique.

[Open the portfolio](https://peng-jiang-lab.github.io/web-visual-lab/)

## Tidal Contours

An imaginary seabed rendered as layered, closed contour lines. Move the pointer or drag horizontally on a touch screen to deform the field. Use the density slider to change the number of lines in the main field. With the canvas focused, the arrow keys move the distortion and Escape clears it.

[Try the watercolor edition](https://peng-jiang-lab.github.io/web-visual-lab/?style=watercolor). Translucent washes stack beneath the same contour geometry, and a seeded paper texture adds grain without an image asset. Pointer motion leaves a short-lived tint that dissolves in under a second. The wake is disabled when reduced motion is enabled.

Each contour starts as a ring in polar coordinates. Periodic terms warp the ring, and different horizontal and vertical scales stretch it into a relief pattern. A local falloff pulls and twists nearby vertices toward the pointer. The base geometry is rebuilt only on resize or density changes. Animation frames stop once the interaction settles, and reduced-motion mode applies changes immediately.

Open `index.html` in a browser. There are no dependencies, assets to download, or build steps. To run just the experiment, open `experiments/tidal-contours/index.html`.

Run the geometry checks with Node.js:

```sh
node --test
```
