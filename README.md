# Richard Canina Miranda: Portfolio

A static, single-page portfolio with dark and light themes. It's plain HTML, CSS and JavaScript, with **no build step and no npm packages**.

```
portfolio-site/
├── README.md        ← this file
├── INVENTORY.md     ← private (source-file inventory), never deployed
├── TODO.md          ← private (gaps to fill), never deployed
├── netlify.toml     ← tells Netlify to publish only site/
├── .gitignore       ← keeps INVENTORY.md and TODO.md out of git
└── site/            ← the website; this is the only folder that gets published
    ├── index.html
    ├── 404.html
    ├── _headers           (security headers for Netlify and Cloudflare Pages)
    ├── favicon.svg · favicon.ico · apple-touch-icon.png · site.webmanifest · robots.txt
    └── assets/
        ├── css/style.css
        ├── js/theme-init.js · js/main.js · js/strings.js   (strings.js = the Spanish text for the ES/EN button)
        ├── img/          18 web-sized photos and screenshots (JPG)
        └── Richard-Canina-Miranda-Resume.pdf   (the "Download resume" buttons)
```

## Preview locally
- **Quickest:** double-click `site/index.html`. Everything works from the file system.
- **Closest to the real hosting** (also shows the 404 page): run a local server from the `site/` folder:
  ```powershell
  cd "Digital Porfolio\portfolio-site\site"; python -m http.server 8080
  ```
  Then open http://localhost:8080.

## Deploy (recommended: GitHub → Netlify, the same setup as Energiae)
1. Create a new **private or public** GitHub repo (for example `portfolio`).
2. In `portfolio-site/`, run `git init`, `git add .`, `git commit -m "Portfolio v1"`, then add the remote and push. `.gitignore` keeps `INVENTORY.md` and `TODO.md` out of the repo.
3. Netlify → **Add new project → Import an existing project → GitHub** → pick the repo.
4. Leave the build command empty. The publish directory is read from `netlify.toml` (`site`). Click **Deploy**.
5. **Project configuration → Change project name** → `richardcanina`, so the fallback address is `richardcanina.netlify.app`.

Every later `git push` redeploys the site automatically.

### Custom domain: richardcanina.com
- The domain is registered at **Hostinger**, and Hostinger also runs its DNS. In Netlify, `richardcanina.com` is the primary domain, and `www` and `http` redirect to it. Netlify issues the HTTPS certificate on its own.
- Hostinger DNS records: `A @ → 75.2.60.5` (Netlify), `CNAME www → richardcanina.netlify.app`. The `MX 0 .`, `TXT v=spf1 -all` and `_dmarc` records say the domain sends no email. Keep them unless you set up email.
- The share preview tags and the canonical link in `site/index.html` use `https://richardcanina.com/`. If the domain ever changes, update them (search for `richardcanina.com`).

### Alternative: Cloudflare Pages
Cloudflare → **Workers & Pages → Create application → Pages → Import an existing Git repository** → pick the repo → Framework preset **None**, build command empty, **Build output directory `site`** → Deploy. The `_headers` file works there too.

## Spanish version (ES/EN button)
- English lives in `site/index.html`. Every translatable element has a `data-i18n` key, and its Spanish is in `site/assets/js/strings.js` under the same key.
- **To change wording, edit both:** the English in `index.html` and the Spanish in `strings.js`.
- The site opens in Spanish for visitors whose device language is Spanish, or with a link like `https://richardcanina.com/?lang=es`. It remembers each visitor's last choice.
