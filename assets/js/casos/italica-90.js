// Motor de las escenas de Italica ’90. Cada section.track[data-scene] avanza de
// 0 a 1 con el scroll y su función en S dibuja ese punto. Es el motor del
// preview que aprobó Fede: los tiempos se ajustan acá, escena por escena, y el
// alto de cada una en tools/casos/italica-90.html.
// Idioma, visor, foco y carga de imágenes: assets/js/work-escenas.js.

const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), E=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const sg=(p,a,b)=>E(cl((p-a)/(b-a)));
const $=(r,s)=>r.querySelector(s), $$=(r,s)=>[...r.querySelectorAll(s)];
const fade=(el,v)=>{el.style.opacity=v;el.style.transform=`translateY(${(1-v)*16}px)`};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), mix=(a,b,t)=>{a=hex(a);b=hex(b);return `rgb(${a.map((x,i)=>Math.round(x+(b[i]-x)*t)).join(',')})`};
const lerp=(a,b,t)=>a+(b-a)*t;
const pile=(ims,p,a,st,rot)=>{const c=(ims.length-1)/2,dx=mob.matches?6:12,dy=mob.matches?7:9;ims.forEach((m,i)=>{const q=sg(p,a+i*st,a+i*st+.14);m.style.opacity=q;m.style.transform=`translate(${(i-c)*dx+(1-q)*60}px,${(i-c)*-dy-(1-q)*120}px) rotate(${rot[i]*(1-q*.5)}deg)`})};
const wipe=(el,p)=>{const w=$(el,'.wipe');if(!w)return;const q=sg(p,0,.14)*170;w.style.clipPath=`polygon(${q-30}% 0,200% 0,200% 100%,${q-63}% 100%)`};
// grilla del logo (29 módulos)
{const g=document.querySelector('.logo .grid');const x0=51.98,s=896.32/29;let h='';for(let i=0;i<=29;i++){const v=(x0+i*s).toFixed(2),w=(50.44+i*s).toFixed(2);h+=`<line x1="${v}" y1="50.44" x2="${v}" y2="948.31"/><line x1="51.98" y1="${w}" x2="948.3" y2="${w}"/>`}g.innerHTML=h}
const mob=matchMedia('(max-width:800px)');
{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.25});document.querySelectorAll('.mood .tl').forEach(t=>io.observe(t))}
{const b=document.querySelector('.tipo .big');b.innerHTML=[...'VERMÚ A LAS 19'].map(c=>`<span>${c===' '?'&nbsp;':c}</span>`).join('')}
const S={
open(el,p){$$(el,'.pc').forEach((e,i)=>{const v=e.dataset.v.split(',').map(Number),q=sg(p,.06+i*.025,.58+i*.02);e.style.transform=`translate(${v[0]*q*900}px,${v[1]*q*700}px)`});
 $(el,'.bgc').style.opacity=1-sg(p,.22,.5);},
part(el,p){$(el,'.b1').style.clipPath=`inset(0 ${100-sg(p,.05,.32)*100}% 0 0)`;$(el,'.b2').style.clipPath=`inset(0 0 0 ${100-sg(p,.38,.65)*100}%)`;fade($(el,'.rest'),sg(p,.7,.88))},
mood(el,p){if(mob.matches){$$(el,'.tl').forEach(t=>{t.style.opacity='';t.style.transform=''});return}wipe(el,p);$$(el,'.tl').forEach(t=>{const k=+t.dataset.o;fade(t,sg(p,.14+k*.032,.2+k*.032))})},
cla(el,p){const st=el.querySelector('.stage').getBoundingClientRect(),sv=$(el,'.r90'),r=sv.getBoundingClientRect(),s=r.width/1066.31,W=st.width,H=st.height,m=mob.matches;
 // En celular los círculos usan el lugar que queda entre la cabecera y el texto
 const y1=document.querySelector('.site-header').offsetHeight+16,y2=m?$(el,'.tx').offsetTop-22:0;
 const R=m?Math.min(W*.34,(y2-y1)/4):Math.min(W*.19,H*.27),cy=m?(y1+y2)/2:H*.44;
 const fin=m?[[W/2,cy-R],[W/2,cy+R]]:[[W/2-R,cy],[W/2+R,cy]];const t=sg(p,.16,.5);
 $$(el,'.ci').forEach((c,i)=>{const d=c.dataset.c.split(',').map(Number),x0=r.left-st.left+(d[0]+33.02)*s,y0=r.top-st.top+(d[1]+33.02)*s,r0=d[2]*s;
  const x=lerp(x0,fin[i][0],t),y=lerp(y0,fin[i][1],t),rr=lerp(r0,R,t);c.style.left=x-rr+'px';c.style.top=y-rr+'px';c.style.width=c.style.height=2*rr+'px';c.style.fontSize=rr*.34+'px';
  $(c,'span').style.opacity=sg(p,.5+i*.05,.6+i*.05)});
 $(el,'.wm').style.opacity=$(el,'.mk').style.opacity=1-sg(p,.1,.22);$(el,'.pl').style.opacity=1-sg(p,.14,.26);$(el,'.pz').style.opacity=1-sg(p,.16,.3);fade($(el,'.intro'),1-sg(p,.18,.3));fade($(el,'.tx'),sg(p,.68,.8))},
aud(el,p){if(mob.matches)p=1;fade($(el,'.txt'),sg(p,.02,.12));$$(el,'.cols>div').forEach((c,i)=>{const a=.14+i*.13;$(c,'img').style.clipPath=`inset(${(1-sg(p,a-.08,a+.1))*100}% 0 0 0)`;$(c,'i').style.transform=`scaleX(${sg(p,a,a+.16)})`;fade($(c,'h3'),sg(p,a+.06,a+.2));fade($(c,'p'),sg(p,a+.1,a+.24))})},
pers(el,p){fade($(el,'.txt'),sg(p,.02,.12));$$(el,'li').forEach((l,i)=>{const a=.1+i*.1;fade(l,sg(p,a,a+.08));$(l,'s i').style.width=sg(p,a+.08,a+.16)*106+'%';$(l,'s').style.opacity=1-sg(p,a+.12,a+.2)*.5})},
vz(el,p){const m=mob.matches||reduce,P=m?1:p;fade($(el,'.pa .txt'),sg(P,.02,.1));$$(el,'.prs>div').forEach((d,i)=>fade(d,sg(P,.08+i*.06,.18+i*.06)));
 if(!m){const o=sg(p,.4,.48),pa=$(el,'.pa');pa.style.opacity=1-o;pa.style.transform=`translateY(${-o*6}vh)`;const pb=$(el,'.pb');pb.style.opacity=sg(p,.46,.52)}
 $$(el,'.dd .h').forEach(h=>h.style.opacity=.6*sg(P,.5,.56));const no=$$(el,'.no'),si=$$(el,'.si');
 no.forEach((n,i)=>{const a=.54+i*.065;n.style.opacity=sg(P,a,a+.03)*(1-sg(P,a+.06,a+.1)*.45);$(n,'i').style.width=sg(P,a+.03,a+.07)*102+'%';fade(si[i],sg(P,a+.05,a+.1))});
 fade($(el,'.rule'),sg(P,.9,.97))},
pro(el,p){
 const pr=$(el,'.props'),f=$$(pr,'figure'),c=f[1],W=innerWidth,H=innerHeight;
 const d=sg(p,.06,.16);f.forEach((x,i)=>{if(i!==1){x.style.opacity=1-d*.8-sg(p,.34,.5)*.2;x.style.filter=`grayscale(${d})`}});
 fade($(pr,'.cap'),sg(p,.08,.18)*(1-sg(p,.3,.4)));
 const st=$(el,'.stage'),zm=$(el,'.zm'),z=sg(p,.3,.8),sr=st.getBoundingClientRect(),r=c.getBoundingClientRect(),SW=st.clientWidth,SH=st.clientHeight;
 const ar=1672/941,w1=Math.min(SW*.84,SH*.78*ar),h1=w1/ar,x0=r.left-sr.left,y0=r.top-sr.top,L=(a,b)=>a+(b-a)*z;
 Object.assign(zm.style,{left:L(x0,(SW-w1)/2)+'px',top:L(y0,(SH-h1)/2)+'px',width:L(r.width,w1)+'px',height:L(r.height,h1)+'px',opacity:z>0?1:0});
 c.style.visibility=z>0?'hidden':'visible';$(c,'figcaption').style.opacity=1-sg(p,.3,.4)},
logo(el,p){
 $(el,'.plc').style.opacity=sg(p,.02,.06);
 $(el,'.grid').style.opacity=sg(p,.04,.1)*(1-sg(p,.5,.56));
 $$(el,'.lp').forEach((e,i)=>{const w=i===7;e.style.strokeDashoffset=1-sg(p,w?.24:.08+i*.022,w?.32:.2+i*.022);e.style.fillOpacity=sg(p,w?.32:.26+i*.014,w?.38:.32+i*.014);e.style.strokeOpacity=1-sg(p,.42,.46)});
 $(el,'.guides').style.opacity=sg(p,.16,.22)*(1-sg(p,.5,.56));
 $(el,'.dim').style.opacity=sg(p,.2,.26)*(1-sg(p,.5,.56));
 fade($(el,'.t1'),sg(p,.08,.18));
 const hz=sg(p,.6,.72);$(el,'.mark').style.transform=`scale(${1-hz*.7})`;
 const hb=$(el,'.horz'),ho=sg(p,.68,.76);hb.style.opacity=ho;hb.style.transform=`translateY(${(1-ho)*20}px)`;
 $$(el,'.uses figure').forEach((x,i)=>fade(x,sg(p,.74+i*.03,.8+i*.03)));
 fade($(el,'.t2'),sg(p,.7,.78))},
color(el,p){
 const g=sg(p,.02,.3),fl=$(el,'.flag'),W=innerWidth,H=innerHeight,f0=Math.min(240,W*.4);
 fl.style.width=lerp(f0,W,g)+'px';fl.style.height=lerp(f0*2/3,H,g)+'px';
 const t=sg(p,.09,.19),cols=$$(el,'.col');
 cols.forEach((c,i)=>{c.style.background=mix(c.dataset.a,c.dataset.b,t);if(i<4)c.style.color=(i===1)?'#25231F':'#EFE3CC';$(c,'.lab').style.opacity=sg(p,.3,.36)});
 const az=sg(p,.07,.16),cb=sg(p,.1,.19);
 fl.style.gridTemplateColumns=[lerp(1,1.5,t),lerp(1,3,t),lerp(1,1.3,t),az*2,cb*1.4].map(v=>`minmax(0,${v}fr)`).join(' ');
 $$(el,'.c0').forEach(x=>fade(x,sg(p,.34,.42)));
 $$(el,'.mat').forEach((m,i)=>m.style.clipPath=`inset(${100-sg(p,.44+i*.04,.54+i*.04)*100}% 0 0 0)`);$$(el,'.c2').forEach(x=>fade(x,sg(p,.5,.6)));},
tipo(el,p){if(mob.matches)p=1;$$(el,'.tp img').forEach((m,i)=>{const q=sg(p,.5+i*.1,.64+i*.1);m.style.opacity=q;m.style.transform=`translateY(${(1-q)*8}vh)`});wipe(el,p);$$(el,'.big span').forEach((s,i)=>s.style.transform=`translateY(${(1-sg(p,.2+i*.02,.34+i*.02))*110}%)`);$$(el,'.j1,.j2,.j3').forEach((e,i)=>fade(e,sg(p,.62+i*.07,.72+i*.07)))},
foto(el,p){$$(el,'figure').forEach((f,i)=>{const q=sg(p,.12+i*.12,.3+i*.12),m=$(f,'img');m.style.clipPath=i%2?`polygon(0 ${158-q*158}%,100% ${100-q*158}%,100% 100%,0 100%)`:`circle(${q*85}% at 50% 50%)`;$(f,'figcaption').style.opacity=sg(p,.24+i*.12,.32+i*.12)})},
rec(el,p){const r=$(el,'.rail'),d=r.scrollWidth-innerWidth;r.style.transform=`translateX(${-cl((p-.04)/.92)*Math.max(0,d)}px)`;$(el,'.intro').style.opacity=1-sg(p,.12,.2)},
uni(el,p){pile($$(el,'.pile img:not(.base)'),p,.22,.14,[-4,3,-2,4,0]);$$(el,'.chips span').forEach((c,i)=>c.classList.toggle('on',p>=.22+i*.14+.08))},
man(el,p){pile($$(el,'.pile img'),p,.12,.11,[-4,3,-2,4,-3,0])},
fach(el,p){const w=sg(p,.08,.6)*170;$(el,'.ph').style.clipPath=`polygon(0 0,${w}% 0,${w-58}% 100%,0 100%)`}
};
const sc=[...document.querySelectorAll('[data-scene]')].map(el=>({el,fn:S[el.dataset.scene]}));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const tick=()=>{for(const {el,fn} of sc){const r=el.getBoundingClientRect();if(r.bottom<-100||r.top>innerHeight+100)continue;fn(el,reduce?1:cl(-r.top/(r.height-innerHeight)))}if(!reduce)requestAnimationFrame(tick)};
if(reduce){const all=()=>sc.forEach(({el,fn})=>fn(el,1));all();addEventListener('scroll',all,{passive:true});addEventListener('resize',all)}else requestAnimationFrame(tick);
