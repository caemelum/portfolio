# Carmelo Balsarza’s portfolio

The reference-inspired redesign is on the `apply-reference-theme` branch. The site serves directly from the repository using plain HTML, CSS, and JavaScript. Inter and Fraunces are self-hosted with their license notices in `assets/fonts/`.

## Local preview

From the repository folder, run `python -m http.server 8876 --bind 127.0.0.1` and open <http://127.0.0.1:8876/>. Stop that server with Ctrl+C. You can open a full page directly, for example <http://127.0.0.1:8876/projects/>.

## Edit content

| File | Contents |
| --- | --- |
| `data/resume.js` | Name, role, summary, email, canonical URL, profile links, experience, projects, skills, education, eligibility and certificates |
| `data/site.js` | Editorial intro, badges, portrait paths, featured project IDs, short project descriptions, optional collections, and section order |
| `js/site.js` | Shared masthead, footer, homepage teasers and full-page lists |
| `js/resume.js` | The complete text resume |
| `css/tokens.css` | Shared palette, type, spacing, layout, and motion tokens |
| `css/styles.css` | Layout, interactive controls, mobile navigation, motion and print |
| `DESIGN.md` | Reference audit, component mapping, motion details, and design deviations |
| `js/interactions.js`, `js/play.js` | Ask, typing, maze, portrait gaze and tour |
| `tools/pages.cjs` | Optional editor utility to refresh checked-in HTML metadata, page folders, robots.txt and sitemap.xml |

Project records can include `repo` and `live` URLs. Training records can include `verify`. Profile links are records with `label` and `url`. Use public links you want recruiters to visit. The displayed years, study history, and credentials come from the resume. Keep the original Word document out of Git. Supply a public PDF with private contact details removed.

Keep the existing record IDs when editing. Project IDs link the three featured cards to individual entries on the projects page. To select a different project, change `featured` and its optional `taglines` entry. Affiliation uses the existing ICpEP-SE leadership record. Achievements use the eligibility record and education distinctions.

The portfolio portrait is stored at `assets/portrait.jpg` and selected in `data/site.js`. For directional photos, put your images under `assets/profile/` and set `portfolio.portraits` to an object with `center`, `left`, `right`, `up`, and `down` paths. The shared palette and reference-inspired layout are defined in `css/tokens.css` and `css/styles.css`.

## Add or remove a section

The homepage filters empty collections before applying the CSS counter. To enable an existing optional section, populate the corresponding field in `data/site.js`.

- `blog` accepts `{title, date, excerpt, url}`. Use sortable year-month dates, such as the format `YYYY-MM`.
- `recommendations` accepts `{name, title, quote}`.
- `github` accepts the account handle. The site fetches the six most recently updated public repositories, shows three on the homepage, and caches the response for the browser session. On failure the account link stays available.

For a new kind of section, add its slug and label to `sections`, add its availability condition and renderer to `js/site.js`, and run `node tools/pages.cjs`. For newly enabled optional pages or changes to name, role, canonical URL or portrait branding, use the same command to refresh the static page metadata and sitemap. Review and commit the generated files. The checked-in site runs without Node or a build step. Replace `assets/og-preview.png` if the identity in the share artwork changes.

## Appearance and controls

Edit `css/tokens.css` to change the warm charcoal, ivory, gold, and red palette or the alternate warm light palette. The dark theme is the default; the visitor’s selection is saved locally. Reduced motion suppresses the entrance effect, marquee, and photo movement.

Ask opens with Ctrl/Cmd+K. The typing test opens with Ctrl/Cmd+J or T. Tab restarts an active or finished test from the typing field, and Shift+Tab moves backward. The maze opens with G and supports WASD, arrow keys, and touch buttons. Escape closes any dialog. The four-step tour remembers dismissal or completion on the device. Replay it from the footer. Shortcut handlers ignore editable fields.

## Inputs that have not been supplied

- [ADD: canonical site URL] — replace `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/` in `data/resume.js`.
- [ADD: resume PDF] — add `assets/resume.pdf` and set `basics.pdfAvailable` to true.
- [ADD: public profile URLs] and [ADD: GitHub handle] — optional.
- [ADD: project live or repository URLs] and [ADD: certificate verification URLs] — optional.

Blog posts, recommendations and homepage stats were omitted because no suitable entries were supplied.

## Publish after approval

1. Review the redesign locally. The reference source folder is ignored by Git and excluded from the Pages artifact.
2. When choosing the remote, create an empty public GitHub repository and select **Settings → Pages → Source → GitHub Actions**. Set the canonical URL to the final Pages URL and run `node tools/pages.cjs`.
3. After review, merge `apply-reference-theme` into `main` and connect the repository if needed. The Pages workflow deploys on pushes to `main` or a manual workflow run. Replace the uppercase account and repository placeholders with your values.

   ```powershell
   git -c safe.directory=E:/Resume remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
   git -c safe.directory=E:/Resume switch main
   git -c safe.directory=E:/Resume merge --ff-only apply-reference-theme
   git -c safe.directory=E:/Resume push -u origin main
   ```

4. Open the deployment shown in the **Actions** tab. The existing workflow publishes on pushes to main. For subsequent updates, commit reviewed changes and push to main.

After publishing, open the live homepage on a phone, follow a full-page link, test the share preview, run mobile Lighthouse, download the supplied PDF, print the plain resume and replay the tour. Open an invalid nested URL to check the custom 404 and its return link.
