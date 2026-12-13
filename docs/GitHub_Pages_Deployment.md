# Free GitHub Pages Deployment Guide

Because this project uses pure HTML5, CSS3, and ES6 JavaScript with no backend or build step, you can host it for free on GitHub Pages and open it on any phone over HTTPS.

## Steps

1. Create a free account at [github.com](https://github.com) if you do not already have one.
2. Create a new **Public** repository (for example, `secant-to-tangent-explorer`).
3. Upload all project files (`index.html`, `404.html`, `css/`, `js/`, `assets/`) to the `main` branch of the repository (via Git or GitHub's "Add file → Upload files" interface).
4. In the repository, go to **Settings → Pages**.
5. Under **Build and deployment → Source**, select **Deploy from a branch**.
6. Under **Branch**, select `main` and `/ (root)`, then click **Save**.
7. Wait 1–2 minutes and refresh the Pages settings screen. GitHub will display your live HTTPS URL:
   `https://<your-username>.github.io/secant-to-tangent-explorer/`
8. Open that HTTPS URL directly on your Android phone or laptop.
