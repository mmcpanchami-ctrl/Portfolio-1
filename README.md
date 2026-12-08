# Strategically Overthinking — portfolio site (first version)

Plain HTML, CSS and JavaScript. **To put it online for free, see `DEPLOY.md`.**
Open `index.html` in a browser to view it locally.

## Pages
| URL | Page |
|---|---|
| `index.html` | Home: Vol. 01 intro + hero, Vol. 02 carousel, Vol. 03 About teaser, contact |
| `work/index.html` | All work, static grid with filters |
| `work/paper-boat.html` | Issue #01 (placeholders only, no material yet) |
| `work/bongchie-pop-theory.html` | Issue #02 |
| `work/ad-analyser.html` | Issue #03 (placeholders only, functionality unconfirmed) |
| `work/pressdom.html` | Issue #04 |
| `work/paperlore.html` | Issue #05 |
| `about.html`, `resume.html`, `contact.html`, `404.html` | |

## Before launch
1. **Placeholders.** Purple dashed boxes = missing content. Orange dotted marks = my guesses to confirm.
   Preview the site without them by adding `?clean` to any URL. To hide them for good, set
   `SHOW_PLACEHOLDERS = false` at the top of `assets/js/main.js`.
2. **Character art.** Replace the `char-card` block in `index.html` (marked `REPLACE`) with the illustration.
3. **CV.** Add a phone-free CV at `assets/cv/Panchami_Kandarkar_CV.pdf`. The current CV shows the phone number.
4. **Komika font.** Bangers is a stand-in. Add a licensed `assets/fonts/komika.woff2` and it takes over automatically.
5. **Voiceover (optional).** Add `assets/audio/voiceover.mp3` and set the `src` on the `<audio data-voiceover>` tag in `index.html`. A sound toggle appears; audio stays muted by default.
6. **404.** Hosts need to be told to serve `404.html` (Netlify and GitHub Pages do this automatically at the site root).

## Behaviour built in
- Intro (about 6 seconds) plays once per browser session; Skip button, Esc to skip, Replay button.
- Reduced-motion users get the final static hero and no carousel drift.
- Carousel: slow drift, pauses on hover/focus, arrow buttons, keyboard arrows, pause button, drag/swipe, "View all work".
