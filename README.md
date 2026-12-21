# evoR8 STUDIO

Complete interactive portfolio: original cinematic intro, desktop and mobile footage, responsive horizontal portfolio, video player, services and contact. All media is versioned here. The original showreel is stored as four lossless binary parts due to upload limits; GitHub Actions assembles and verifies the exact MP4 before deployment. No external video dependency.

Every push to `main` deploys the site through GitHub Pages when Actions is selected as its source. For local development only, run `node assemble-showreel.mjs` and serve the root folder. The contact panel awaits a confirmed business contact.
