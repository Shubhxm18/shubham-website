# Blog build (The Outbound Playbook)

Everything the daily blog needs lives here. The writing rules live in the
"Blogs General" tab of the Content Calender sheet. This file covers the files and HTML.

## Add a post

1. Write the body to `_build/posts/<slug>.html` (HTML only, no <html>/<head>; see "Building blocks").
2. Add an entry to `_build/posts.json`:
   ```json
   {"slug": "cold-email-setup-checklist", "tags": ["Email Setup", "Deliverability"],
    "date": "2026-12-23", "author": "jignasa", "img": "cold-email-setup-checklist",
    "title": "...", "dek": "1-2 line intro under the title",
    "desc": "meta description, 140-155 characters", "keyword": "main keyword",
    "alt": "cover alt text with the keyword"}
   ```
   - `author`: `shubham` or `jignasa`. `tags`: 1-2 from TAG_ORDER in build.py.
   - `read` is worked out from the word count (230 words/min). Don't set it.
   - Add `"updated": "YYYY-MM-DD"` when an old post is refreshed.
3. Make the cover: copy an existing file in `_build/covers/` to `_build/covers/<img>.html`, change it,
   then `python3 _build/cover.py <img> --preview /tmp/cover.png` and look at the preview.
   This writes `img/blog/<img>.webp` and `.jpg` with no metadata (no EXIF/XMP/C2PA).
   Tool logos: `<img src="../../img/tools/<name>.png">` (all logos are in `img/tools/`).
4. `python3 _build/build.py` builds every post whose time has passed (date + 6:30 PM IST),
   the blog list, the newest 3 cards on the home page and `sitemap.xml`, and stamps every css/js link
   with ?v=<file hash> so visitors get new CSS/JS right after a push (Cloudflare caches files for hours).
   Always run it after changing any css/js file, even without a new post.
   Use `--all` or `--include <slug>` to preview a post before its time. Never push a `--all` build.
5. Check on phone (390px), tablet (820px) and desktop (1440px), then commit and push to `main`.

## What build.py does for you
- Links the first mention of every tool in `tools.json` to its official site (add new tools there
  after checking the official URL).
- Turns internal links to posts that aren't live yet into plain text, so nothing 404s.
- Adds BlogPosting schema, and FAQPage schema when the post has a `.faq` block.
- Topic chips, "More from the Outbound Playbook" (3 posts, same topic first), Follow icons
  (all socials, from the home footer), author box, booking CTA, sitemap, home top 3.

## Building blocks for the body
- Quick answer box (top, for Google snippets):
  `<div class="tldr"><p class="t">The short version</p><ul><li>...</li></ul></div>`
- Sections: `<h2 id="short-id">Heading</h2>` (ids must be unique and must not be `why`, `how`,
  `services`, `results`, `about`, `blog`, `cases`, `hire`: those clash with home page styles).
- Callout: `<div class="callout"><div><b>Label:</b> text</div></div>`
- Template / example message: `<div class="tmpl"><div class="th">Label<button class="cpy" type="button">Copy</button></div><div class="tb">text</div></div>`
- Checklist: `<ul class="check"><li>...</li></ul>`
- Table: `<div class="tbl"><table><tr><th>..</th></tr><tr><td>..</td></tr></table></div>`
- Tool logos row: `<div class="logos"><span><img src="../img/tools/instantly.png" alt="" width="20" height="20">Instantly</span></div>`
- FAQ: `<h2 id="faq">Questions people ask</h2><div class="faq"><h3 class="q">Question?</h3><p>Answer.</p>...</div>`
- Internal link: `<a href="cold-email-spam.html">anchor text with keyword</a>` (same folder).
- External source: `<a href="https://..." target="_blank" rel="noopener">source name</a>`.
- Figures: reuse the figure markup and classes from the existing posts (`.fig`, `.flow`, `.tline`, `.auth3`, `.ramp`).

## Cover and card colours (alternate every day)
Jignasa's posts use the light theme: add class="light" to <body> in the cover HTML (base.css has the rules; keep inner cards dark with off-white text) and name the cover file <name>-light. Shubham's posts keep the dark theme. build.py makes Jignasa's cards light automatically, so the blog list alternates white / black because the authors alternate daily.

## Tracking links (short links)
Every link we share on socials uses a short link from `_redirects`, so Google Analytics names the source:
- Home: shubhamnaliyapara.com/li (LinkedIn), /x, /ig (Instagram), /fb (Facebook), /th (Threads), /md (Medium), /n (Notion guides)
They forward to the page with utm_source=<platform>&utm_medium=social&utm_campaign=bio (always the home page).
- Chrome extensions: /chromeext (general) and /chromeext/todo (To-Do & Follow-Ups), /chromeext/refresh (Auto Refresh), /chromeext/replies (Quick Replies), /chromeext/utm (UTM Links). They use utm_source=chrome-extension&utm_medium=referral, with utm_campaign naming the extension.
Never use these short links inside the site itself (internal links stay plain).

## Not counting our own visits
ga.js loads Google Tag Manager itself. Opening any page with ?me=on stores a flag in that browser
and GTM is not loaded there any more (so nothing is sent to Google Analytics). ?me=off undoes it.
Never add the gtm.js script tag back into the pages; ga.js handles it.


## CSS files and the inline script (speed)
- Edit `css/site.css` and `css/blog.css` only. `python3 _build/build.py` writes the minified `css/site.min.css` and `css/blog.min.css`, which the pages load. Never edit the .min files by hand.
- The tiny head script `document.documentElement.classList.add('js');` is inline in index.html, privacy.html, 404.html and _build/head.html. `_headers` allows it with its sha256 hash in `script-src`. If that script text ever changes, the hash in `_headers` must change too, or the script will be blocked.
- Email links in the footer and privacy page are wrapped in `<!--email_off-->` so Cloudflare doesn't add its email-decode script.

## Tools page (/tools): removed Dec 27 2026
- The separate /tools page, its top-menu and footer links, the home "See all tools" button and the end-of-post tools card were removed.
- `/tools` and `/tools/md|n|x|li` now redirect to the home page Tools section (`/#tools`), see `_redirects`.
- `tools_page.py` is kept for later but is NOT run by the build. Don't run it unless the page is being brought back.

## Affiliate links (blog)
- `_build/tools.json` links the first mention of each tool in a post; live affiliate tools point to Shubham's referral links.
- `aff_links()` in build.py runs on every post at build time: any link to an affiliate tool's site (home, pricing, docs) gets the referral code added and `rel="sponsored nofollow noopener"`. New posts get this automatically; add new programs to `AFF` and `tools.json`.
