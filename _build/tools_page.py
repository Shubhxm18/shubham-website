"""Builds tools.html (the /tools page).
Tools and logos come from the home page "Tools I work with" section, plus EXTRA below (tools that are only on /tools).
Run: python3 _build/tools_page.py   then   python3 _build/build.py   (adds it to the sitemap and stamps ?v= hashes)
To swap in an affiliate link later, add the tool name to AFF with its link; the button gets rel="sponsored nofollow noopener".
"""
import re, html, os, json
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
idx=open(f'{ROOT}/index.html').read()
priv=open(f'{ROOT}/privacy.html').read()
cal=re.search(r'href="(https://calendar\.google\.com/calendar/appointments/schedules/[^"]+)"',priv).group(1)
# tools from the home section (keeps names, logos, urls in sync)
i=idx.find('id="tools"'); j=idx.find('</section>',i); sec=idx[i:j]
groups=[]
for m in re.finditer(r'<h3 class="tp-title">(.*?)</h3>\s*<ul>(.*?)</ul>',sec,flags=re.S):
    items=re.findall(r'href="([^"]+)".*?src="([^"]+)".*?<span>([^<]+)</span>',m.group(2))
    groups.append((html.unescape(m.group(1)),[(n,h,s) for h,s,n in items]))
# name: (url, logo slug, group, note)
EXTRA=[
('EmailBison','https://emailbison.com','emailbison','Cold Email','Cold email for agencies and high-volume senders, with unlimited inboxes and warm-up.'),
('Salesforge','https://www.salesforge.ai','salesforge','Cold Email','Email and LinkedIn outreach with unlimited mailboxes and AI help writing each message.'),
('La Growth Machine','https://lagrowthmachine.com','la-growth-machine','LinkedIn','LinkedIn, email and X steps in one sequence, with one inbox for all replies.'),
('Skylead','https://skylead.io','skylead','LinkedIn','LinkedIn and email steps in one sequence, with if/else paths based on what the lead does.'),
('FullEnrich','https://fullenrich.com','fullenrich','Data & Enrichment','Tries many data providers one after another to find an email or phone number.'),
('Prospeo','https://prospeo.io','prospeo','Data & Enrichment','Email and mobile finder with a Chrome extension for LinkedIn and Sales Navigator.'),
('Findymail','https://www.findymail.com','findymail','Data & Enrichment','Email finder that only gives you verified emails, so bounces stay low.'),
('LeadMagic','https://leadmagic.io','leadmagic','Data & Enrichment','Low-cost email finding and enrichment, with an API that plugs into Clay.'),
('Surfe','https://www.surfe.com','surfe','Data & Enrichment','Chrome extension that finds contact details on LinkedIn and saves them to your CRM.'),
('Wiza','https://wiza.co','wiza','Data & Enrichment','Turns a LinkedIn or Sales Navigator search into a list with emails and phone numbers.'),
('Evaboot','https://evaboot.com','evaboot','Data & Enrichment','Exports clean Sales Navigator lists with emails and drops leads that do not fit.'),
('RB2B','https://www.rb2b.com','rb2b','Signals & Intent','Shows which people from US companies visit your website, with their LinkedIn profile.'),
('Warmly','https://www.warmly.ai','warmly','Signals & Intent','Shows which companies are on your website so you can reach out while they are interested.'),
('Common Room','https://www.commonroom.io','common-room','Signals & Intent','Puts buying signals from your website, community and social media in one place.'),
('UserGems','https://www.usergems.com','usergems','Signals & Intent','Tells you when past customers and champions move to a new company.'),
('TheirStack','https://theirstack.com','theirstack','Signals & Intent','Finds companies by the tools they use and the jobs they are hiring for.'),
('GlockApps','https://glockapps.com','glockapps','Verification & Warm-up','Inbox placement tests that show if your emails land in inbox, spam or promotions.'),
('Infraforge','https://www.infraforge.ai','infraforge','Infrastructure & Automation','Private cold email setup with dedicated IPs and domains you control.'),
('Maildoso','https://maildoso.ai','maildoso','Infrastructure & Automation','Low-cost inboxes for cold email, set up and ready to send.'),
('InboxKit','https://www.inboxkit.com','inboxkit','Infrastructure & Automation','Google and Microsoft inboxes on US IPs, with DNS set up for cold email.'),
('Premium Inboxes','https://premiuminboxes.com','premium-inboxes','Infrastructure & Automation','Official Google and Microsoft mailboxes, set up and ready for cold email.'),
('Attio','https://attio.com','attio','CRM','Flexible CRM you can shape around the way your team sells.'),
('Claude','https://claude.ai','claude','AI & Video','AI assistant for first drafts, account research and cleaning up lead lists.'),
('ChatGPT','https://chatgpt.com','chatgpt','AI & Video','AI assistant for quick research, rewording and first drafts.'),
('Perplexity','https://www.perplexity.ai','perplexity','AI & Video','AI search that answers with sources. Handy for researching an account before you write.'),
('HeyGen','https://www.heygen.com','heygen','AI & Video','AI avatar videos, so you can send personal video messages without filming each one.'),
('Loom','https://www.loom.com','loom','AI & Video','Quick screen and camera videos for follow-ups and walkthroughs.'),
]
# Affiliate links go here once the accounts are approved: 'Tool name': 'https://affiliate-link'
AFF={}
ORDER=['Cold Email','LinkedIn','Data & Enrichment','Signals & Intent','Verification & Warm-up','Infrastructure & Automation','CRM','AI & Video','Scheduling & Reporting']
gmap={g:list(t) for g,t in groups}
for name,url,lg,g,note in EXTRA:
    gmap.setdefault(g,[]).append((name,url,f'img/tools/{lg}.webp'))
