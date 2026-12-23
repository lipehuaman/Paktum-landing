# Paktum-landing
Landing page for Paktum — sports sponsorship management software.

## Local preview

Run `python3 scripts/serve.py` and open <http://localhost:8765/>. The preview supports the extensionless page URLs used in production. English and Spanish home pages are at `/en/` and `/es/`. Blog links open the existing published blog; its source is hosted separately.

## Pages

The site is plain HTML: German at the root, English in `en/`, Spanish in `es/`. Edit the copy in the page itself, in all three languages. Shared assets live in `site/`:

- `site/css/base.css`: design tokens (purple with yellow as the accent), fonts, navbar, hero, buttons and footer. Every page loads it.
- `site/css/{home,about,features,pricing,references,forms}.css`: styles of one page. `forms.css` covers the demo and imprint pages, which also load `about.css`.
- `site/js/stadium.js`: the 3D stadium in the home hero (uses `site/vendor/three.min.js`). Its text comes from `STAGE` in each home page. When its scoreboard reaches zero after 3 minutes 30 (or after five quick clicks on the stadium) it loads `site/js/match.js`: a hidden Paktum vs Excel match (player faces and hair in `site/match/`), about two minutes, ending with the team lifting a cup, a fade to black and the normal stadium view. The match file loads about 40 seconds before that and is prepared in small steps, one per frame (`__arenaMatch` is a generator), so the page does not stall. The clock waits at 00:10 while the visitor is not looking at the stadium. No match with reduced motion. It does not start by itself with data saver, 2 GB of memory or less, or a device that already struggles with the stadium; on slow devices it lowers the sharpness and, if that is not enough, ends.
- `site/js/references.js`: map, badges and voices on the references page. `site/js/tour.js`: product tour video dialog. `site/js/videos.js`: feature clips (sound, pause and full-screen buttons); the German and English `-voice-` clips have a voice-over, the Spanish ones are silent.

The navbar and footer are repeated in every page; change them in all 21 files. Do not use the word "coach" in any copy.

When a client is added, update the badge, the map dot and the counts on `references.html`, the count on the home page and the structured data, in the three languages.

The previous light design is in the git history before this change. Its generators (`build-home.py`, `build-features.py`, `build-nav.py`) are retired, and the CSS and JS files at the root other than `lang-preference.js` are no longer loaded.

`python3 scripts/build-home-media.py` prepares the 72-second tours from the feature videos (requires FFmpeg). The blog is a separate project (`paktum-blog`) with its own navbar.
