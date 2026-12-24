const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const R=process.cwd()+'/game',T={'.js':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2'};
const srv=http.createServer((q,s)=>{const p=q.url.split('?')[0];if(p==='/host'){s.setHeader('content-type','text/html');return s.end('<body style="margin:0"><iframe id=f sandbox="allow-scripts" src="/" style="width:100vw;height:100vh;border:0"></iframe>');}const f=path.join(R,p==='/'?'index.html':p);if(!fs.existsSync(f)){s.statusCode=404;return s.end();}s.setHeader('access-control-allow-origin','*');s.setHeader('content-type',T[path.extname(f)]||'text/plain');fs.createReadStream(f).pipe(s);}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
 const L=[];p.on('response',r=>{if(/land_|fonts\.css/.test(r.url()))L.push(r.url().split('/').pop());});
 await p.goto(`http://127.0.0.1:${srv.address().port}/host`);const F=()=>p.frames().find(f=>f!==p.mainFrame());
 const ready=async()=>{for(let i=0;i<160;i++){try{if(await F().evaluate(()=>!!document.body?.dataset.ready))return true;}catch{}await p.waitForTimeout(250);}return false;};
 console.log('first ready',await ready(),'can save',await F().evaluate(()=>{try{localStorage.length;return true}catch{return false}}));
 const want=process.argv[2];
 const btn=async re=>{const l=await F().evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.id+':'+e.textContent.trim().slice(0,30)));const h=l.findIndex(t=>new RegExp(re,'i').test(t));if(h<0){console.log('no',re,l);return 0;}await F().evaluate(i=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent)[i].click(),h);return 1;};
 await btn('free roam');await p.waitForTimeout(600);await btn(want);await p.waitForTimeout(2500);console.log('second ready',await ready());await p.waitForTimeout(5000);
 console.log(want,'city',await F().evaluate(async()=>(await import('/js/where.js')).CITY),'title gone',await F().evaluate(()=>{const t=document.getElementById('title');return !t||t.classList.contains('off')}));
 await p.screenshot({path:process.argv[3]});await b.close();process.exit(0);});
