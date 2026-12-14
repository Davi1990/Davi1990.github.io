from pathlib import Path
from html import escape as esc
import re,json
root=Path(__file__).resolve().parent.parent
papers=json.loads(Path(__file__).with_name('pubs.json').read_text())
def badge(p):
    return '<span class="badge">'+('Reviewed preprint' if p.get('reviewed') else 'Preprint')+'</span>' if p.get('preprint') else ''
highlights={
 0:"In 90 patients, we found differences in frontal and limbic circuits before treatment that distinguished people who later responded to TMS.",
 1:"In a sham-controlled trial, we detected a change in excitability at the stimulation site by the third day of treatment.",
 2:"Recordings from 35 mice showed that psilocybin changed patterns of burst firing differently across brain regions.",
 8:"We used direct electrical stimulation in people with epilepsy to map how the cortex responds to a pulse.",
 11:"We modeled how activity traveling back from distant regions contributes to the EEG response after stimulation."
}
code={8:"https://github.com/Davi1990/Momi_et_al_2024",11:"https://github.com/GriffithsLab/PyTepFit"}
def feature(i):
    p=papers[i]
    more=f'<a href="{code[i]}" class="text-link">View code</a>' if i in code else ''
    return f'''        <article class="paper">
          <div class="venue">{esc(p["journal"])}{badge(p)}<time>{p["year"]}</time></div>
          <div><h3><a href="{p["url"]}">{esc(p['title'])}</a></h3><p>{highlights[i]}</p></div>
          <div class="pub-actions"><a href="{p["url"]}" class="text-link">{"Preprint" if p.get("preprint") else "Read paper"}</a>{more}</div>
        </article>'''
def listing(i):
    p=papers[i]
    author=esc(p["fullAuthors"]).replace("Momi D","<strong>Momi D</strong>")
    autshort=esc(p["authors"]).replace("Momi D","<strong>Momi D</strong>")
    short=len(p['fullAuthors'])>95
    authors=f'<p class="short">{autshort}</p><p class="full" hidden>{author}</p>' if short else f'<p class="full">{author}</p>'
    toggle='<button type="button" class="author-toggle" aria-expanded="false">All authors</button>' if short else ''
    link=f'<a href="{code[i]}">View code</a>' if i in code else ''
    return f'''    <article class="paper" data-year="{p['year']}" data-topic="{p['topic']}" data-kind="{'preprint' if p.get('preprint') else 'article'}">
      <time>{p['year']}</time>
      <div>
        <div class="venue">{esc(p['journal'])}{badge(p)}</div>
        <h3><a href="{p['url']}">{esc(p['title'])}</a></h3>
        {authors}
        <div class="details"><a href="{p['url']}">{'Read preprint' if p.get('preprint') else 'Read paper'}</a>{toggle}{link}</div>
      </div>
    </article>'''
index=root/'index.html'
home=index.read_text()
home=re.sub(r'(<div class="highlights">).*?(\n      </div>\n      <div class="pub-bottom")',lambda m:m[1]+'\n'+'\n'.join(feature(i) for i in highlights)+m[2],home,flags=re.S)
index.write_text(home)
top=home.split('<main')[0]
top=top.replace('href="assets/','href="../assets/').replace('src="assets/','src="../assets/').replace('href="#home" aria-current="location"','href="../#home"').replace('href="#home"','href="../#home"').replace('href="#publications"','href="#main" aria-current="page"')
for anchor in ['research','talks','about','community']:top=top.replace(f'href="#{anchor}"',f'href="../#{anchor}"')
top=re.sub('<title>.*?</title>','<title>Publications | Davide Momi, PhD</title>',top)
top=re.sub('<meta name="description".*?>','<meta name="description" content="Search Davide Momi’s journal articles and preprints by title, author, topic, journal, or year.">',top)
top=top.replace('rel="canonical" href="https://davi1990.github.io/"','rel="canonical" href="https://davi1990.github.io/publications/"')
top=top.replace('</head>','  <script src="../assets/archive.js" defer></script>\n</head>')
footer=home[home.index('<footer'):home.index('</footer>')+9]
topics=''.join(f'<option>{a}</option>' for a in sorted(set(p['topic'] for p in papers)))
years=''.join(f'<option>{a}</option>' for a in sorted(set(p['year'] for p in papers),reverse=True))
body=f'''<main id="main" class="archive">
  <div class="wrap band">
    <div class="eyebrow">Davide Momi, PhD</div>
    <header class="bar-archive">
      <h1>Publications</h1>
      <a class="text-link" href="https://scholar.google.com/citations?user=I-BACCgAAAAJ&amp;hl=en">Google Scholar</a>
    </header>
    <form class="filters" role="search">
      <label class="search"><svg class="icon" aria-hidden="true"><use href="#search"/></svg><input type="search" aria-label="Search publications" name="q" placeholder="Title, author, journal, or DOI"></label>
      <label><select aria-label="Filter by topic" name="topic"><option value="">All topics</option>{topics}</select></label>
      <label><select aria-label="Filter by publication type" name="kind"><option value="">All types</option><option value="article">Journal articles</option><option value="preprint">Preprints</option></select></label>
      <label><select aria-label="Filter by year" name="year"><option value="">All years</option>{years}</select></label>
    </form>
    <div class="filter-summary"><span role="status" id="count">{len(papers)} publications</span><button type="reset" form="filter" hidden>Clear filters</button></div>
    <p id="empty" hidden>No publications match those filters. Try a different term or clear the filters.</p>
    <div id="results">
'''
body=body.replace('class="filters"','id="filter" class="filters"')
order=sorted(range(len(papers)),key=lambda i:(-papers[i]['year'],bool(papers[i].get('preprint'))))
(root/'publications/index.html').write_text(top+body+'\n'.join(listing(i) for i in order)+'\n    </div>\n  </div>\n</main>\n'+footer+'\n</body>\n</html>\n')
