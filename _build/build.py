#!/usr/bin/env python3
"""Builds the blog for shubhamnaliyapara.com.

Data:   _build/posts.json        one entry per post (see README.md in this folder)
        _build/posts/<slug>.html the post body (HTML that goes inside <article class="prose">)
        _build/tools.json        tool name -> official site (first mention in a post gets linked)
Output: blog/<slug>.html, blog/index.html, home page blog cards (top 3 newest), sitemap.xml

A post is only built once its go-live time has passed (date + 18:30 IST),
unless you pass --all (for previews) or --include <slug>.
Usage:  python3 _build/build.py [--all] [--include slug] [--now 2026-12-23T18:30]
"""
import re, html, json, sys, os, math, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
SITE = 'https://shubhamnaliyapara.com'
BK = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ0ZFOSbJpglC_l58c5BTpJ5E0XWCygmHyaOzBjWex39mZfLIEXKM-SeGkiO871WAOEJ7wrqfloN'
GO_LIVE = (18, 30)  # 6:30 PM IST

# Topic tags allowed on the blog, in the order the chips show.
TAG_ORDER = ['Cold Email', 'LinkedIn', 'Deliverability', 'Email Setup', 'Outreach', 'Sequences',
             'Personalization', 'Copywriting', 'AI', 'GTM', 'Tools']

LI_SVG = '<svg viewBox="0 0 448 512" aria-hidden="true" focusable="false"><path d="M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z"/></svg>'
X_SVG = '<svg viewBox="0 0 512 512" aria-hidden="true" focusable="false"><path d="M389.2 48h70.6L305.6 224.2 487 464H345L233.7 318.6 106.5 464H35.8L200.7 275.5 26.8 48H172.4L272.9 180.9 389.2 48zM364.4 421.8h39.1L151.1 88h-42L364.4 421.8z"/></svg>'
LINK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="fill:none;stroke:currentColor;stroke-width:2"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>'

AUTH = {
    'shubham': dict(name='Shubham Naliyapara', role='Founder, MULTICHNL', li='https://www.linkedin.com/in/shubhamnaliyapara/',
                    img='shubham-author-v3.webp',
                    bio='Shubham is a B2B lead generation specialist and the founder of MULTICHNL. He plans and runs cold email and LinkedIn outreach for B2B companies, end to end, so they get qualified sales meetings without hiring an SDR team.'),
    'jignasa': dict(name='Jignasa Adhwan', role='Co-founder, MULTICHNL', li='https://www.linkedin.com/in/jignashaadhwan/',
                    img='jignasa.webp',
                    bio='Jignasa is a B2B lead generation specialist and the co-founder of MULTICHNL. She plans and runs cold email and LinkedIn outreach for B2B companies, end to end, so they get qualified sales meetings without hiring an SDR team.'),
}


def tslug(t):
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')


def esc(s):
    return html.escape(s, quote=True)


def live_at(p):
    d = datetime.date.fromisoformat(p['date'])
    return datetime.datetime(d.year, d.month, d.day, *GO_LIVE, tzinfo=IST)


def link_tools(body, tools):
    """Link the first mention of each tool to its official site. Skips text already inside
    links, headings, code, figures and tables' header cells."""
    names = sorted(tools, key=len, reverse=True)
    done = set(u for u in re.findall(r'href="(https?://[^"]+)"', body))
    parts = re.split(r'(<[^>]+>)', body)
    skip = 0
    SKIP = ('a', 'h1', 'h2', 'h3', 'h4', 'code', 'pre', 'figure', 'th', 'button', 'script', 'style')
    for i, part in enumerate(parts):
        if part.startswith('<'):
            m = re.match(r'<(/?)([a-zA-Z0-9]+)', part)
            if m and m.group(2).lower() in SKIP and not part.endswith('/>'):
                skip += -1 if m.group(1) else 1
                skip = max(skip, 0)
            continue
        if skip or not part.strip():
            continue
        for n in names:
            url = tools[n]
            if url in done:
                continue
            mm = re.search(r'(?<![\w./-])' + re.escape(n) + r'(?![\w-])', part)
            if mm:
                a = f'<a class="tl" href="{url}" target="_blank" rel="noopener">{mm.group(0)}</a>'
                part = part[:mm.start()] + a + part[mm.end():]
                done.add(url)
        parts[i] = part
    return ''.join(parts)



