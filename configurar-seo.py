from pathlib import Path
from urllib.parse import urlparse
import re, html
base=input("URL publica completa del portfolio (incluye repositorio si procede): ").strip().rstrip("/")+"/"
assert urlparse(base).scheme=="https" and urlparse(base).netloc, "Introduce una URL HTTPS valida"
root=Path(__file__).resolve().parent
urls=[]
for p in sorted(root.rglob("*.html")):
 rel=p.relative_to(root).as_posix(); url=base+("" if rel=="index.html" else rel); urls.append(url)
 text=p.read_text(encoding="utf-8"); text=re.sub(r'<!-- SEO-URL -->.*?<!-- /SEO-URL -->',"",text,flags=re.S)
 image="assets/retrato.webp" if not rel.startswith("proyectos/") else "assets/"+p.stem+".webp"
 tags=f'<!-- SEO-URL --><link rel="canonical" href="{html.escape(url)}"><meta property="og:url" content="{html.escape(url)}"><meta property="og:image" content="{html.escape(base+image)}"><meta name="twitter:image" content="{html.escape(base+image)}"><!-- /SEO-URL -->'
 p.write_text(text.replace("</head>",tags+"</head>"),encoding="utf-8")
(root/"sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+"\n".join("<url><loc>"+html.escape(u)+"</loc></url>" for u in urls)+"\n</urlset>\n",encoding="utf-8")
(root/"robots.txt").write_text("User-agent: *\nAllow: /\nSitemap: "+base+"sitemap.xml\n",encoding="utf-8")
print("SEO de URL configurado. Sube los HTML, sitemap.xml y robots.txt actualizados.")
