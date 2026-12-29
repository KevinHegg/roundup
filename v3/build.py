from pathlib import Path
import sys
here=Path(__file__).resolve().parent
def read(name):
    return (here/name).read_text()
js='\n'.join(read(n+'.js') for n in ['levels','pars','game','art','sprites','sound','guide','share','ui','controls'])
html=read('template.html').replace('<!-- SCENE -->',read('scene.svg')).replace('/* BUNDLE */',js)
(here/'index.html').write_text(html)
if '--live' in sys.argv:
    (here.parent/'index.html').write_text(html)
