import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

const CODE = [
  'const biznes = await ai.video("reklam");', 'function sayt(musteri) {', '  return musteri.sifaris();', '}', 'import { sistem } from "./idareetme";',
  'if (musteri.gelir) { satis++; }', 'app.listen(3000, () => ready());', 'export default function Sayt() {', '  const [data, setData] = useState([]);',
  '  useEffect(() => { yukle(); }, []);', '  return <Panel stats={data} />;', '}', 'await db.sifaris.create({ ad, mebleg });',
  'const prompt = "gün batımında kafe";', 'render(video, { fps: 30, w: 1080 });', 'for (const o of sifarisler) {', '  anbar.azalt(o.mehsul);', '}',
  'git push origin main', 'npm run build && deploy();', '<Button onClick={yaz}>Mənə yazın</Button>', 'ai.generate({ style: "realistic" });',
  'const hesabat = satis.map(x => x.cem);', 'server.get("/api/mehsul", handler);', 'class Sistem extends Biznes {', '  constructor() { super(); }', '}',
  'SELECT * FROM musteriler WHERE aktiv;', 'return res.json({ ok: true });', 'let boyume = 0; while (true) boyume++;',
];
const PAL: Record<string, [string, string, string]> = {
  neon: ['#5EE6D6', '#FF3DAE', '#8B7CFF'],
  alt: ['#FF6A2B', '#FFD43B', '#FF3D6E'],
};
export const Neon: React.FC = () => {
  const f = useCurrentFrame();
  const pal = PAL[f === 0 ? 'neon' : 'alt'];
  const rows = 41, lh = 47;
  return (
    <AbsoluteFill style={{background: '#05060b'}}>
      <AbsoluteFill style={{background: `radial-gradient(900px 700px at 50% 0%, ${pal[2]}33, transparent 70%), radial-gradient(900px 700px at 50% 100%, ${pal[0]}26, transparent 70%)`}} />
      <AbsoluteFill style={{padding: '30px 50px', WebkitMaskImage: 'radial-gradient(ellipse 60% 45% at 50% 48%, rgba(0,0,0,.22) 0%, #000 100%)', maskImage: 'radial-gradient(ellipse 60% 45% at 50% 48%, rgba(0,0,0,.22) 0%, #000 100%)'}}>
        {Array.from({length: rows}, (_, i) => {
          const c = pal[(i * 7 + (i >> 2)) % 3];
          const line = CODE[(i * 7 + 3) % CODE.length];
          return <div key={i} style={{height: lh, fontFamily: '"DejaVu Sans Mono", "Courier New", monospace', fontWeight: 700, fontSize: 31, whiteSpace: 'pre', color: c, opacity: 0.55 + ((i * 13) % 5) * 0.1,
            textShadow: `0 0 6px ${c}, 0 0 16px ${c}, 0 0 34px ${c}88`, paddingLeft: ((i * 3) % 4) * 28}}>{line}</div>;
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,.6))'}} />
    </AbsoluteFill>
  );
};
