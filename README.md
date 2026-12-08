# Career Map Resume

A static, mobile-first resume site with an interactive career-map presentation and a clean plain-resume view. It uses plain HTML, CSS, and vanilla JavaScript. There is no build step, framework, backend, analytics, tracker, or third-party script.

## Edit resume content

Edit [`data/resume.js`](data/resume.js). The file contains the name, role, summary, email, section labels, experience, projects, skills, education, eligibility, and training. The page layout and rendering are in `index.html`, `css/styles.css`, and `js/app.js`.

- Keep personal facts and dates exact. Phone number and home address from the original document are intentionally excluded.
- Add profile links to `basics.profiles` as `{ label, url }` records only when you have URLs you want published; the current source resume does not include any.
- Add your PDF as `assets/resume.pdf`, then set `basics.pdfAvailable` to `true` in `data/resume.js`. Until then the download control remains disabled and identifies the missing file.
- Change the canonical URL in `basics.canonicalUrl` and in the static canonical/Open Graph/Twitter URL values in `index.html` before publishing. This project uses a URL placeholder until the GitHub repository name and account are known.
- The Open Graph preview image is `assets/og-preview.png` (1200 × 630). Replace it if you redesign the brand or identity shown in the preview.

## Change colors

Edit the CSS variables near the top of `css/styles.css`. The first `:root` block is the light palette; the dark palette is in the `prefers-color-scheme` block and the `:root[data-theme="dark"]` block. System preference is used until a visitor changes the theme; that choice is saved in their browser.

## Preview locally

From the project directory, run a local static server:

```powershell
python -m http.server 8000
```

Open `http://localhost:8000`. `node --check js/app.js` and `node --check data/resume.js` check JavaScript syntax; there is no package install or build command.

## Deploy on GitHub Pages

The included `.github/workflows/deploy.yml` publishes the repository root whenever a commit reaches `main`. GitHub Pages on GitHub Free requires a public repository, and published Pages sites are public. The original `.docx` resume is ignored by Git and must stay out of the repository; only the edited site data is published.

1. Create a **public** repository on GitHub, for example `career-map-resume`. Leave “Add a README” unchecked.
2. Replace `YOUR-USERNAME` and `YOUR-REPOSITORY` in `data/resume.js` and the canonical/Open Graph/Twitter URL fields in `index.html`. For the example repository, the site URL is `https://YOUR-USERNAME.github.io/career-map-resume/`.
3. In PowerShell, from this folder, connect and push. The `safe.directory` option is scoped to this repository command because the managed workspace may assign `.git` a different Windows owner; it does not change your global Git settings.

   ```powershell
   git -c safe.directory=E:/Resume remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
   git -c safe.directory=E:/Resume push -u origin main
   ```

4. On GitHub, open **Settings → Pages**, set **Source** to **GitHub Actions**, and save. Check the **Actions** tab for the deployment run; its environment summary shows the live URL.
5. To update the live site later, edit the data or assets, then stage and push the changes:

   ```powershell
   git -c safe.directory=E:/Resume add -A
   git -c safe.directory=E:/Resume commit -m "Update resume site"
   git -c safe.directory=E:/Resume push
   ```

   If Git asks for a commit identity, configure your own `user.name` and `user.email` before committing.

No custom domain is configured. For a custom domain, add the domain in GitHub Pages settings and a matching `CNAME` file before changing DNS.

## After deployment

- Open the live URL on your phone and check the vertical map at a narrow screen width.
- Test the Plain resume toggle, keyboard station navigation, light/dark toggle, contact email, and PDF control.
- Share the URL in a preview tool or messaging app and confirm the 1200 × 630 image and title appear.
- Run Lighthouse in Chrome or Edge on mobile emulation; review Performance, Accessibility, Best Practices, and SEO.
- Add the PDF, then test its download and the print layout with Ctrl+P.
