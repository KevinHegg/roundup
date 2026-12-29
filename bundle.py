from pathlib import Path
html=Path('index.in').read_text().replace('/* BUNDLE */','\n'.join(Path(i+'.js').read_text() for i in ('darts','game','levels','art','ui')))
Path('index.html').write_text(html)
