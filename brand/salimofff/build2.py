S = "M82 38 C82 22 38 20 38 42 C38 62 82 58 82 80 C82 100 36 98 36 82"
T15 = "translate(31 28) scale(1.5)"
DEFS='''<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset=".5" stop-color="#f5b942"/><stop offset="1" stop-color="#b7791f"/></linearGradient>
<linearGradient id="fire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f97316"/><stop offset="1" stop-color="#ec4899"/></linearGradient>
<mask id="m"><rect width="240" height="240" fill="#fff"/><path d="%s" transform="translate(49 47) scale(1.2)" fill="none" stroke="#000" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></mask>
<clipPath id="c1"><rect x="0" y="0" width="240" height="95"/></clipPath><clipPath id="c2"><rect x="0" y="95" width="240" height="45"/></clipPath><clipPath id="c3"><rect x="0" y="140" width="240" height="100"/></clipPath>
</defs>''' % S
def wrap(bg,body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="480" height="480">{DEFS}<rect width="240" height="240" rx="28" fill="{bg}"/>{body}</svg>'
L={}
# 1 layered S: curved S sliced into timeline tracks (white bg)
bands=[(40,93,"#22d3ee"),(97,138,"#8b5cf6"),(142,200,"#ec4899")]
cl="".join(f'<clipPath id="b{i}"><rect x="0" y="{y0}" width="240" height="{y1-y0}"/></clipPath>' for i,(y0,y1,_) in enumerate(bands))
sl="".join(f'<g clip-path="url(#b{i})"><path d="{S}" transform="translate(31 22) scale(1.5)" fill="none" stroke="{c}" stroke-width="22" stroke-linecap="round"/></g>' for i,(y0,y1,c) in enumerate(bands))
L["01-layers-s"]=("#ffffff",f'<defs>{cl}</defs>{sl}<g transform="translate(168 0)"><rect x="-2" y="20" width="4" height="200" rx="2" fill="#0b1020"/><path d="M-9 14 H9 L0 28 Z" fill="#0b1020"/></g>')
# 2 pixel-s (6x7) with small cursor
rows=["011110","110011","110000","011110","000011","110011","011110"]
px=""
for r,row in enumerate(rows):
    for c,ch in enumerate(row):
        if ch=="1":
            col=["#22d3ee","#38bdf8","#60a5fa","#818cf8","#a78bfa","#c084fc","#e879f9"][r]
            px+=f'<rect x="{36+c*28}" y="{34+r*28}" width="24" height="24" rx="5" fill="{col}"/>'
px+='<g transform="translate(176 8) scale(.62)"><path d="M0 0 L0 64 L16 50 L28 76 L40 70 L28 45 L50 45 Z" fill="#fff" stroke="#05070f" stroke-width="6" stroke-linejoin="round"/></g>'
L["02-pixel-cursor-s"]=("#05070f",px)
# 3 aperture-s
blades="".join(f'<line x1="120" y1="120" x2="{120+84*__import__("math").cos(a*3.14159/3)}" y2="{120+84*__import__("math").sin(a*3.14159/3)}" stroke="#0b1020" stroke-width="3" opacity=".55"/>' for a in range(6))
L["03-aperture-s"]=("#0b1020",f'<g mask="url(#m)"><circle cx="120" cy="120" r="88" fill="url(#g)"/>{blades}<circle cx="120" cy="120" r="88" fill="none" stroke="#fff" stroke-width="4" opacity=".35"/></g>')
# 4 gold ribbon s
L["04-gold-ribbon-s"]=("#0a0a0a",f'''<g transform="{T15}" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="{S}" transform="translate(5 5)" stroke="#6b4410" stroke-width="22"/><path d="{S}" stroke="url(#gold)" stroke-width="22"/><path d="{S}" stroke="#fff8dc" stroke-width="3" opacity=".7" transform="translate(-4 -4)"/></g><path d="M108 104 L134 120 L108 136 Z" fill="#0a0a0a" opacity="0"/>''')
# 5 orbit-s line art (cream bg)
L["05-orbit-s"]=("#f7f1e3",'''<path d="M150.3 67.5 A35 35 0 1 0 120 120 A35 35 0 1 1 90 172.5" transform="translate(0 -4)" fill="none" stroke="#111" stroke-width="12" stroke-linecap="round"/>
<circle cx="120" cy="81" r="9" fill="#f97316"/><circle cx="120" cy="151" r="9" fill="#111"/>
<circle cx="188" cy="52" r="7" fill="#111"/><circle cx="52" cy="190" r="7" fill="#f97316"/>
<ellipse cx="120" cy="118" rx="88" ry="30" transform="rotate(-28 120 118)" fill="none" stroke="#111" stroke-width="2.5" stroke-dasharray="3 7" stroke-linecap="round"/>''')
# 6 glitch s
L["06-glitch-s"]=("#000",f'''<g transform="{T15}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="20" style="mix-blend-mode:screen">
<path d="{S}" stroke="#ff2a55" transform="translate(-4 0)" clip-path="none" /><path d="{S}" stroke="#00e5ff" transform="translate(4 0)"/></g>
<g transform="{T15}" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><path d="{S}"/></g>
<g fill="#000"><rect x="20" y="92" width="200" height="5"/><rect x="20" y="138" width="200" height="4"/></g>
<g fill="#00e5ff"><rect x="150" y="92" width="48" height="5"/></g><g fill="#ff2a55"><rect x="42" y="138" width="40" height="4"/></g>
<g stroke="#fff" stroke-opacity=".07" stroke-width="2">{"".join(f'<line x1="0" y1="{y}" x2="240" y2="{y}"/>' for y in range(4,240,8))}</g>''')
for k,(bg,b) in L.items(): open(f"logos-v2/{k}.svg","w").write(wrap(bg,b))
cells="".join(f'<figure><img width=400 src="logos-v2/{k}.svg"><figcaption>{k.split("-")[0]} &mdash; {k[3:]}</figcaption></figure>' for k in L)
open("sheet2.html","w").write(f'<html><body style="margin:0;background:#222;color:#e2e8f0;font:600 20px sans-serif"><h1 style="text-align:center;padding:24px 0 0;margin:0">Salimofff &mdash; Logo v2</h1><div style="display:grid;grid-template-columns:repeat(3,400px);gap:24px;padding:24px;justify-content:center">{cells}</div><style>figure{{margin:0;text-align:center}}figcaption{{padding-top:8px}}</style></body></html>')