# Affiliate programs: every link to one of these sites (home page, pricing, docs) carries
# Shubham's referral code and is marked as a paid link for Google (rel="sponsored").
# Hosts listed with None only track through the exact referral URL, so only that URL counts.
AFF = {
    'smartlead.ai': ('via', 'shubham-naliyapara'),
    'saleshandy.com': ('via', 'shubham'),
    'woodpecker.co': ('red', 'multic'),
    'salesforge.ai': ('via', 'shubham'),
    'mailforge.ai': ('via', 'shubham'),
    'infraforge.ai': ('via', 'shubham'),
    'gojiberry.ai': ('ref', 'mvqoo5r'),
    'theirstack.com': ('aff', 'Wawe19Uw4WQN'),
    'inboxkit.com': ('aff', 'Xq8CJKHB3nqY'),
    'skylead.io': ('fpr', 'shubham-137b8b'),
    'warmy.io': ('fpr', 'shubham-65262e'),
    'mailreach.co': ('fpr', 'shubham-2e329c'),
    'glockapps.com': ('fpr', 'shubham-2933aa'),
    'snov.io': ('fp_ref', 'shubham-16b48a'),
    'zapmail.ai': ('ref', 'shubham'),
    'prospeo.io': ('via', '5h9il0o'),
    'maildoso.ai': ('ref', 'w9mk9za'),
    'warmbox.ai': ('fpr', 'shubham-062bef'),
    'zerobounce.net': None,
    'make.com': None,
    'refer.cal.com': None,
    'get.reply.io': None,
    'rb2b.com': ('ref', 'shubham0u'),
}


def aff_links(html):
    """Add the referral code to every link to an affiliate tool's site and mark it rel="sponsored"."""
    from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
    def host_key(h):
        h = h.lower()
        for k in AFF:
            if h == k or h.endswith('.' + k):
                return k
        return None
    def fix(m):
        tag, url = m.group(0), m.group(1)
        u = urlsplit(url)
        k = host_key(u.hostname or '')
        if not k:
            return tag
        rule = AFF[k]
        if rule:
            q = [(a, b) for a, b in parse_qsl(u.query, keep_blank_values=True) if a != rule[0]]
            q.insert(0, rule)
            new = urlunsplit((u.scheme, u.netloc, u.path or '/', urlencode(q), u.fragment))
            tag = tag.replace(url, new.replace('&', '&amp;'), 1)
        elif 'ref' not in u.query and 'pc=' not in u.query and k not in ('refer.cal.com', 'get.reply.io'):
            return tag  # deep link on a site that only tracks its referral URL: leave it plain
        tag = re.sub(r'\srel="[^"]*"', '', tag)
        return tag[:-1] + ' rel="sponsored nofollow noopener">'
    return re.sub(r'<a\b[^>]*\bhref="(https?://[^"]+)"[^>]*>', fix, html)


def cv(img, ext='webp'):
    """Cover path with a version stamp so a changed cover shows at once (images are cached 30 days)."""
    import hashlib
    f = os.path.join(ROOT, 'img', 'blog', img + '.' + ext)
    h = hashlib.md5(open(f, 'rb').read()).hexdigest()[:8] if os.path.exists(f) else '0'
    return img + '.' + ext + '?v=' + h


