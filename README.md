# Shuka Web

This repository is the official website for **[seizue/Shuka](https://github.com/seizue/Shuka)** — a cross-platform web novel downloader and machine translation (MTL) tool that converts Chinese web novels into English EPUBs.

## Local development

```bash
python -m http.server 8080
```

The site runs at `http://localhost:8080` with no build step or dependencies required. Verify script syntax with `node --check script.js` if Node.js is installed.

## Project structure

- `index.html`: Landing page markup, feature sections, supported sites directory, downloads, and build instructions
- `styles.css`: Minimalist monochrome styles with light mode default and AMOLED `#000000` dark theme
- `script.js`: Theme preference persistence, site filtering/search, clipboard copy, and live GitHub Release sync
- `favicon.svg`: Official Shuka lily icon referenced in the header, footer, and browser tab
- `.nojekyll`: Disables Jekyll processing so GitHub Pages serves static files directly
- `.github/workflows/deploy.yml`: Deploys the site to GitHub Pages on pushes to `main`
- `.github/workflows/sync-release.yml`: Syncs the latest `seizue/Shuka` release tag, download URLs, and repo tags
- `LICENSE`: MIT License

## GitHub Pages

1. In **Settings → Pages**, set **Source** to **GitHub Actions**.
2. In **Settings → Actions → General → Workflow permissions**, select **Read and write permissions** so `sync-release.yml` can commit updated fallback links, push matching tags, and trigger `deploy.yml`.
3. *(Optional)* Dispatch `shuka-release` from `seizue/Shuka`'s release workflow via `repository_dispatch` for immediate tag syncing instead of waiting for the 6-hour schedule.
