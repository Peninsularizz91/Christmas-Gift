# Christmas-Gift
** For my long time crush I hope she will like my present
# Merry Christmas • 25 / 12 / 2026

An interactive, mobile-first Christmas gift web experience featuring a 3D particle Christmas tree, touch-responsive particle physics, a 7-portrait Polaroid roulette reveal, and a custom lo-fi audio track.

## Features
- **3D Particle Christmas Tree & Sky:** Starry night sky, glowing moon, drifting snow, Santa sleigh, gifts at the base, and celebratory fireworks on reveal.
- **Interactive Touch-Follow Particles:** Touching and dragging across the tree pulls nearby particles with a subtle swirl; releasing triggers a staggered, particle-by-particle spring return.
- **Mobile & Touch Adaptability:** Uses `100dvh`, safe-area insets, `44px+` top icon controls, enlarged progress-dot hit areas, swipe/drag gallery navigation, frame-delta clamping, and `prefers-reduced-motion` support.
- **7-Portrait Polaroid Reveal:** Roulette sequence ending on the Christmas present (`25/12/2026`), plus a screenshot-friendly **View Scene** toggle.
- **Programmatic Lo-Fi Audio:** Python-synthesized *"We Wish You a Merry Christmas"* (`Asset/we_wish_you_lofi.wav`) with soft harmonics, low-pass filtering, tape saturation, and `-3 dB` peak headroom to prevent speaker clipping.

## Project Structure
```text
.
├── Asset/
│   ├── music.py
│   ├── Portrait 1.jpg
│   ├── Portrait 2.jpg
│   ├── Portrait 3.jpg
│   ├── Portrait 4.jpg
│   ├── Portrait 5.jpg
│   ├── Portrait 6.jpg
│   ├── Portrait 7.jpg
│   └── we_wish_you_lofi.wav
├── index.html
├── script.js
└── style.css
