#!/usr/bin/env python3
from pathlib import Path
import base64,sys
root=Path(__file__).resolve().parent
out=Path(sys.argv[1]) if len(sys.argv)>1 else root/'preview.html'
image='data:image/png;base64,'+base64.b64encode((root/'assets/hero.png').read_bytes()).decode('ascii')
css=(root/'styles.css').read_text().replace('assets/hero.png',image)
html=(root/'index.html').read_text().replace('<link rel="stylesheet" href="styles.css">','<style>\n'+css+'\n</style>')
for file in ('data.js','app.js'):
    js=(root/file).read_text()
    html=html.replace(f'<script src="{file}"></script>','<script>\n'+js+'\n</script>')
out.write_text(html)
print(out, out.stat().st_size)
