import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import subset from 'subset-font';
const cfg=JSON.parse(read('profile/config.json'));
const sample=!existsSync('profile/data/github.json');
const day=i=>new Date(Date.now()-(370-i)*864e5).toISOString().slice(0,10);
const data=sample?{days:Array.from({length:371},(_,i)=>[day(i),(i*7919%11)%5]),total:742,stats:{Commits:480,PRs:24,Issues:9,Stars:3,Repos:12},langs:{Python:60,JavaScript:30,HTML:10}}:JSON.parse(read('profile/data/github.json'));
const themes={light:['#FBF3EC','#EAD3CC','#1E0B0C','#7A5E5A',['#F1E2DD','#F7C6BF','#F08A80','#E1141A','#9A0B10']],dark:['#140A0B','#2E1A1C','#FBF3EC','#A98F8B',['#24100F','#5A0D12','#9A1218','#E1141A','#FF5A5E']]};
const font=read('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let T,bg,line,fg,dim,sq,chars;
const txt=(x,y,s,size=20,fill=fg,extra='')=>{chars+=s;return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`};
const rect=(x,y,s,fill,d,extra='')=>`<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s/5}" fill="${fill}" ${d==null?'':`class="p" style="animation-delay:${d.toFixed(2)}s"`} ${extra}/>`;
const pop=(d,body)=>`<g class="p" style="animation-delay:${d}s">${body}</g>`;
async function card(name,w,h,draw,uses){
 for(T of ['light','dark']){
  [bg,line,fg,dim,sq]=themes[T];chars='';
  let body=await draw();
  if(uses&&sample)body+=txt(w-20,h-14,'Sample data',14,dim,'text-anchor="end"');
  const f=(await subset(font,chars||' ',{targetFormat:'woff2'})).toString('base64');
  write(`profile/cards/${name}-${T}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><style>@font-face{font-family:J;src:url(data:font/woff2;base64,${f})}text{font-family:J,monospace}
.p{animation:p 12s infinite backwards;transform-box:fill-box;transform-origin:center}@keyframes p{0%{opacity:0;transform:scale(.3)}5%,92%{opacity:1;transform:none}97%,100%{opacity:0}}
.n{opacity:0;animation:n 12s infinite}@keyframes n{0%,12%{opacity:1}22%,100%{opacity:0}}
.s{opacity:0;animation:s 12s infinite}@keyframes s{0%,35%{opacity:0;transform:translateX(0)}40%{opacity:.18}60%{opacity:0;transform:translateX(640px)}100%{opacity:0}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="16" fill="${bg}" stroke="${line}" stroke-width="2"/>${body}</svg>`);
 }
}
const G={G:['01110','10001','10000','10111','10001','10001','01110'],O:['01110','10001','10001','10001','10001','10001','01110'],W:['10001','10001','10001','10101','10101','11011','10001'],R:['11110','10001','10001','11110','10100','10010','10001'],I:['11111','00100','00100','00100','00100','00100','11111']};
// Letters beyond G O W R I
Object.assign(G,Object.fromEntries(Object.entries({A:'01110100011000111111100011000110001',B:'11110100011000111110100011000111110',C:'01111100001000010000100001000001111',D:'11110100011000110001100011000111110',E:'11111100001000011110100001000011111',F:'11111100001000011110100001000010000',H:'10001100011000111111100011000110001',J:'00111000100001000010000101001001100',K:'10001100101010011000101001001010001',L:'10000100001000010000100001000011111',M:'10001110111010110101100011000110001',N:'10001110011010110011100011000110001',P:'11110100011000111110100001000010000',Q:'01110100011000110001101011001001101',S:'01111100001000001110000010000111110',T:'11111001000010000100001000010000100',U:'10001100011000110001100011000101110',V:'10001100011000110001100010101000100',X:'10001100010101000100010101000110001',Y:'10001100010101000100001000010000100',Z:'11111000010001000100010001000011111'}).map(([k,v])=>[k,v.match(/.{5}/g)])));
let face=null;
if(existsSync('profile/avatar.jpg'))face=await sharp('profile/avatar.jpg').resize(40,40,{fit:'cover',position:'attention'}).grayscale().raw().toBuffer();
rmSync('profile/cards',{recursive:true,force:true});mkdirSync('profile/cards',{recursive:true});
await card('header',1280,420,()=>{let o='';
 if(face)face.forEach((v,i)=>{const d=T==='light'?255-v:v;const lv=v>225?0:Math.min(4,1+Math.floor(d/64));o+=rect(40+(i%40)*8.5,40+Math.floor(i/40)*8.5,7,sq[lv],(i%40+Math.floor(i/40))*.02)});
 else o+=txt(210,240,cfg.name[0],160,sq[3],'text-anchor="middle"');
 const n=[...cfg.name.toUpperCase()].slice(0,8),cols=n.length*6+1,s=Math.min(20,800/cols),x=430;
 for(let c=0;c<cols;c++)for(let r=0;r<9;r++){const l=Math.floor((c-1)/6),k=(c-1)%6,on=c>0&&r>0&&r<8&&k<5&&G[n[l]]?.[r-1][k]==='1';
  const X=x+c*s,Y=80+r*s;o+=rect(X,Y,s-3,sq[0])+rect(X,Y,s-3,sq[(c*7+r*13)%5],null,'class="n"');
  if(on)o+=rect(X,Y,s-3,sq[3],1.8+c*.05)}
 o+=`<rect class="s" x="${x}" y="80" width="60" height="${9*s}" fill="#fff"/>`;
 return o+txt(x,320,cfg.role,32)+txt(x,362,cfg.location,22,dim)});
await card('about',1280,300,()=>txt(40,50,'git log --graph',22,dim)+`<path d="M52 90V240" stroke="${sq[3]}" stroke-width="3"/>`+cfg.about.map(([m,d],i)=>pop(i*.6,rect(44,82+i*50,16,sq[3])+txt(84,97+i*50,createHash('sha1').update(m).digest('hex').slice(0,7),20,sq[3])+txt(200,97+i*50,(i?'':'(HEAD -> main) ')+m)+txt(1240,97+i*50,d,18,dim,'text-anchor="end"'))).join(''));
const icon=(x,y)=>[0,1,2,3].map(i=>rect(x+(i%2)*26,y+Math.floor(i/2)*26,22,sq[i+1])).join('');
await card('stack',1280,200,()=>cfg.stack.map((s,i)=>{const x=20+(i%8)*156,y=30+Math.floor(i/8)*160;return pop(i*.25,icon(x+52,y+20)+txt(x+76,y+120,s,16,fg,'text-anchor="middle"'))}).join(''));
await card('stats',630,360,()=>Object.entries(data.stats).map(([k,v],i)=>{const x=50+i*112,b=v?Math.max(1,Math.round(Math.log10(v+1)*3.5)):0;let o=txt(x+30,315,k,16,dim,'text-anchor="middle"');for(let j=0;j<b;j++)o+=rect(x+19,270-j*24,22,sq[1+Math.min(3,Math.floor(j/2))],i*.2+j*.1);return o+txt(x+30,285-b*24,String(v),22,fg,'text-anchor="middle"')}).join(''),true);
await card('languages',630,360,()=>{const all=Object.entries(data.langs).sort((a,b)=>b[1]-a[1]),sum=all.reduce((a,x)=>a+x[1],0);if(!sum)return txt(30,180,'No public code yet',22);
 const top=all.slice(0,5);if(all.length>5)top.push(['Other',all.slice(5).reduce((a,x)=>a+x[1],0)]);
 const q=top.map(([k,v])=>[k,v/sum*100,Math.floor(v/sum*100)]);let left=100-q.reduce((a,x)=>a+x[2],0);[...q].sort((a,b)=>b[1]%1-a[1]%1).forEach(x=>{if(left-->0)x[2]++});
 const col=[sq[4],sq[3],sq[2],sq[1],dim,line],cells=q.flatMap((x,i)=>Array(x[2]).fill(col[i]));
 return cells.map((c,i)=>rect(30+(i%10)*30,30+Math.floor(i/10)*30,25,c,i*.03)).join('')+q.map((x,i)=>rect(355,40+i*36,16,col[i])+txt(382,54+i*36,`${x[0]} ${x[1].toFixed(1)}%`,18)).join('')},true);
await card('streak',1280,240,()=>{const d=data.days;let run=0,best=0,end=0;d.forEach(([,c],i)=>{run=c?run+1:0;if(run>best){best=run;end=i}});
 let i=d.length-1,cur=0;if(!d[i][1])i--;while(i>=0&&d[i][1]){cur++;i--}
 const first=new Date(d[0][0]).getUTCDay(),max=Math.max(1,...d.map(x=>x[1]));
 let o=d.map(([,c],k)=>{const p=k+first,hit=best&&k>end-best&&k<=end;return rect(30+Math.floor(p/7)*16,50+(p%7)*16,13,sq[c?Math.ceil(c/max*4):0],hit?1+(k-end+best)*Math.min(.3,5/best):null)}).join('');
 [['Total, last year',data.total],['Current streak',cur+' days'],['Longest streak',best+' days']].forEach(([l,v],k)=>{o+=txt(920,45+k*66,l,16,dim)+txt(920,73+k*66,String(v),26)});
 return o+(best?txt(30,200,`Longest: ${d[end-best+1][0]} to ${d[end][0]}`,16,dim):'')+(cur?txt(450,200,`Current since ${d[i+1][0]}`,16,dim):'')},true);
for(const [n] of cfg.links)await card('link-'+n.toLowerCase(),294,90,()=>icon(40,21)+txt(110,53,n,24));
await card('footer',1280,150,()=>txt(40,45,'$ git push origin main',22)+Array.from({length:40},(_,i)=>rect(40+i*30,65,24,sq[3],.5+i*.1)).join('')+pop(4.8,txt(40,128,'Everything up-to-date',20,dim)));
const pic=(n,alt,w)=>`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${n}-dark.svg"><img src="profile/cards/${n}-light.svg" width="${w}" alt="${esc(alt)}"></picture>`;
const md=[pic('header',`${cfg.name}, ${cfg.role}, ${cfg.location}`,'100%'),pic('about',cfg.about.map(a=>a[0]).join('; '),'100%'),pic('stack',cfg.stack.join(', '),'100%'),pic('stats','GitHub stats','49%')+' '+pic('languages','Languages','49%'),pic('streak','Contribution streak','100%'),cfg.links.map(([n,u])=>`<a href="${u}">${pic('link-'+n.toLowerCase(),n,'23%')}</a>`).join(' '),pic('footer','Everything up-to-date','100%')].map(x=>`<p align="center">${x}</p>`).join('\n');
write('README.md',md+'\n');
write('preview.html',['light','dark'].map(t=>`<div style="width:846px;margin:auto;padding:16px;background:${t==='dark'?'#0d1117':'#fff'}">${md.replace(/<source[^>]*>/g,'').replaceAll('-light.svg',`-${t}.svg`)}</div>`).join(''));
