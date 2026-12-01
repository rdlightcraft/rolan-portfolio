"""Generates work/<slug>.html case study pages from the CASES list.
Plain static HTML is committed; run `python3 tools/cases.py` after editing a case."""
import html, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
CAL = "https://calendly.com/rolancdaniel/30min"

CASES = [
  dict(slug="snapfolio", eyebrow="Product · SnapFolio", title="SnapFolio", metric="A CV in. A portfolio out.",
       img="snapfolio-snappy", mascot=True, alt="Snappy, the SnapFolio mascot, holding a phone that shows a portfolio site",
       problem="People with a strong CV have no portfolio, and building a site feels like a developer job.",
       tools=["Claude", "Prompt kit", "HTML", "Netlify or Vercel"],
       highlights=["Paste the prompt and the CV into Claude", "Get a standalone one-page site", "Publish on Netlify or Vercel", "No code needed"],
       action=("Visit SnapFolio", "https://snapfolio.snappythebuilder.com")),
  dict(slug="invoice", eyebrow="Automation · Invoices", title="Invoice processing", metric="~30 sec per invoice",
       img="invoice", alt="The n8n invoice workflow: Gmail trigger, PDF extraction, AI check, validation, duplicate lookup and Google Sheets",
       problem="Invoices arrive as PDF email attachments and someone has to type each one into a tracker. It is slow, and duplicates and typos are easy to miss.",
       tools=["n8n", "Gmail", "Google Sheets", "OpenRouter (Gemini 2.5 Flash Lite)"],
       highlights=["Duplicate protection by invoice number", "Strict don't-guess extraction", "Failure path with labeling and error logging", "Handles several attachments per email"],
       action=("Watch the walkthrough", "https://youtu.be/O24KxA6U8BE")),
  dict(slug="hiring", eyebrow="Automation · Hiring", title="Hiring assistant", metric="~10 min for 50 CVs",
       img="hiring", alt="The n8n hiring workflow with scoring, question writing, email and scheduling agents",
       problem="Recruiters spend hours reading CVs, comparing them with job descriptions, writing follow-ups, and arranging calls, and most applicants aren't a fit.",
       tools=["n8n", "Airtable", "Google Drive", "Gmail", "Google Calendar", "OpenRouter"],
       highlights=["Several AI agents with different jobs: scorer, question writer, email writer, scheduler", "A dynamic form built from AI-generated questions", "Calendar booking by an AI agent", "Every stage tracked in Airtable"],
       action=("Watch the walkthrough", "https://www.youtube.com/watch?v=ymf0FUe1AFc")),
  dict(slug="shop", eyebrow="AI assistant · Customer messages", title="Shop assistant", metric="Replies in seconds",
       img="shop", alt="The n8n Messenger assistant workflow for a toy shop",
       problem="A small online toy shop gets the same questions all day (availability, price, condition, shipping), and answering each by hand slows down sales.",
       tools=["n8n", "Facebook Graph API", "Groq", "Google Sheets", "Google Docs"],
       highlights=["Answers come only from the store's own data", "Asks which product when several match", "Prices in Philippine pesos", "Retries and a polite fallback so no customer is left without a reply"],
       action=("Watch the walkthrough", "https://youtu.be/RsKEWiVI02A")),
  dict(slug="jobs", eyebrow="Automation · Job search", title="Job search assistant", metric="Openings found, drafts ready",
       img="jobs", alt="The n8n job search workflow controlled from Slack",
       problem="Applying for jobs means searching listings, tailoring a resume for each, and writing a cover email or proposal every time.",
       tools=["n8n", "Slack", "RapidAPI JSearch", "OpenRouter", "Google Docs", "Google Drive", "Gmail"],
       highlights=["Chat-style control from Slack", "Input validation", "Duplicate checking", "Template-based document generation", "Rules so the AI never fabricates experience"],
       action=("Watch the walkthrough", "https://youtu.be/-euc2zOeC6c")),
]

