# Deveign Agency Website

A fast, responsive multi-page website for Deveign Agency. Plain HTML, CSS and JavaScript, with no build step.

## Pages

Each page lives in its own folder, so addresses are clean (no `.html`):

| Address | File | Page |
| --- | --- | --- |
| `/` | `index.html` | Home: project slideshow, recent work, services, process, ratings |
| `/services/` | `services/index.html` | All 8 services with deliverables and skills |
| `/portfolio/` | `portfolio/index.html` | Client work (Upwork), studio projects, concepts |
| `/about/` | `about/index.html` | Story, team, principles, company details |
| `/contact/` | `contact/index.html` | Quote form, contact details, FAQ |

The old addresses (`services.html`, `about.html`, …) are small redirect pages, so links shared earlier
still work. Links and asset paths start with `/` (e.g. `/assets/css/styles.css`).

Styles are in `assets/css/styles.css` and scripts in `assets/js/main.js`. Pages link them with a version
(`styles.css?v=…`, `main.js?v=…`); change that number on all pages after editing either file, so visitors'
browsers load the new version instead of a cached copy.
Colours come from the logo (navy, blue, orange) and are set at the top of the stylesheet. The font is Plus Jakarta Sans.
The animated hero on the home page is `assets/js/hero.js`: it draws each shape (the logo first, then one per service)
on a hidden canvas and moves the particles onto it. To add a shape, add a function to `SHAPES` and a button with the
same `data-shape` name in `index.html`. The code and design are (c) Deveign LLC, see `LICENSE`.

## Preview locally

Clean addresses need a web server (opening the files directly won't follow the links). Run:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Portfolio images

Pictures live in `assets/img/work/<project>/` as `01.jpg`, `02.jpg`… (max 1600px). Each page that shows projects has
a `<script type="application/json" id="galleries">` block listing its galleries: folder name (`slug`), number of
pictures (`n`), title and text. The image viewer reads that list.

- **Client work (Upwork)** is one shared gallery called `client`. A tile's `data-start` is the picture it opens on.
- **Studio projects** each have their own gallery, named after the folder.
- **Concepts** are illustrations in `assets/img/portfolio/`, shown at the bottom of the Work page.

To add a project: add the pictures, add an entry to `galleries`, then copy a `<button class="tile …">` block.

## Contact form

The quote form sends messages straight to **hello@deveignagency.com** through FormSubmit
(formsubmit.co), a free service with no account (`CONTACT_EMAIL` in `assets/js/main.js`).

- **One-time activation:** the first message triggers an email from FormSubmit to hello@deveignagency.com.
  Click **Activate Form** in it once; after that every message arrives automatically.
- Replies go straight to the client, because their address is set as the reply-to.
- A hidden field filters out simple spam bots.
- If sending ever fails, the form opens the visitor's email app instead, so no enquiry is lost.

## Domain: deveignagency.com

The site is served by GitHub Pages at **https://deveignagency.com**. The `CNAME` file in the repository
root tells GitHub Pages which domain to use, so don't delete it.

DNS records at the domain registrar:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `engryasir1100.github.io` |

GitHub settings: **Settings → Pages**, source "Deploy from a branch" (the site's branch, `/ (root)`),
custom domain `deveignagency.com`, then tick **Enforce HTTPS** once the certificate is ready.

`sitemap.xml` and `robots.txt` help search engines find every page.
