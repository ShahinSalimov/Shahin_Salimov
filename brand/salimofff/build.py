import os
S = "M82 38 C82 22 38 20 38 42 C38 62 82 58 82 80 C82 100 36 98 36 82"
DEFS = '''<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>
<linearGradient id="g2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#f97316"/><stop offset="1" stop-color="#ec4899"/></linearGradient>
</defs>'''
def wrap(body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="480" height="480">{DEFS}<rect width="240" height="240" rx="28" fill="#0b1020"/>{body}</svg>'
def s(stroke, w=13, tx=60, ty=60, sc=1.0):
    return f'<path d="{S}" transform="translate({tx} {ty}) scale({sc})" fill="none" stroke="{stroke}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
L = {}
# 1 Play-S
L["01-play-s"] = '''<rect x="40" y="40" width="160" height="160" rx="42" fill="url(#g)"/>''' + s("#fff",14,60,58) + '''<circle cx="178" cy="62" r="22" fill="#0b1020"/><path d="M172 51 L190 62 L172 73 Z" fill="#fff"/>'''
# 2 Code-S
L["02-code-s"] = '''<circle cx="120" cy="120" r="84" fill="none" stroke="url(#g)" stroke-width="6"/>''' + s("url(#g)",14,60,60) + '''<path d="M62 92 L40 120 L62 148" fill="none" stroke="#22d3ee" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" transform="translate(14 0)"/><path d="M178 92 L200 120 L178 148" fill="none" stroke="#8b5cf6" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" transform="translate(-14 0)"/>'''
# 3 Frame-S
c="#22d3ee"
L["03-frame-s"] = f'''<g fill="none" stroke="{c}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M48 84 V56 a8 8 0 0 1 8-8 H84"/><path d="M156 48 H184 a8 8 0 0 1 8 8 V84"/><path d="M192 156 V184 a8 8 0 0 1-8 8 H156"/><path d="M84 192 H56 a8 8 0 0 1-8-8 V156"/></g>''' + s("url(#g)",15,60,60) + '''<circle cx="176" cy="64" r="8" fill="#ef4444"/>'''
# 4 AI node S
T="translate(31 26) scale(1.5)"
L["04-ai-node-s"] = f'''<path d="{S}" transform="{T}" fill="none" stroke="url(#g)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><g transform="{T}" fill="#0b1020" stroke-width="3.5"><circle cx="82" cy="38" r="6.5" stroke="#22d3ee"/><circle cx="60" cy="60" r="6.5" stroke="#ec4899"/><circle cx="36" cy="82" r="6.5" stroke="#8b5cf6"/></g><g stroke="#22d3ee" stroke-width="4" stroke-linecap="round" fill="none"><path d="M178 54 H206"/><path d="M178 54 v-14"/></g><circle cx="206" cy="54" r="5" fill="#22d3ee"/><g stroke="#8b5cf6" stroke-width="4" stroke-linecap="round"><path d="M62 186 H34"/></g><circle cx="34" cy="186" r="5" fill="#8b5cf6"/><path d="M196 176 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4 Z" fill="#f97316"/>'''
# 5 Hex dashboard
L["05-hex-dash-s"] = '''<path d="M120 28 L198 73 V167 L120 212 L42 167 V73 Z" fill="none" stroke="url(#g)" stroke-width="9" stroke-linejoin="round"/>''' + s("#fff",13,60,52,0.9) + '''<g fill="url(#g2)"><rect x="92" y="160" width="12" height="22" rx="3"/><rect x="114" y="150" width="12" height="32" rx="3"/><rect x="136" y="138" width="12" height="44" rx="3"/></g>'''
# 6 Timeline S
L["06-timeline-s"] = '''<rect x="40" y="36" width="160" height="116" rx="26" fill="url(#g)"/>''' + s("#fff",13,60,34,0.95) + '''<g><rect x="40" y="170" width="52" height="22" rx="6" fill="#22d3ee"/><rect x="98" y="170" width="38" height="22" rx="6" fill="#8b5cf6"/><rect x="142" y="170" width="58" height="22" rx="6" fill="#ec4899"/><rect x="116" y="160" width="5" height="42" rx="2" fill="#fff"/><path d="M110 158 H127 L118.5 168 Z" fill="#fff"/></g>'''
for k,v in L.items(): open(f"logos/{k}.svg","w").write(wrap(v))
cells="".join(f'<figure><img src="logos/{k}.svg"><figcaption>{k.split("-")[0]} &mdash; {k[3:]}</figcaption></figure>' for k in L)
open("sheet.html","w").write(f'<html><body style="margin:0;background:#05070f;color:#cbd5e1;font:600 20px sans-serif"><h1 style="text-align:center;padding:24px 0 0;margin:0">Salimofff &mdash; Logo variantlari</h1><div style="display:grid;grid-template-columns:repeat(3,400px);gap:24px;padding:24px;justify-content:center">{cells.replace("<img","<img width=400")}</div><style>figure{{margin:0;text-align:center}}figcaption{{padding-top:8px}}</style></body></html>')