def picture(c):
    n, e = c["img"], html.escape
    if c.get("mascot"):
        return (f'<picture><source type="image/avif" srcset="../assets/img/work/{n}-sm.avif 338w, ../assets/img/work/{n}-lg.avif 563w" sizes="340px">'
                f'<img src="../assets/img/work/{n}-lg.webp" width="563" height="700" alt="{e(c["alt"])}" fetchpriority="high"></picture>')
    return (f'<picture><source type="image/avif" srcset="../assets/img/work/{n}-sm.avif 640w, ../assets/img/work/{n}-lg.avif 1200w" sizes="(max-width: 1240px) 100vw, 1200px">'
            f'<img src="../assets/img/work/{n}-lg.webp" srcset="../assets/img/work/{n}-sm.webp 640w, ../assets/img/work/{n}-lg.webp 1200w" sizes="(max-width: 1240px) 100vw, 1200px" width="1200" height="596" alt="{e(c["alt"])}" fetchpriority="high"></picture>')

def page(c, nxt):
    e = html.escape
    tags = "".join(f"<span>{e(t)}</span>" for t in c["tools"])
    hl = "".join(f"<li>{e(h)}</li>" for h in c["highlights"])
    label, href = c["action"]
    desc = f'{c["title"]}: {c["metric"]}. {c["problem"]}'
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(c["title"])} | Rolan Daniel</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#FBF5EC">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Caveat:wght@600&display=swap">
<link rel="stylesheet" href="../css/tokens.css">
<link rel="stylesheet" href="../css/base.css">
<link rel="stylesheet" href="../css/hero.css">
<link rel="stylesheet" href="../css/work.css">
<link rel="stylesheet" href="../css/case.css">
<link rel="stylesheet" href="../css/about.css">
<link rel="stylesheet" href="../css/play.css">
<script type="module" src="../js/case.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <div class="wrap">
    <a class="brand" href="../" data-curtain="Rolan Daniel"><span class="brand-head" aria-hidden="true"><picture><img src="../assets/img/d/head-happy-96.webp" width="96" height="90" alt=""></picture><picture class="wink"><img src="../assets/img/d/head-wink-96.webp" width="96" height="89" alt=""></picture></span>Rolan Daniel</a>
    <ul class="links"></ul>
    <a class="btn btn-sm" href="{CAL}" target="_blank" rel="noopener">Book a call</a>
  </div>
</header>
<main id="main" class="wrap">
  <div class="case-hero">
    <a class="back" href="../#work" data-curtain="Selected builds">← All builds</a>
    <p class="eyebrow">{e(c["eyebrow"])}</p>
    <h1>{e(c["title"])}</h1>
    <p class="metric">{e(c["metric"])}</p>
  </div>
  <div class="case-shot">{picture(c)}</div>
  <div class="case-cols">
    <section><h2>The problem</h2><p>{e(c["problem"])}</p></section>
    <section><h2>Built with</h2><div class="tags">{tags}</div></section>
    <section><h2>Highlights</h2><ul>{hl}</ul></section>
  </div>
  <div class="case-actions">
    <a class="btn" href="{href}" target="_blank" rel="noopener">{e(label)} <span class="arr" aria-hidden="true">→</span></a>
    <a class="btn-link" href="{CAL}" target="_blank" rel="noopener">Want one like this? Book a call</a>
  </div>
  <a class="next" href="{nxt["slug"]}.html" data-curtain="{e(nxt["title"])}"><span class="eyebrow">Next build</span><span class="n">{e(nxt["title"])} →</span></a>
</main>
<footer class="foot">
  <div class="wrap">
    <span>© 2026 Rolan Daniel · Sta. Rosa, Laguna, PH</span>
    <span><a href="https://www.linkedin.com/in/rolan-daniel-8a2ba964/" target="_blank" rel="noopener">LinkedIn</a> · <a href="../#privacy">Privacy</a></span>
  </div>
</footer>
</body>
</html>
'''

for i, c in enumerate(CASES):
    (ROOT / "work" / f'{c["slug"]}.html').write_text(page(c, CASES[(i + 1) % len(CASES)]))
print("wrote", len(CASES), "pages")
