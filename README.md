# Luniverse — Sasmita R's Interactive Portfolio

> *"A universe within me."*

An interactive space-and-magic personal portfolio built with HTML5, CSS3, JavaScript, Three.js (3D rotating moon with automatic 2D fallback), and the Web Audio API (synthesized ambient space soundscape).

## Included Features
- Custom animated loading screen (`"Entering Luniverse..."`)
- Interactive rotating 3D Moon with drag-to-spin & stardust ring
- Stardust trail cursor with orbiting companion stars & click bursts
- Scroll-reactive shooting stars & warp-speed section transitions
- Optional ambient space soundscape with mute/unmute button (zero external MP3s)
- 6 Cosmic Sections: **01 The Moon**, **02 Nebula**, **03 Tech Planet**, **04 Orbit**, **05 Stardust** (interactive constellation sketchpad + local artwork previewer), **06 Constellation**

## How to Open Locally
- **Option 1 (Easiest):** Double-click `index.html`.
- **Option 2 (Local Server):** Run in this folder:
  ```powershell
  python -m http.server 8000
  ```
  Then open `http://localhost:8000`.

## How to Publish Online for Free
- **Netlify Drop:** Go to https://app.netlify.com/drop and drag-and-drop this extracted folder to get a live URL in seconds.
- **GitHub Pages:** Upload these files to a public GitHub repo (e.g., `sasmita-07.github.io`), go to **Settings → Pages**, and deploy from the `main` branch root.
- **Vercel:** Import the GitHub repository and deploy as a static site (no build command needed).

## Editing Tips
- Replace `assets/sasmita.jpg` to update your portrait photo.
- Edit project planet details in `js/app.js` inside the `PROJECTS` object.
- Update colors inside `:root` at the top of `styles.css`.
