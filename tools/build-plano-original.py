import re
src=open('tools/plano-original.fonte.html').read()
mapa=open('mapa-de-equipe.html').read()
tema=open('plano-tema.css').read()
styles=re.findall(r'<style[^>]*>(.*?)</style>',src,re.S)

def scope_sel(sel):
    sel=sel.strip()
    if not sel: return sel
    if sel.startswith('@'): return sel
    sel=re.sub(r'^(html\s+body|html|body|:root)(?=$|[\s.:#\[>])','#pl',sel)
    if sel.startswith('#pl'): return sel
    return '#pl '+sel
def scope(css):
    out=[];i=0;n=len(css)
    while i<n:
        j=css.find('{',i)
        if j<0: out.append(css[i:]);break
        head=css[i:j].strip()
        # bloco
        depth=1;k=j+1
        while k<n and depth:
            if css[k]=='{':depth+=1
            elif css[k]=='}':depth-=1
            k+=1
        body=css[j+1:k-1]
        if head.startswith('@media') or head.startswith('@supports'):
            out.append(head+'{'+scope(body)+'}')
        elif head.startswith('@'):
            out.append(head+'{'+body+'}')
        else:
            # remove comentários do seletor
            head=re.sub(r'/\*.*?\*/','',head,flags=re.S)
            if any(x in head for x in ['.pl-shell','.db-top','.db-dock','.db-content']): i=k;continue
            sels=[scope_sel(x) for x in head.split(',')]
            out.append(','.join(sels)+'{'+body+'}')
        i=k
    return '\n'.join(out)
css_scoped=scope(styles[0])+'\n'+scope(styles[1])+'\n'+scope(tema)
# conteúdo do app
i=src.index('<div class="app">')+len('<div class="app">'); k=src.index('</footer>',i)+len('</footer>')
app=src[i:k]
nav_m=re.match(r'<nav>(.*?)</nav>',app,re.S); navin=nav_m.group(1)
navin=re.sub(r'<a class="btn nav-back"[^>]*>.*?</a>','',navin,flags=re.S)
rest=app[nav_m.end():]
script=re.findall(r'<script(?![^>]*src)[^>]*>(.*?)</script>',src,re.S)[0].replace("querySelectorAll('nav button')","querySelectorAll('#pl .pl-tabs button')")
hero='''<section class="pl-hero"><span class="pl-hero-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-2 .9-2 2v14a2 2 0 002 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/></svg></span>
<div class="pl-hero-txt"><small>Gestão de Pessoas · Equipe</small><h1>Plano original</h1><p>Escalas 6x1 e 5x2: cobertura, descanso e custo em uma visão direta.</p></div>
<a class="pl-hero-btn" href="./mapa-de-equipe.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z"/></svg><span>Mapa de Equipe</span></a></section>'''
content=f'<div id="pl" class="pl">{hero}<nav class="pl-tabs" aria-label="Seções do plano">{navin}</nav>{rest}</div>'
# casca do mapa
head_end=mapa.index('</head>')
head=mapa[:head_end]
head=head.replace('<title>Mapa de Equipe · LUNEX ERP</title>','<title>Plano original · LUNEX ERP</title>')
head=head.replace('<link rel="stylesheet" href="./mapa.css?v=1">','')  # css do mapa não é usado aqui
head=head.replace('<meta name="gestao-page" content="mapa-de-equipe">','<meta name="gestao-page" content="plano-original">')
head+=f'<style id="plano-escopo">\n{css_scoped}\n</style>\n<link rel="stylesheet" href="./plano-lunex.css?v=1">\n'
bstart=mapa.index('<body'); vstart=mapa.index('<main class="main" id="view">')
shell=mapa[bstart:vstart].replace('class="x-has-side lx-mapa"','class="x-has-side lx-mapa lx-plano"')
shell=shell.replace('<b id="lx-mtitle">Mapa de Equipe</b>','<b id="lx-mtitle">Plano original</b>')
shell=re.sub(r'(<b id="lx-page"[^>]*>)[^<]*',r'\1Plano original',shell)
tail='''<main class="main" id="view">'''+content+'''</main>
<script type="module" src="./lunex-erp.js?v=4"></script><script type="module" src="./lunex-brand.js?v=5"></script>
<script src="./mapa-shell.js?v=1"></script>
<script src="./plano-valores.js?v=2"></script>
<script>'''+script+'''</script>
</body>
</html>
'''
open('plano-original.html','w').write(head+'</head>\n'+shell+tail)
print('ok', len(head+shell+tail))
s=open('plano-original.html').read()
s=s.replace('data-r="mapa" aria-current="page"','data-r="mapa"',1).replace('data-r="plano">','data-r="plano" aria-current="page">',1)
open('plano-original.html','w').write(s); print('menu ativo', s.count('aria-current="page"'))
