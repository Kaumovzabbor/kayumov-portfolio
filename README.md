# Jabbor Kayumov: portfolio website

A one-page portfolio in plain HTML, CSS and JavaScript. There is no build step, no
framework and no external service. The font is stored in the project.

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | All page content, including the PC Repair Helper checks and questions |
| `styles.css` | Colours, layout and responsive rules (colours are listed at the top) |
| `script.js` | Navigation highlight, copy buttons and the PC Repair Helper demonstration |
| `assets/` | Illustration, site icon and font with its licence |

## Run it on your computer

Open `index.html` in a browser, or start a small local server from this folder:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Publish it

The folder can be uploaded as it is to any static host. `index.html` must be at the top
level of the published folder.

**GitHub Pages**

1. Create a repository and upload the contents of this folder.
2. Open **Settings > Pages**.
3. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save.

**Netlify, Cloudflare Pages or ordinary web hosting**

Upload the folder. Leave the build command empty and use the folder itself as the
publish directory.

To use your own domain, add it in the host's domain settings and create the DNS records
the host shows you. Keep the existing MX records so that email continues to arrive.

## Before you publish

Send a test message to `info@kayumov.dpdns.org` and confirm that it arrives.

## Edit it

- **Text:** edit `index.html`.
- **Checks and questions:** edit the lists inside the `area` sections in `index.html`.
- **Words the demonstration recognises:** edit `AREA_PATTERNS` in `script.js`.
- **Email address:** it appears twice on one line in the Contact section of `index.html`.

## Notes

- PC Repair Helper is a demonstration. It uses simple word matching, takes no measurements
  and sends nothing over the network.
- The page has no analytics, cookies or forms that submit data.
- The font is Atkinson Hyperlegible Next, used under the SIL Open Font License
  (`assets/fonts/OFL.txt`). The illustration and icons were drawn for this site.
- The screenshots show the author's own projects. The payment table contains sample data.
