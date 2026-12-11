#!/usr/bin/env python3
"""Build a Past Enlighten blog post from a small JSON spec.

Usage:  python3 tools/make_post.py path/to/spec.json

Creates blog/<slug>.html (copying the layout, header, footer and scripts of
blog/lahore-fort-timings-tickets.html), then registers the post in
pe-api/new_posts.json, sitemap.xml and llms.txt. Run from the repo root.
Safe to re-run for the same slug: the page is rewritten, registry entries are
updated in place (never duplicated).

Spec fields (all text may contain <a>, <strong>, <em> HTML):
  slug, title (H1), seo_title (<=43 chars, " | Past Enlighten" is added),
  description (120-155 chars), category, published_on (YYYY-MM-DD),
  sort_order (int, lower = earlier on the blog page; use the next lower number),
  image (images/x.webp), image_alt, share_image (images/x.jpg, 1200x630),
  quick_answer, sections: [{h2, paras:[...], bullets:[...], after_paras:[...]}],
  video (optional): {src, poster, name, description, duration "PT28S",
                     uploadDate, caption},
  tour (booking slug, e.g. lahore-heritage-walk), sources (html, optional)
A section whose h2 ends with "?" also becomes an FAQPage question; its answer is
the first paragraph.
"""
import html, json, re, sys
from datetime import date

TEMPLATE = 'blog/lahore-fort-timings-tickets.html'
SITE = 'https://pastenlighten.com'
P = 'class="mt-4 text-slate-700 leading-relaxed"'
H2 = 'class="font-cinzel text-xl sm:text-2xl font-bold text-brand-900 mt-10"'
UL = 'class="mt-3 list-disc pl-5 text-slate-700 leading-relaxed"'
LI = 'class="py-1"'


def esc(s):
    return html.escape(s, quote=True).replace('&quot;', '"')


def plain(s):
    return html.unescape(re.sub(r'<[^>]+>', '', s)).strip()


def nice_date(iso):
    d = date.fromisoformat(iso)
    return f"{d.day} {d.strftime('%B %Y')}"