def main():
    args = sys.argv[1:]
    now = datetime.datetime.now(IST)
    if '--now' in args:
        now = datetime.datetime.fromisoformat(args[args.index('--now') + 1]).replace(tzinfo=IST)
    include = set()
    if '--include' in args:
        include.add(args[args.index('--include') + 1])
    show_all = '--all' in args

    allposts = json.load(open(os.path.join(HERE, 'posts.json')))
    tools = json.load(open(os.path.join(HERE, 'tools.json')))
    for p in allposts:
        for t in p['tags']:
            assert t in TAG_ORDER, f"{p['slug']}: tag '{t}' is not in TAG_ORDER"
        assert 1 <= len(p['tags']) <= 2, f"{p['slug']}: use 1-2 tags"
        assert p['author'] in AUTH, p['slug']
        assert os.path.exists(os.path.join(HERE, 'posts', p['slug'] + '.html')), f"missing body for {p['slug']}"
        p.setdefault('img', p['slug'])
    posts = [p for p in allposts if show_all or p['slug'] in include or live_at(p) <= now]
    posts.sort(key=lambda q: q['date'], reverse=True)
    slugs = {p['slug'] for p in posts}

    idx_path = os.path.join(ROOT, 'index.html')
    idx = open(idx_path).read()

    # footer from the home page, links rewritten for /blog/
    ft = idx[idx.index('<footer class="ft">'):idx.index('</footer>') + 9]
    ft = ft.replace('href="#top"', 'href="../index.html"')
    for a in ['services', 'cases', 'results', 'about', 'hire']:
        ft = ft.replace(f'href="#{a}"', f'href="../index.html#{a}"')
    ft = ft.replace('href="blog/index.html"', 'href="index.html"').replace('href="/blog"', 'href="index.html"').replace('href="privacy.html"', 'href="../privacy.html"')

    # social icons (from the footer) for the "Follow" block on posts
    soc = re.search(r'<nav class="social"[^>]*>(.*?)</nav>', ft, re.S).group(1)
    follow = ''.join(
        f'<a class="bli" href="{h}" target="_blank" rel="noopener" aria-label="{lab}">{svg.replace(" class=\"si\"", "")}</a>'
        for h, svg, lab in re.findall(r'<a href="([^"]+)"[^>]*>(<svg.*?</svg>)<span>([^<]+)</span></a>', soc, re.S))

    # All 11 topics always show on the blog page (same order as launch); empty ones show the 'No posts yet' note
    topics = ['Deliverability', 'Cold Email', 'Email Setup', 'Tools', 'LinkedIn', 'GTM', 'Outreach', 'Sequences', 'AI', 'Copywriting', 'Personalization']

    HEAD = open(os.path.join(HERE, 'head.html')).read()

    def head(**k):
        return HEAD.format(bk=BK, **k)

    def cat(p):
        return ' &middot; '.join(esc(t) for t in p['tags'])

    def dh(p):
        d = datetime.date.fromisoformat(p['date'])
        return f'{d.day} {d.strftime("%B %Y")}'

    def card(p, prefix=''):
        A = AUTH[p['author']]
        return f'''    <article class="bcard{' lt' if p['author'] == 'jignasa' else ''}" data-tags="{' '.join(tslug(t) for t in p['tags'])}">
      <div class="bcover img"><img src="{prefix}../img/blog/{cv(p['img'])}" alt="" width="1200" height="675" loading="lazy"></div>
      <div class="bbody">
        <p class="bcat">{cat(p)}</p>
        <h3><a class="blink" href="{p['slug']}.html">{esc(p['title'])}</a></h3>
        <div class="bby"><span>By {A['name']}<br>{dh(p)} &middot; {p['read']} min read</span><a class="bli" href="{A['li']}" target="_blank" rel="noopener" aria-label="{A['name']} on LinkedIn">{LI_SVG}</a></div>
      </div>
    </article>'''

    def chips_for(tags):
        return ''.join(f'<a class="tchip" href="index.html?topic={tslug(t)}">{esc(t)}</a>' for t in tags)

    for p in allposts:
        body = open(os.path.join(HERE, 'posts', p['slug'] + '.html')).read()
        words = len(re.sub('<[^>]+>', ' ', body).split())
        p['words'] = words
        p['read'] = p.get('read') or max(1, math.ceil(words / 230))
        p['_body'] = body

    for p in posts:
        A = AUTH[p['author']]
        body = aff_links(link_tools(p['_body'], tools))
        # internal links to posts that are not live yet would 404: unlink them
        def _fix(m):
            s = m.group(1)
            return m.group(0) if s in slugs else m.group(2)
        body = re.sub(r'<a href="([a-z0-9-]+)\.html">(.*?)</a>', _fix, body)
        toc = re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body)
        can = f'{SITE}/blog/{p["slug"]}'
        ld = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": p['title'], "description": p['desc'],
              "image": f'{SITE}/img/blog/{p["img"]}.jpg', "datePublished": p['date'], "dateModified": p.get('updated', p['date']),
              "author": {"@type": "Person", "name": A['name'], "url": A['li']},
              "publisher": {"@type": "Person", "name": "Shubham Naliyapara", "url": SITE + '/'},
              "mainEntityOfPage": can, "keywords": p.get('keyword', '')}
        faq = re.findall(r'<h3[^>]*class="q"[^>]*>(.*?)</h3>\s*<p>(.*?)</p>', body, re.S)
        lds = '<script type="application/ld+json">' + json.dumps(ld) + '</script>'
        if faq:
            fl = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                {"@type": "Question", "name": re.sub('<[^>]+>', '', q), "acceptedAnswer": {"@type": "Answer", "text": re.sub('<[^>]+>', '', a)}}
                for q, a in faq]}
            lds += '\n<script type="application/ld+json">' + json.dumps(fl) + '</script>'
        share = f'https://www.linkedin.com/sharing/share-offsite/?url={can}'
        sharex = f'https://x.com/intent/post?url={can}'
        others = [q for q in posts if q is not p]
        others.sort(key=lambda q: (-len(set(q['tags']) & set(p['tags'])), q['date']), reverse=False)
        others = sorted(others[:3], key=lambda q: q['date'], reverse=True) if others else []
        av = f'<img class="av" src="../img/{A["img"]}" alt="{A["name"]}" width="72" height="72">'
        # SEO title: the post title (or its 'seo' field), plus the name only if it still fits in 60 characters
        st = p.get('seo') or p['title']
        if len(st) + len(' | Shubham Naliyapara') <= 60:
            st += ' | Shubham Naliyapara'
        if len(st) > 60:
            print(f"WARNING {p['slug']}: SEO title is {len(st)} characters (max 60)")
        if not 140 <= len(p['desc']) <= 155:
            print(f"WARNING {p['slug']}: meta description is {len(p['desc'])} characters (should be 140-155)")
        out = head(t=esc(st), d=esc(p['desc']), can=can, ogt='article',
                   ogtitle=esc(p['title']), ogi=f'{SITE}/img/blog/{cv(p["img"], "jpg")}', ld=lds,
                   cur=' aria-current="page"', prog='<span class="bprog" aria-hidden="true"></span>')
        rel = ''
        if others:
            rel = f'''<section class="zone dark rel">
  <div class="wrap">
    <h2>More from the Outbound Playbook</h2>
    <div class="bgrid{' two' if len(others) == 2 else ''}">
{chr(10).join(card(q) for q in others)}
    </div>
  </div>
</section>'''
        out += f'''<main id="main">
<section class="zone dark phero">
  <div class="wrap">
    <svg class="spark s1" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.9 6.6 4.9 10.8 12 12-7.1 1.2-11.1 5.4-12 12-.9-6.6-4.9-10.8-12-12C7.1 10.8 11.1 6.6 12 0z"/></svg><svg class="spark s2" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.9 6.6 4.9 10.8 12 12-7.1 1.2-11.1 5.4-12 12-.9-6.6-4.9-10.8-12-12C7.1 10.8 11.1 6.6 12 0z"/></svg>
    <p class="crumbs"><a href="../index.html">Home</a><span>/</span><a href="index.html">Blog</a><span>/</span>{cat(p)}</p>
    <p class="kicker">{cat(p)}</p>
    <h1>{esc(p['title'])}</h1>
    <p class="dek">{esc(p['dek'])}</p>
    <div class="pmeta">
      <div class="pauth">{av.replace('width="72" height="72"', 'width="48" height="48"')}<div><b>{A['name']}</b><small>{A['role']}</small></div><a class="bli" href="{A['li']}" target="_blank" rel="noopener" aria-label="{A['name']} on LinkedIn">{LI_SVG}</a></div>
      <div class="dot"><span><time datetime="{p['date']}">{dh(p)}</time></span><span>{p['read']} min read</span></div>
    </div>
    <figure class="pcover"><img src="../img/blog/{cv(p['img'])}" alt="{esc(p.get('alt', p['title']))}" width="1200" height="675" fetchpriority="high"></figure>
  </div>
</section>
<section class="zone light pbody">
  <div class="wrap pgrid">
    <aside class="toc" aria-label="On this page">
      <p>On this page</p>
      <ol>
{chr(10).join(f'        <li><a href="#{a}">{t}</a></li>' for a, t in toc)}
      </ol>
      <div class="ptopics"><p>Topics</p><div class="tchips">{chips_for(p['tags'])}</div></div>
      <div class="share"><p>Share</p><div>
        <a class="bli" href="{share}" target="_blank" rel="noopener" aria-label="Share on LinkedIn">{LI_SVG}</a>
        <a class="bli" href="{sharex}" target="_blank" rel="noopener" aria-label="Share on X">{X_SVG}</a>
        <button class="bli" type="button" data-copy aria-label="Copy link">{LINK_SVG}</button>
      </div></div>
      <div class="share follow"><p>Follow</p><div>{follow}</div></div>
    </aside>
    <article class="prose">
{body}
      <div class="ptopics end"><p>Topics</p><div class="tchips">{chips_for(p['tags'])}</div></div>
      <div class="abox">
        {av}
        <div><p class="k hand">written by</p><b>{A['name']}</b><p class="bio">{A['bio']}</p><a class="lnk" href="{A['li']}" target="_blank" rel="noopener">{LI_SVG} Connect on LinkedIn</a></div>
      </div>
      <div class="pcta">
        <svg class="spark s1" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.9 6.6 4.9 10.8 12 12-7.1 1.2-11.1 5.4-12 12-.9-6.6-4.9-10.8-12-12C7.1 10.8 11.1 6.6 12 0z"/></svg>
        <h2>Want this set up for <em>your business</em>?</h2>
        <p>Book a 15-minute call. Tell me who you want to reach, and I will tell you how I would do it.</p>
        <a class="cta" href="{BK}" target="_blank" rel="noopener">Book a 15-min call <span aria-hidden="true">&rarr;</span></a>
      </div>
    </article>
  </div>
</section>
{rel}
</main>
{ft}
<script src="../js/blog.js" defer></script>
</body>
</html>
'''
        open(os.path.join(ROOT, 'blog', p['slug'] + '.html'), 'w').write(out)
        print(f"built {p['slug']}: {p['words']} words, {p['read']} min")

    # remove built pages of posts that are not live (e.g. after a date change)
    for f in os.listdir(os.path.join(ROOT, 'blog')):
        s = f[:-5]
        if f.endswith('.html') and f != 'index.html' and s not in slugs:
            os.remove(os.path.join(ROOT, 'blog', f))
            print('removed', f)

    # blog list page
    can = f'{SITE}/blog/'
    chips = '<a class="tchip on" href="index.html" data-topic="all">All</a>' + ''.join(
        f'<a class="tchip" href="index.html?topic={tslug(t)}" data-topic="{tslug(t)}">{esc(t)}</a>' for t in topics)
    out = head(t='The Outbound Playbook | Blog | Shubham Naliyapara',
               d='Step-by-step guides on cold email, LinkedIn outreach, deliverability, AI and GTM that help B2B teams book more meetings. A new post every day.', can=can,
               ogt='website', ogtitle='The Outbound Playbook', ogi=f'{SITE}/img/og.jpg', ld='', cur=' aria-current="page"', prog='')
    out += f'''<main id="main">
<section class="zone dark blist-hero">
  <div class="wrap">
    <p class="crumbs"><a href="../index.html">Home</a><span>/</span>Blog</p>
    <p class="kicker">Blog</p>
    <h1>The Outbound <span class="mk">Playbook</span></h1>
    <p>Practical lessons on AI, GTM and B2B lead generation to help your business book more meetings.</p>
    <p class="hand side-note" aria-hidden="true">a new post every day<svg class="arr" viewBox="0 0 60 40" aria-hidden="true"><path d="M4 6c18 2 34 10 44 28M48 34l-12-2M48 34l2-12"/></svg></p>
    <svg class="spark s1" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.9 6.6 4.9 10.8 12 12-7.1 1.2-11.1 5.4-12 12-.9-6.6-4.9-10.8-12-12C7.1 10.8 11.1 6.6 12 0z"/></svg><svg class="spark s2" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.9 6.6 4.9 10.8 12 12-7.1 1.2-11.1 5.4-12 12-.9-6.6-4.9-10.8-12-12C7.1 10.8 11.1 6.6 12 0z"/></svg>
  </div>
</section>
<section class="zone dark blist">
  <div class="wrap">
    <nav class="topics" aria-label="Topics"><p>Topics</p><div class="tchips">{chips}</div></nav>
    <p class="tempty" hidden>No posts on this topic yet. New posts go up every day.</p>
    <div class="bgrid">
{chr(10).join(card(q) for q in posts)}
    </div>
  </div>
</section>
</main>
{ft}
<script src="../js/blog.js" defer></script>
</body>
</html>
'''
    open(os.path.join(ROOT, 'blog', 'index.html'), 'w').write(out)

    # home page: newest 3 posts
    s = idx
    a = s.index('<div class="bgrid">', s.index('id="blog"'))
    b = s.index('</div>\n</div>\n</section>', a)
    cards = '\n'.join(card(q).replace('src="../img/', 'src="img/').replace(f'href="{q["slug"]}.html"', f'href="blog/{q["slug"]}.html"') for q in posts[:3])
    s = s[:a] + '<div class="bgrid">\n' + cards + '\n  ' + s[b:]
    open(idx_path, 'w').write(s)

    # sitemap
    newest = posts[0]['date'] if posts else datetime.date.today().isoformat()
    urls = [(f'{SITE}/', newest), (f'{SITE}/blog/', newest)]
    urls += [(f'{SITE}/blog/{p["slug"]}', p.get('updated', p['date'])) for p in posts]
    urls += [(f'{SITE}/privacy', '2026-12-22')]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sm += ''.join(f'  <url><loc>{u}</loc><lastmod>{d}</lastmod></url>\n' for u, d in urls)
    sm += '</urlset>\n'
    open(os.path.join(ROOT, 'sitemap.xml'), 'w').write(sm)
    print(f'{len(posts)} live posts; home shows {", ".join(p["slug"] for p in posts[:3])}')


