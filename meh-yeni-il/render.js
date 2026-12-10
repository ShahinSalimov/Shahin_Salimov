// node render.js preview 1,4,8  |  node render.js video
const {chromium}=require('playwright');const {spawn}=require('child_process');const path=require('path');
(async()=>{const dir=__dirname,mode=process.argv[2];
const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.error('ERR',e.message));p.on('console',m=>console.log('LOG',m.text()));
await p.goto('file://'+path.join(dir,process.env.PAGE||'index.html'));await p.evaluate(()=>window.ready);
if(mode==='preview'){for(const t of process.argv[3].split(',').map(Number)){await p.evaluate(t=>render(t),t);await p.screenshot({path:path.join(dir,`prev/p_${t}.png`)});}}
else{const fps=30,dur=await p.evaluate(()=>DUR);const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',''+fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-preset','medium','-movflags','+faststart',path.join(dir,process.env.OUT||'out.mp4')],{stdio:['pipe','inherit','inherit']});
 for(let f=0;f<fps*dur;f++){await p.evaluate(t=>render(t),f/fps);const buf=await p.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(f%90==0)console.log(f);}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));}
await b.close();})();