def build(spec):
    t = open(TEMPLATE, encoding='utf-8').read()
    i_title = t.index('<title>')
    i_style = t.index('<style id="past-enlighten-readable-colors">')
    i_hero = t.index('<section class="bg-brand-950 text-white">')
    i_tail = t.index('</article></main>')
    pre, mid, tail = t[:i_title], t[i_style:i_hero], t[i_tail:]

    url = f"{SITE}/blog/{spec['slug']}.html"
    seo = spec['seo_title']
    desc = spec['description']
    share = f"{SITE}/{spec['share_image']}"
    secs = spec['sections']
    faq = [{"@type": "Question", "name": plain(s['h2']),
            "acceptedAnswer": {"@type": "Answer", "text": plain(s['paras'][0])}}
           for s in secs if s['h2'].endswith('?') and s.get('paras')]
    article = {"@context": "https://schema.org", "@type": "Article", "headline": spec['title'],
               "description": desc, "datePublished": spec['published_on'],
               "dateModified": spec['published_on'], "mainEntityOfPage": url, "image": share,
               "author": {"@type": "Organization", "name": "Past Enlighten"},
               "publisher": {"@type": "Organization", "name": "Past Enlighten", "url": SITE + "/"}}
    v = spec.get('video')
    if v:
        article['video'] = [{"@type": "VideoObject", "name": v['name'], "description": v['description'],
                             "thumbnailUrl": f"{SITE}/{v['poster']}", "uploadDate": (v['uploadDate'] if 'T' in v['uploadDate'] else v['uploadDate'] + "T12:00:00+05:00"),
                             "contentUrl": f"{SITE}/{v['src']}", "duration": v['duration']}]
    crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
        {"@type": "ListItem", "position": 2, "name": "Travel blog", "item": SITE + "/blog/index.html"},
        {"@type": "ListItem", "position": 3, "name": spec['title'], "item": url}]}
    ld = lambda o: '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False) + '</script>\n'
    head = (f'<title>{esc(seo)} | Past Enlighten</title>\n<meta name="description" content="{esc(desc)}">\n'
            f'<link rel="canonical" href="{url}">\n<meta property="og:type" content="article">\n'
            f'<meta property="og:site_name" content="Past Enlighten">\n<meta property="og:title" content="{esc(seo)}">\n'
            f'<meta property="og:description" content="{esc(desc)}">\n<meta property="og:url" content="{url}">\n'
            f'<meta property="og:image" content="{share}">\n<meta name="twitter:card" content="summary_large_image">\n'
            + ld(article) + ld(crumbs) + (ld({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": faq}) if faq else ''))

    base = spec['image'][:-5]  # strip .webp
    hero = (f'<section class="bg-brand-950 text-white"><div class="max-w-4xl mx-auto px-4 py-12">'
            f'<nav class="text-xs text-slate-300" aria-label="Breadcrumb"><a href="../index.html" class="underline">Home</a> / '
            f'<a href="index.html" class="underline">Travel Guides</a> / {esc(spec["title"])}</nav>'
            f'<p class="mt-5 text-amber-400 font-bold tracking-widest text-[11px] uppercase">{esc(spec["category"])}</p>'
            f'<h1 class="font-cinzel text-3xl sm:text-5xl font-extrabold leading-tight mt-2">{esc(spec["title"])}</h1>'
            f'<p class="mt-3 text-sm text-slate-300" data-updated><time datetime="{spec["published_on"]}">Updated {nice_date(spec["published_on"])}</time> · By the Past Enlighten local guides, Lahore</p>'
            f'<p class="mt-4 max-w-3xl text-slate-200 leading-relaxed">{esc(desc)}</p></div></section>'
            f'<article class="max-w-4xl mx-auto px-4 py-10"><img src="../{spec["image"]}" srcset="../{base}-sm.webp 720w, ../{spec["image"]} 1600w" '
            f'sizes="(min-width:900px) 864px, 100vw" alt="{esc(spec["image_alt"])}" class="w-full h-64 sm:h-96 object-cover rounded-2xl" loading="eager" decoding="async" fetchpriority="high">'
            f'<div class="mt-6"><div class="mt-2 p-5 rounded-2xl bg-brand-100 border border-brand-800/10 text-slate-800 leading-relaxed">'
            f'<strong>Quick answer:</strong> {spec["quick_answer"]}</div>\n')
    body = ''
    md = []
    for s in secs:
        body += f'<h2 {H2}>{s["h2"]}</h2>\n'
        md.append('## ' + plain(s['h2']) + '\n')
        for p in s.get('paras', []):
            body += f'<p {P}>{p}</p>\n'
            md.append(plain(p) + '\n')
        if s.get('bullets'):
            body += f'<ul {UL}>' + ''.join(f'<li {LI}>{b}</li>' for b in s['bullets']) + '</ul>\n'
            md.append('\n'.join('- ' + plain(b) for b in s['bullets']) + '\n')
        for p in s.get('after_paras', []):
            body += f'<p {P}>{p}</p>\n'
            md.append(plain(p) + '\n')
        if s.get('video_here') and v:
            body += (f'<figure class="mt-6 max-w-xs mx-auto"><video class="w-full block rounded-2xl border border-stone-200 bg-black" '
                     f'src="../{v["src"]}" poster="../{v["poster"]}" controls muted loop playsinline preload="none" width="540" height="960" '
                     f'aria-label="{esc(v["name"])}"></video><figcaption class="text-xs text-slate-500 mt-2 text-center">{v["caption"]}</figcaption></figure>\n')
    if spec.get('sources'):
        body += f'<p {P}><strong>Sources:</strong> {spec["sources"]}</p></div>'
    else:
        body += '</div>'
    cta_tour = spec.get('tour', 'lahore-heritage-walk')
    cta = (f'<div class="mt-8 p-6 rounded-2xl bg-brand-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div>'
           f'<h2 class="font-cinzel text-xl font-bold">Explore with Past Enlighten</h2><p class="text-sm text-stone-200 mt-1">Ask about route options, dates and what is included. Confirm the price and itinerary in writing before you book.</p></div>'
           f'<div class="flex flex-wrap gap-2"><a href="../booking.html?tour={cta_tour}" class="bg-white text-brand-900 font-bold text-sm px-5 py-2.5 rounded-full">Book a tour</a>'
           f'<a href="https://wa.me/923344770455?text=Hello%20Past%20Enlighten%2C%20please%20help%20me%20plan%20a%20trip." class="bg-emerald-600 text-white font-bold text-sm px-5 py-2.5 rounded-full">WhatsApp</a></div></div>'
           f'<h2 class="font-cinzel text-xl font-bold text-brand-900 mt-10">Continue planning</h2><div class="grid sm:grid-cols-2 gap-3 mt-3">'
           f'<a class="block p-4 rounded-xl border border-stone-200 hover:border-brand-800 font-bold text-brand-900" href="../index.html">Explore all Past Enlighten tours</a>'
           f'<a class="block p-4 rounded-xl border border-stone-200 hover:border-brand-800 font-bold text-brand-900" href="index.html">Browse all travel guides</a></div>'
           f'<p class="text-xs text-slate-500 mt-8">Travel conditions, access, schedules and prices can change. Confirm current details locally before departure.</p>')
    # tail currently starts with "</article></main>"; drop the template's CTA (already excluded since we cut at </article>)
    page = pre + head + mid + hero + body + cta + tail
    open(f"blog/{spec['slug']}.html", 'w', encoding='utf-8').write(page)

    # registry (admin listing) ---------------------------------------------
    reg_path = 'pe-api/new_posts.json'
    reg = json.load(open(reg_path, encoding='utf-8'))
    entry = {"slug": spec['slug'], "title": spec['title'], "category": spec['category'], "summary": desc,
             "image": spec['image'], "image_alt": spec['image_alt'],
             "body": f"**Quick answer:** {plain(spec['quick_answer'])}\n\n" + '\n'.join(md),
             "static_page": f"blog/{spec['slug']}.html", "published_on": spec['published_on'],
             "status": "published", "sort_order": spec['sort_order']}
    for k, e in enumerate(reg):
        if e['slug'] == spec['slug']:
            reg[k] = entry
            break
    else:
        reg.append(entry)
    json.dump(reg, open(reg_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(reg_path, 'a').write('\n')

    # sitemap ---------------------------------------------------------------
    sm = open('sitemap.xml', encoding='utf-8').read()
    if url not in sm:
        sm = sm.replace('</urlset>', f'  <url><loc>{url}</loc><lastmod>{spec["published_on"]}</lastmod></url>\n</urlset>')
        open('sitemap.xml', 'w', encoding='utf-8').write(sm)

    # llms.txt --------------------------------------------------------------
    ll = open('llms.txt', encoding='utf-8').read()
    line = f"- [{spec['title']}]({url}): {desc}\n"
    if url not in ll:
        marker = [m for m in re.finditer(r'^- \[[^\]]+\]\(https://pastenlighten.com/blog/[^)]+\.html\):.*\n', ll, re.M)]
        pos = marker[-1].end() if marker else len(ll)
        ll = ll[:pos] + line + ll[pos:]
        open('llms.txt', 'w', encoding='utf-8').write(ll)
    print('built', f"blog/{spec['slug']}.html", len(page), 'bytes;', len(faq), 'FAQ items')


if __name__ == '__main__':
    build(json.load(open(sys.argv[1], encoding='utf-8')))
