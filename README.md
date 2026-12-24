# TYSON / Fine Timepieces

Run npm install, then npm run dev. Open http://localhost:3000. Set PORT to change the local port.

npm run build creates dist. Use npm run preview to check dist at http://localhost:4173. npm test checks the shop script and builds the production assets. The optional audit.py uses Python Playwright with Chromium and a running preview server.

For Vercel, import the unzipped project at its root. vercel.json specifies a static build with npm run build and dist. No API keys or Python server are required. The site can also be served directly from dist. Keep the public/images subdirectory intact.

The six hero watches are featured selections from a catalog of 30 fictional products. The bag and wishlist are saved locally. Prices, specifications, California location and movement visualization are illustrative. Checkout is a simulation. Confirm the full WhatsApp number before adding a chat link or going live.

Edit index.html, public/images/shop.js and public/images/style.css. The Pavé sequence uses the Three.js model in timepiece.js, camera and choreography in scene-source.js, and pre-rendered playback in playback.js. The movement uses a generated texture. This is an illustrative design, not an engineering simulation.

Run npm run build to regenerate scene.js. When changing the motion, also run python bake.py with npm run dev active on port 3000, then rebuild. The optional Python scripts need Playwright and Chromium. Use python motion-test.py bench to inspect viewport sizes and scroll timing. The three timing values are median, 95th percentile and maximum frame intervals in milliseconds for the scripted scroll.

Hardware-accelerated browsers normally run live WebGL. Software rendering and local file previews use 144 camera poses per orientation, grouped in WebP sheets. Use /?live#mechanism or /?frames#mechanism to check a playback mode on localhost.