def minify_css():
    """Write css/site.min.css and css/blog.min.css (the pages load these). Edit site.css / blog.css, never the .min files."""
    parts_re = re.compile(r'("(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\')')
    for name in ('site', 'blog'):
        src = open(os.path.join(ROOT, 'css', name + '.css')).read()
        src = re.sub(r'/\*.*?\*/', '', src, flags=re.S)
        out = []
        for i, chunk in enumerate(parts_re.split(src)):
            if i % 2:  # a quoted string: keep as is
                out.append(chunk)
                continue
            c = re.sub(r'\s+', ' ', chunk)
            c = re.sub(r'\s*([{};,>])\s*', r'\1', c)
            c = c.replace(';}', '}')
            out.append(c)
        css = ''.join(out).strip()
        open(os.path.join(ROOT, 'css', name + '.min.css'), 'w').write(css + '\n')


def stamp_assets():
    """Add ?v=<file hash> to every css/js link so browsers and Cloudflare load the new file right after a push."""
    import hashlib, glob
    files = {}
    for f in glob.glob(os.path.join(ROOT, 'css', '*.css')) + glob.glob(os.path.join(ROOT, 'js', '*.js')) + [os.path.join(ROOT, 'ga.js')]:
        if os.path.exists(f):
            rel = os.path.relpath(f, ROOT).replace(os.sep, '/')
            files[rel] = hashlib.md5(open(f, 'rb').read()).hexdigest()[:8]
    pages = glob.glob(os.path.join(ROOT, '*.html')) + glob.glob(os.path.join(ROOT, 'blog', '*.html'))
    for page in pages:
        h = open(page).read()
        new = h
        for rel, v in files.items():
            new = re.sub(r'((?:\.\./)?' + re.escape(rel) + r')(\?v=[0-9a-f]+)?(")', lambda m: m.group(1) + '?v=' + v + m.group(3), new)
        if new != h:
            open(page, 'w').write(new)


if __name__ == '__main__':
    main()
    minify_css()
    stamp_assets()
