# Putting the site online for free

The folder is ready to go as it is: no build step, no settings to fill in.
`vercel.json` turns on clean URLs (`/work/pressdom` instead of `/work/pressdom.html`), and `404.html` is picked up automatically.

> **Search engines are blocked for now.** Both `vercel.json` and `netlify.toml` send a `noindex` header, so Google won't list the unfinished site with its placeholders.
> On launch day, delete the `X-Robots-Tag` block (or the whole `headers` section) and redeploy.

---

## Option A: Vercel (recommended)

You need a free Vercel account (the Hobby plan). Sign up at https://vercel.com/signup.

**Simplest route: the command line, about 3 minutes**
1. Install Node.js from https://nodejs.org (the LTS version).
2. Unzip `portfolio-site.zip`. Open a terminal *inside* the `portfolio-site` folder.
3. Run `npx vercel` and log in when asked. Accept the defaults:
   - Set up and deploy? **Y**
   - Link to existing project? **N**
   - Project name: e.g. `strategically-overthinking`
   - Directory: `./` · Override settings? **N**
4. You get a preview URL. When you're happy, run `npx vercel --prod`. The site then goes live at
   `https://<project-name>.vercel.app`.
5. To update later, edit the files and run `npx vercel --prod` again.

**Alternative: GitHub import (updates go live every time you push)**
1. Create a free GitHub account and a new repository. Upload the *contents* of `portfolio-site`
   (the repository root should contain `index.html`, not a `portfolio-site` folder).
   In the GitHub website: **Add file → Upload files** and drag them in.
2. In Vercel: **Add New… → Project → Import** that repository.
   Framework preset: **Other**. Leave the build command and output directory empty. Click **Deploy**.

## Option B: Netlify Drop (no account setup or terminal needed to start)
1. Go to https://app.netlify.com/drop.
2. Drag the unzipped `portfolio-site` folder onto the page. It's live in seconds on a random `*.netlify.app` URL.
3. Sign up (free) to keep it, then **Site configuration → Change site name** for a nicer URL.
   To update, open the site's **Deploys** tab and drag the folder in again.

## Option C: Cloudflare Pages or GitHub Pages
Both are free and work with this folder unchanged. Vercel or Netlify are simpler unless you already use one of these.

## Custom domain (optional, about ₹800–1,200 a year)
Buy a domain, e.g. `panchamikandarkar.com`, from any registrar. Then in Vercel go to **Project → Settings → Domains → Add**
and follow the DNS instructions it shows. HTTPS is free and automatic.

---

## Launch checklist
- [ ] Phone-free CV saved at `assets/cv/Panchami_Kandarkar_CV.pdf` (the download buttons 404 until then)
- [ ] Character illustration swapped in (`index.html`, block marked `REPLACE`)
- [ ] All purple placeholders filled, or the unfinished projects taken out of the carousel and grid
- [ ] Orange "GUESS" marks confirmed
- [ ] Bongchie: surrogate-advertising reflection written
- [ ] `SHOW_PLACEHOLDERS = false` in `assets/js/main.js` (preview it first with `?clean` on any URL)
- [ ] Licensed Komika font added (optional; Bangers is the stand-in)
- [ ] `noindex` header removed from `vercel.json` / `netlify.toml`
- [ ] Checked on a real phone