groups=[(g,gmap[g]) for g in ORDER if g in gmap]+[(g,t) for g,t in gmap.items() if g not in ORDER]
D={
'Instantly':'Cold email sending with unlimited inboxes, warm-up and one shared inbox for replies.',
'Smartlead':'Cold email at scale with inbox rotation, warm-up and a master inbox. Popular with agencies.',
'Lemlist':'Cold email and LinkedIn steps in one sequence, with personalised images and videos.',
'Saleshandy':'Budget-friendly cold email with unlimited email accounts and sender rotation.',
'Woodpecker':'Simple cold email for small teams, with built-in deliverability checks.',
'Reply.io':'Email and LinkedIn steps in one sequence, with an AI helper for replies.',
'Mailshake':'Easy cold email sequences for small sales teams.',
'Plusvibe':'Cold email with warm-up and AI help for sorting replies.',
'Brevo':'Email marketing for newsletters and opted-in lists, not for cold email.',
'Sales Navigator':"LinkedIn's own search for finding the right people and companies with deep filters.",
'HeyReach':'LinkedIn outreach from many sender accounts, managed from one inbox. Built for agencies.',
'Gojiberry':'Finds people showing buying signals on LinkedIn and starts the conversation.',
'Dripify':'Cloud LinkedIn automation for connection requests and message sequences.',
'Expandi':'Cloud LinkedIn outreach with smart sequences and safe daily limits.',
'Waalaxy':'Beginner-friendly LinkedIn prospecting with simple ready-made campaigns.',
'Linked Helper':'Desktop LinkedIn automation that gives you a lot of control.',
'Dux-Soup':'LinkedIn automation that runs inside your browser.',
'PhantomBuster':'Pulls lists and automates actions on LinkedIn and other sites.',
'Getsales':'LinkedIn and email outreach across many accounts for teams.',
'Apollo':'Large B2B contact database with built-in sequences. A good place to start.',
'Clay':'Pulls data from many providers into one table and enriches leads with AI.',
'ZoomInfo':'Enterprise-level company and contact data for bigger sales teams.',
'Cognism':'B2B contact data with checked mobile numbers, strong in Europe.',
'Lusha':'Quick contact lookups from a Chrome extension.',
'Seamless.AI':'Real-time search for work emails and phone numbers.',
'Hunter':'Finds and checks work emails from a company website.',
'Snov.io':'Email finder, verifier and simple sequences in one place.',
'ZeroBounce':'Email verification plus tools to check your sender reputation.',
'NeverBounce':'Bulk email list cleaning before you send.',
'MillionVerifier':'Low-cost bulk email verification for big lists.',
'Bouncer':'Email verification that also handles catch-all addresses.',
'Kickbox':'Email verification from a long-running provider.',
'Warmbox':'Inbox warm-up to build trust with email providers.',
'Warmy':'Warm-up plus inbox placement tests.',
'MailReach':'Warm-up and tests that show whether you land in inbox or spam.',
'Google Workspace':'Inboxes on your own domains. The base of most cold email setups.',
'Microsoft 365':'Outlook inboxes on your domains. A good mix alongside Google.',
'Zapmail':'Google inboxes with domains and DNS set up for cold email.',
'Mailforge':'Quick, low-cost inboxes and domains set up for cold email.',
'n8n':'Workflow automation you can self-host. Great for AI agents.',
'Zapier':'Connects your apps with no code.',
'Make':'Visual builder for multi-step automations.',
'HubSpot':'CRM with a solid free plan plus sales and marketing tools.',
'Salesforce':'Enterprise CRM for larger sales teams.',
'Pipedrive':'Simple pipeline CRM that salespeople like to use.',
'Zoho CRM':'Affordable CRM inside the Zoho suite.',
'Close':'CRM for inside sales teams with email built in.',
'GoHighLevel':'All-in-one CRM and marketing platform for agencies.',
'ActiveCampaign':'Email marketing automation with a built-in CRM.',
'Calendly':'Booking links so prospects pick a time that suits them.',
'Cal.com':'Open-source booking links you can customise.',
'Chili Piper':'Instant booking and routing for inbound leads.',
'Google Sheets':'Lead lists, tracking and simple reports.',
'Slack':'Team chat and instant alerts when a prospect replies.',
}
D.update({n:note for n,_,_,_,note in EXTRA})
INTRO={
'Cold Email':'Where the emails actually get sent from.',
'LinkedIn':'For finding people on LinkedIn and messaging them.',
'Data & Enrichment':'Where the lead lists come from.',
'Verification & Warm-up':'Keeps your emails out of spam.',
'Infrastructure & Automation':'Inboxes, domains and the glue between tools.',
'CRM':'Where every lead and deal is tracked.',
'Scheduling & Reporting':'Booking the call and keeping score.',
'Signals & Intent':'Shows who is ready to talk right now.',
'AI & Video':'Research, writing and personal videos.',
}
def slug(t): return re.sub(r'[^a-z0-9]+','-',t.lower()).strip('-')
chips=''.join(f'<a href="#{slug(g)}">{html.escape(g)}</a>' for g,_ in groups)
total=sum(len(t) for _,t in groups)
secs=[]
for n,(g,tools) in enumerate(groups,1):
    cards=''
    for name,url,src in tools:
        d=D.get(name,'')
        cards+=f'''<li class="tc"><div class="tc-top"><span class="tc-logo"><img src="{src}" alt="" width="48" height="48" loading="lazy"></span><h3>{html.escape(name)}</h3></div><p>{html.escape(d)}</p><a class="tc-go" href="{AFF.get(name,url)}" target="_blank" rel="{'sponsored nofollow noopener' if name in AFF else 'noopener'}">Visit {html.escape(name)}<span aria-hidden="true"> ↗</span></a></li>'''
    secs.append(f'''<section class="tg" id="{slug(g)}" aria-labelledby="h-{slug(g)}">
  <div class="tg-head"><span class="tg-num">{n:02d}</span><div><h2 id="h-{slug(g)}">{html.escape(g)}</h2><p>{html.escape(INTRO.get(g,''))}</p></div><span class="tg-count">{len(tools)} tools</span></div>
  <ul class="tgrid">{cards}</ul>
</section>''')
head=priv[:priv.index('<style>')]
head=head.replace('<title>Privacy Policy | Shubham Naliyapara</title>','<title>Tools I Use for Cold Email and LinkedIn Outreach | Shubham Naliyapara</title>')
head=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="The cold email, LinkedIn, data, verification and CRM tools I work with to book B2B meetings, grouped by job with a short note on each.">',head)
head=head.replace('https://shubhamnaliyapara.com/privacy','https://shubhamnaliyapara.com/tools')
T='Tools I Use for Cold Email and LinkedIn Outreach | Shubham Naliyapara'
DESC=f'The {total} cold email, LinkedIn, data, intent, CRM and AI tools I work with to book B2B meetings, grouped by job with a short note on each.'
head=re.sub(r'<meta name="description" content="[^"]*">',f'<meta name="description" content="{DESC}">',head)
items=[{'@type':'ListItem','position':i+1,'name':n,'url':AFF.get(n,u)} for i,(n,u,_) in enumerate(t for _,ts in groups for t in ts)]
ld={'@context':'https://schema.org','@graph':[
 {'@type':'CollectionPage','name':'Tools I work with','url':'https://shubhamnaliyapara.com/tools','description':DESC,'author':{'@type':'Person','name':'Shubham Naliyapara','url':'https://shubhamnaliyapara.com/'}},
 {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Home','item':'https://shubhamnaliyapara.com/'},{'@type':'ListItem','position':2,'name':'Tools','item':'https://shubhamnaliyapara.com/tools'}]},
 {'@type':'ItemList','name':'Cold email and LinkedIn outreach tools','numberOfItems':total,'itemListElement':items}]}
og=f'''<meta property="og:type" content="website">
<meta property="og:title" content="Tools I work with | Shubham Naliyapara">
<meta property="og:description" content="{DESC}">
<meta property="og:url" content="https://shubhamnaliyapara.com/tools">
<meta property="og:image" content="https://shubhamnaliyapara.com/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld,separators=(',',':'))}</script>
'''
head=head.replace('<link rel="canonical"',og+'<link rel="canonical"',1)
style='''<style>
.lhd{position:sticky;top:0;z-index:20;background:var(--night);border-bottom:1px solid var(--yellow)}
.lhd .bar{height:80px;padding:0 32px;display:flex;align-items:center;justify-content:space-between}
.lhd .back{color:var(--offwhite);font-size:15px;text-decoration:none;margin-right:20px}
.lhd .back:hover{color:var(--yellow)}
@media (max-width:520px){.lhd .bar{padding:0 14px;height:64px}.lhd .name{font-size:14px}.lhd .back{display:none}.lhd .cta{height:40px;padding:0 12px;font-size:12px}}
.th{position:relative;overflow:hidden;padding:clamp(56px,9vh,110px) var(--gut) clamp(40px,6vh,72px);text-align:center}
.th .wrap{max-width:860px;margin:0 auto;position:relative;z-index:1}
.th h1{font-size:clamp(38px,5.6vw,72px);font-weight:800;line-height:1.02;letter-spacing:-.02em;margin:18px 0 16px;color:var(--offwhite)}
.th .lead{font-size:clamp(16px,1.4vw,19px);line-height:1.6;color:rgba(242,244,241,.78);max-width:640px;margin:0 auto}
.th .stat{display:inline-flex;gap:10px;align-items:baseline;margin-top:26px;font-family:var(--hand);font-size:26px;color:var(--yellow);rotate:-2deg}
.th .stat b{font-family:var(--cond);font-weight:400;font-size:46px;color:var(--yellow);line-height:1}
.th .ttiles{position:absolute;inset:0;pointer-events:none}
.th .tt{position:absolute;width:56px;aspect-ratio:1;border-radius:14px;background:#fff;display:grid;place-items:center;box-shadow:0 10px 24px rgba(0,0,0,.4);rotate:var(--r)}
.th .tt img{width:64%;height:64%;object-fit:contain}
.th .x1{left:7%;top:18%;--r:-10deg}.th .x2{left:13%;bottom:16%;--r:8deg}.th .x3{right:8%;top:20%;--r:9deg}.th .x4{right:14%;bottom:14%;--r:-7deg}.th .x5{left:3%;top:52%;--r:5deg}.th .x6{right:3%;top:50%;--r:-5deg}
@media (max-width:900px){.th .tt{display:none}}
@media (prefers-reduced-motion:no-preference){.th .tt{animation:bob 5s ease-in-out infinite}.th .t2,.th .x4{animation-delay:-2s}.th .t5,.th .x6{animation-delay:-3.5s}}
.disc{max-width:720px;margin:26px auto 0;font-size:13.5px;line-height:1.6;color:rgba(242,244,241,.62)}
.disc b{color:var(--offwhite);font-weight:600}
.chips{position:sticky;top:80px;z-index:15;background:var(--offwhite);border-bottom:1.5px solid var(--ink)}
.chips .in{display:flex;gap:8px;overflow-x:auto;padding:12px var(--gut);max-width:1280px;margin:0 auto;scrollbar-width:none}
.chips .in::-webkit-scrollbar{display:none}
.chips a{flex:none;border:1.5px solid var(--ink);border-radius:999px;padding:7px 14px;font-size:13.5px;font-weight:600;color:var(--ink);text-decoration:none;transition:background .2s,transform .2s}
.chips a:hover,.chips a.on{background:var(--yellow);transform:rotate(-2deg)}
@media (max-width:520px){.chips{top:64px}}
.tlist{max-width:1280px;margin:0 auto;padding:clamp(36px,6vh,64px) var(--gut) clamp(48px,8vh,96px)}
.tg{scroll-margin-top:150px;margin-top:clamp(40px,6vh,64px)}
.tg:first-child{margin-top:0}
.tg-head{display:flex;align-items:center;gap:18px;border-bottom:2px solid var(--ink);padding-bottom:14px;margin-bottom:22px}
.tg-num{font-family:var(--hand);font-weight:600;font-size:30px;width:52px;height:52px;flex:none;display:grid;place-items:center;position:relative}
.tg-num::before{content:"";position:absolute;inset:0;border:2.5px solid var(--yellow);border-radius:52% 48% 55% 45%/50% 55% 45% 50%;transform:rotate(-8deg)}
.tg-head h2{font-size:clamp(22px,2.4vw,30px);font-weight:800;line-height:1.1;margin:0}
.tg-head p{margin:4px 0 0;font-size:15px;opacity:.75}
.tg-count{margin-left:auto;font-family:var(--cond);font-size:20px;letter-spacing:.06em;text-transform:uppercase;background:var(--ink);color:var(--yellow);padding:6px 10px 3px;border-radius:4px;rotate:2deg;flex:none}
.tgrid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
@media (max-width:1024px){.tgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:600px){.tgrid{grid-template-columns:1fr}.tg-count{display:none}.tg-head{gap:12px}}
.tc{background:#fff;border:1.5px solid var(--ink);border-radius:10px;padding:18px 18px 16px;display:flex;flex-direction:column;transition:transform .25s ease,box-shadow .25s ease}
.tc:hover{transform:translate(-3px,-3px);box-shadow:6px 6px 0 var(--yellow)}
.tc-top{display:flex;align-items:center;gap:12px}
.tc-logo{width:52px;height:52px;flex:none;border-radius:12px;background:#fff;display:grid;place-items:center;box-shadow:0 6px 14px rgba(22,23,27,.16),inset 0 -2px 0 rgba(22,23,27,.1);border:1px solid rgba(22,23,27,.08)}
.tc-logo img{width:62%;height:62%;object-fit:contain}
.tc h3{font-size:18px;font-weight:700;margin:0;color:var(--ink)}
.tc p{font-size:14.5px;line-height:1.55;color:rgba(22,23,27,.78);margin:12px 0 16px;flex:1}
.tc-go{align-self:flex-start;font-size:14px;font-weight:700;color:var(--ink);text-decoration:none;background:linear-gradient(transparent 62%,var(--yellow) 62%);padding:0 2px}
.tc-go:hover{background:var(--yellow)}
.tcta{text-align:center;padding:clamp(56px,9vh,100px) var(--gut)}
.tcta h2{font-size:clamp(28px,3.6vw,46px);font-weight:800;line-height:1.08;margin:12px 0 12px;color:var(--offwhite)}
.tcta p{color:rgba(242,244,241,.75);font-size:17px;max-width:560px;margin:0 auto 26px;line-height:1.6}
.tcta .hand{font-family:var(--hand);font-size:26px;color:var(--yellow);rotate:-3deg;display:inline-block;margin-top:18px}
</style>
'''
tiles=[('instantly','x1'),('heyreach','x2'),('clay','x3'),('apollo','x4'),('smartlead','x5'),('hubspot','x6')]
tiles_html=''.join(f'<span class="tt {c}"><img src="img/tools/{n}.webp" alt="" width="48" height="48"></span>' for n,c in tiles)
header=priv[priv.index('<header class="lhd">'):priv.index('</header>')+9]
ft=idx[idx.index('<footer class="ft">'):idx.index('</footer>')+9]
ft=ft.replace('href="#top"','href="/"')
for a in ['services','cases','results','about','hire']: ft=ft.replace(f'href="#{a}"',f'href="/#{a}"')
ft=ft.replace('href="blog/index.html"','href="/blog/"').replace('href="privacy.html"','href="/privacy"')
ft=ft.replace('<a href="/tools">Tools</a>','<a href="/tools" aria-current="page">Tools</a>')
body=f'''<body>
{header}
<main>
<section class="zone dark th">
  <div class="ttiles" aria-hidden="true">{tiles_html}</div>
  <div class="wrap">
    <p class="kicker">Tools</p>
    <h1>Tools I <span class="mk">work with</span></h1>
    <p class="lead">The cold email, LinkedIn, data, intent, CRM and AI tools I use and set up for clients, grouped by the job they do, with a short note on each.</p>
    <p class="stat"><b>{total}</b> tools, {len(groups)} jobs</p>
    <p class="disc"><b>Heads up:</b> some links on this page may be affiliate links. If you sign up through one, I may earn a commission at no extra cost to you. It never changes what I recommend.</p>
  </div>
</section>
<nav class="chips" aria-label="Tool groups"><div class="in">{chips}</div></nav>
<div class="zone light"><div class="tlist">
{chr(10).join(secs)}
</div></div>
<section class="zone dark tcta">
  <p class="kicker">Not sure where to start?</p>
  <h2>Let me pick the <span class="mk">right stack</span> for you</h2>
  <p>Tell me who you want to reach. I'll tell you which of these you actually need, and which ones you can skip.</p>
  <a class="cta big" href="{cal}" target="_blank" rel="noopener">Book a 15-min call</a><br>
  <span class="hand" aria-hidden="true">no tool you don't need</span>
</section>
</main>
{ft}
<script src="js/tools.js" defer></script>
</body>
</html>
'''
import datetime
body=body.replace('</body>',f'<!-- updated: {datetime.date.today().isoformat()} -->\n</body>',1)
open(f'{ROOT}/tools.html','w').write(head+style+'</head>\n'+body)
# keep the tool count on the home page button in sync
idx2=re.sub(r'(<span class="hand tools-note"[^>]*>)\d+ tools',lambda m:f'{m.group(1)}{total} tools',open(f'{ROOT}/index.html').read())
open(f'{ROOT}/index.html','w').write(idx2)
missing=[n for g,t in groups for n,_,_ in t if n not in D]
print('groups',len(groups),'tools',total,'missing desc',missing)
