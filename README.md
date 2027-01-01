# Shuka Web

This repository is the official website for **[seizue/Shuka](https://github.com/seizue/Shuka)** — a cross-platform web novel downloader and machine translation (MTL) tool that converts Chinese web novels into English EPUBs.

## Local development

```bash
python -m http.server 8080
```

The site runs at `http://localhost:8080` with no build step or dependencies required.

## Project structure

- `index.html`: Landing page markup, feature sections, supported sites directory, downloads, and build instructions
- `styles.css`: Minimalist monochrome styles with light mode default and AMOLED `#000000` dark theme
- `script.js`: Theme preference persistence, site filtering/search, clipboard copy, and live GitHub Release sync
- `favicon.svg`: Official Shuka lily icon referenced in the header, footer, and browser tab
- `.nojekyll`: Disables Jekyll processing so GitHub Pages serves static files directly
- `.github/workflows/deploy.yml`: Deploys the site to GitHub Pages on pushes to `main`
- `.github/workflows/sync-release.yml`: Syncs the latest `seizue/Shuka` release tag, download URLs, and repo tags
- `.github/dependabot.yml`: Dependabot config to keep GitHub Actions versions up to date

### License

Released under the [MIT License](LICENSE).

