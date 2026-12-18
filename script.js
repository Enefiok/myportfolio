(function(){
/* Nav background once scrolling starts (runs even if GSAP fails to load) */
const navEl=document.getElementById('nav');
const navCheck=()=>navEl.classList.toggle('scrolled',(window.scrollY||document.documentElement.scrollTop)>40);
addEventListener('scroll',navCheck,{passive:true});navCheck();

if(!window.gsap||!window.ScrollTrigger)return;
gsap.registerPlugin(ScrollTrigger);
const fine=matchMedia('(pointer: fine)').matches,$=s=>document.querySelector(s);
let lenis=null;
if(window.Lenis){lenis=new Lenis({lerp:.09,smoothWheel:true});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
const WORLDS=[
 {name:'FULL STACK',bg:'#5b21b6',ink:'#fff',accent:'#c4f82a',t:'Enefiok Victor.',p:'Full-stack developer from Uyo, Nigeria, also known as SciencePrince. I build web apps end to end.'},
 {name:'DJANGO',bg:'#0f0a1f',ink:'#fff',accent:'#a78bfa',t:'Solid backends.',p:'Python and Django APIs with clean models and PostgreSQL behind them.'},
 {name:'FRONTEND',bg:'#c4b5fd',ink:'#1e1040',accent:'#7c3aed',t:'Interfaces that move.',p:'Fast, responsive pages with HTML, CSS and JavaScript.'},
 {name:'DATA',bg:'#7c3aed',ink:'#fff',accent:'#fde047',t:'Data that makes sense.',p:'Schemas, records and dashboards people can trust.'},
 {name:'SHIPPED',bg:'#2e1065',ink:'#fff',accent:'#f0abfc',t:'From idea to live URL.',p:'Version control, GitHub deploys, real users.'}];
const hero=$('#hero'),wordEl=$('.hero-word:not(.ol) .word'),wordO=$('.hero-word.ol .word'),olLayer=$('.hero-word.ol');let cur=0,busy=false;
function split(el,text){el.textContent='';el.setAttribute('aria-label',text);return[...text].map(ch=>{const s=document.createElement('span');s.className='ch';s.innerHTML=ch===' '?'&nbsp;':ch;s.style.display='inline-block';el.appendChild(s);return s})}
split(wordEl,WORLDS[0].name);split(wordO,WORLDS[0].name);
const dots=$('#dots');
WORLDS.forEach((w,i)=>{const d=document.createElement('i');d.title=w.name;if(!i)d.className='on';d.onclick=()=>{setWorld(i);restart()};dots.appendChild(d)});
function setWorld(i){
 if(busy||i===cur)return;busy=true;cur=i;const w=WORLDS[i];
 [...dots.children].forEach((d,k)=>d.classList.toggle('on',k===i));
 const old=[...wordEl.children,...wordO.children];
 gsap.timeline({defaults:{ease:'power3.inOut'},onComplete:()=>busy=false})
 .to(hero,{backgroundColor:w.bg,duration:.9},0)
 .to(':root',{'--bg':w.bg,'--ink':w.ink,'--accent':w.accent,duration:.9},0)
 .to('.portrait',{scale:.94,duration:.45,ease:'power2.in'},0)
 .to('.portrait',{scale:1,duration:.8,ease:'back.out(1.8)'},.45)
 .to('.prop',{scale:0,stagger:.04,duration:.3,ease:'power2.in'},0)
 .to('.prop',{scale:1,stagger:.06,duration:.6,ease:'back.out(2)'},.5)
 .to(old,{yPercent:-110,opacity:0,stagger:.03,duration:.35,ease:'power2.in'},0)
 .add(()=>{const nu=split(wordEl,w.name).concat(split(wordO,w.name));gsap.fromTo(nu,{yPercent:110,opacity:0},{yPercent:0,opacity:1,stagger:.02,duration:.6,ease:'power3.out'});$('#bt').textContent=w.t;$('#bp').textContent=w.p},.4);
}
let cycle=null;
function restart(){if(cycle)cycle.kill();cycle=gsap.delayedCall(2.6,()=>{setWorld((cur+1)%WORLDS.length);restart()})}
ScrollTrigger.create({trigger:hero,start:'top bottom',end:'bottom top',onToggle:s=>s.isActive?restart():(cycle&&cycle.kill())});
if(lenis)lenis.stop();
gsap.timeline({defaults:{ease:'power3.out'},onComplete:()=>{if(lenis)lenis.start()}})
 .from('.nav',{y:-30,opacity:0,duration:.7})
 .from('.portrait',{y:90,scale:.85,opacity:0,duration:1.1,ease:'back.out(1.4)'},'-=.3')
 .from('.word .ch',{yPercent:120,stagger:.025,duration:.8},'-=.8')
 .from('.prop',{scale:0,stagger:.08,duration:.6,ease:'back.out(2)'},'-=.5')
 .from('.hero-copy > *',{y:20,opacity:0,stagger:.08},'-=.5');
gsap.utils.toArray('.prop').forEach(p=>gsap.to(p,{y:'+=14',rotate:'+=4',duration:2+Math.random()*2,yoyo:true,repeat:-1,ease:'sine.inOut'}));
if(fine)addEventListener('pointermove',e=>{gsap.to('.portrait',{x:(e.clientX/innerWidth-.5)*-14,y:(e.clientY/innerHeight-.5)*-10,duration:1,ease:'power3.out',overwrite:'auto'})});

/* Hover the big hero word: it shows in full, and the part hidden behind the portrait appears as an outline (no fill) */
if(olLayer){
 const photo=document.querySelector('#portrait .pimg');
 const inRect=(r,x,y)=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
 /* true only when over the word itself, and NOT over the photo */
 const onText=(x,y)=>inRect(wordEl.getBoundingClientRect(),x,y)&&!inRect(photo.getBoundingClientRect(),x,y);
 hero.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;olLayer.classList.toggle('on',onText(e.clientX,e.clientY))});
 hero.addEventListener('pointerleave',()=>olLayer.classList.remove('on'));
 hero.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;olLayer.classList.toggle('on',onText(e.clientX,e.clientY)&&!olLayer.classList.contains('on'))});
}

const pt=$('#portrait');
if(pt){
 const hint=$('#hint');hint.textContent=fine?'Hover to reveal':'Tap to reveal';
 const ring=$('.ring');let active=false,on=false;
 const P=[{f:.25,k:1},{f:.55,k:.66},{f:.95,k:.4}];
 function paint(){P.forEach((p,i)=>{const s=i?i+1:'';pt.style.setProperty('--x'+s,p.x+'px');pt.style.setProperty('--y'+s,p.y+'px');pt.style.setProperty('--r'+s,p.r+'px')});ring.style.opacity=Math.min(1,P[0].r/20)}
 P.forEach(p=>{p.r=0;p.x=pt.offsetWidth*.5;p.y=pt.offsetHeight*.4;p.qx=gsap.quickTo(p,'x',{duration:p.f,ease:'power3',onUpdate:paint});p.qy=gsap.quickTo(p,'y',{duration:p.f,ease:'power3',onUpdate:paint})});
 const grow=to=>P.forEach((p,i)=>gsap.to(p,{r:to*p.k,duration:to?.8:.5,delay:i*.05,ease:to?'back.out(1.8)':'power3.inOut',overwrite:'auto',onUpdate:paint}));
 const R=()=>Math.min(pt.offsetWidth,pt.offsetHeight)*.17;
 const move=e=>{const b=pt.getBoundingClientRect();P.forEach(p=>{p.qx(e.clientX-b.left);p.qy(e.clientY-b.top)})};
 const hide=()=>gsap.to(hint,{opacity:0,duration:.3});
 pt.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;active=true;hide();move(e);grow(R())});
 pt.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')move(e)});
 pt.addEventListener('pointerleave',e=>{if(e.pointerType==='touch')return;active=false;grow(0)});
 pt.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;hide();on=!on;const b=pt.getBoundingClientRect();P.forEach(p=>{p.x=e.clientX-b.left;p.y=e.clientY-b.top});grow(on?Math.hypot(b.width,b.height):0)});
 gsap.delayedCall(3,()=>{if(active||on)return;grow(R());gsap.delayedCall(1.2,()=>{if(!active&&!on)grow(0)})});
}

gsap.from('.svc',{y:60,opacity:0,stagger:.12,duration:.9,ease:'power3.out',scrollTrigger:{trigger:'.services',start:'top 70%'}});
{const xk=$('#xclock');if(xk){const t0=new Date(xk.dataset.start+'T00:00:00'),digs=[...xk.querySelectorAll('.dig')],sum=$('#xsum'),prev=[];let live=false;
 const get=()=>{const n=new Date();let y=n.getFullYear()-t0.getFullYear(),m=n.getMonth()-t0.getMonth(),d=n.getDate()-t0.getDate();if(d<0){m--;d+=new Date(n.getFullYear(),n.getMonth(),0).getDate()}if(m<0){y--;m+=12}return[y,m,d,n.getHours(),n.getMinutes(),n.getSeconds()]};
 const set=(i,v,roll)=>{const t=String(v).padStart(2,'0'),el=digs[i];if(prev[i]===t)return;prev[i]=t;
  if(!roll){el.firstElementChild.textContent=t;return}
  const old=el.firstElementChild,nu=document.createElement('span');nu.textContent=t;el.appendChild(nu);
  gsap.to([old,nu],{yPercent:-100,duration:.45,ease:'power3.inOut',onComplete:()=>{old.remove();gsap.set(nu,{yPercent:0})}})};
 const tick=()=>{if(!live)return;get().forEach((v,i)=>set(i,v,true));const sc=Math.floor((Date.now()-t0)/1000);sum.textContent=Math.floor(sc/86400).toLocaleString()+' days · '+sc.toLocaleString()+' seconds of building, and counting'};
 setInterval(tick,1000);
 const burst=()=>{const cols=['#1e1040','#fff','#e11d48'];for(let i=0;i<32;i++){const d=document.createElement('i');d.className='sp';d.style.background=cols[i%3];xk.appendChild(d);const a=Math.random()*6.283,r=140+Math.random()*260;gsap.fromTo(d,{x:0,y:0,scale:1},{x:Math.cos(a)*r*1.6,y:Math.sin(a)*r,scale:0,rotation:Math.random()*360,duration:1.3,ease:'power3.out',onComplete:()=>d.remove()})}};
 ScrollTrigger.create({trigger:xk,start:'top 85%',once:true,onEnter:()=>{const t=get(),o={v:0};gsap.to(o,{v:1,duration:2.2,ease:'power3.out',onUpdate:()=>t.forEach((x,i)=>set(i,Math.round(x*o.v),false)),onComplete:()=>{live=true;tick();burst()}})}});
 gsap.from(xk,{clipPath:'inset(100% 0 0 0)',duration:.9,ease:'power4.out',scrollTrigger:{trigger:xk,start:'top 90%'}});
 gsap.from(xk.querySelectorAll('.tile'),{y:-140,rotationX:-90,opacity:0,stagger:.09,duration:.9,delay:.25,ease:'back.out(1.6)',scrollTrigger:{trigger:xk,start:'top 90%'}});
 xk.addEventListener('pointermove',e=>{const r=xk.getBoundingClientRect();xk.style.setProperty('--mx',(e.clientX-r.left)+'px');xk.style.setProperty('--my',(e.clientY-r.top)+'px')})}}
document.querySelectorAll('.sk').forEach((r,i)=>{const f=r.querySelector('.fill'),e=r.querySelector('em'),p=+r.dataset.p,o={v:0};ScrollTrigger.create({trigger:r,start:'top 90%',once:true,onEnter:()=>{gsap.to(f,{width:p+'%',duration:1.8,delay:i*.12,ease:'back.out(1.3)'});gsap.to(o,{v:p,duration:1.8,delay:i*.12,ease:'power3.out',snap:{v:1},onUpdate:()=>{e.textContent=o.v+'%'},onComplete:()=>gsap.fromTo(e,{scale:1.7,color:'#c4f82a',transformOrigin:'100% 50%'},{scale:1,color:'#fff',duration:.5,ease:'back.out(3)'})})}})});
document.querySelectorAll('.work h2,.exp h2,.tm h2').forEach(h=>{const t=h.textContent;h.setAttribute('aria-label',t);h.textContent='';const ls=[];[...t].forEach(ch=>{if(ch===' '){h.appendChild(document.createTextNode(' '));return}const e=document.createElement('span');e.className='ch2';e.setAttribute('aria-hidden','true');e.textContent=ch;h.appendChild(e);ls.push(e)});gsap.from(ls,{yPercent:120,rotate:8,opacity:0,stagger:.035,duration:.9,ease:'power4.out',scrollTrigger:{trigger:h,start:'top 85%'}})});
{const fly=[{x:()=>-innerWidth,y:80,rotate:-28},{x:0,y:()=>innerHeight*.9,rotate:14},{x:()=>innerWidth,y:80,rotate:28}];
 gsap.utils.toArray('.role').forEach((r,i)=>gsap.from(r,{...fly[i%3],opacity:0,ease:'none',scrollTrigger:{trigger:'.steps',start:'top 95%',end:'top 30%',scrub:.8,invalidateOnRefresh:true}}));
 gsap.fromTo('.role .yr',{yPercent:60},{yPercent:-20,ease:'none',scrollTrigger:{trigger:'.steps',start:'top bottom',end:'bottom top',scrub:true}})}
if(fine)document.querySelectorAll('.role').forEach(c=>{const rx=gsap.quickTo(c,'rotationX',{duration:.5,ease:'power3'}),ry=gsap.quickTo(c,'rotationY',{duration:.5,ease:'power3'});
 c.addEventListener('pointerenter',()=>gsap.to(c,{scale:1.03,duration:.4,ease:'power3'}));
 c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();ry(((e.clientX-r.left)/r.width-.5)*14);rx(-((e.clientY-r.top)/r.height-.5)*14);c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});
 c.addEventListener('pointerleave',()=>{rx(0);ry(0);gsap.to(c,{scale:1,duration:.5,ease:'power3'})})});
/* Double carousel: two rows in opposite directions, faster and skewed while you scroll, paused on hover */
{const T=[
 ['Fast turnarounds. I move quickly without cutting corners, so projects get to a live URL sooner.','Speed','What clients value','01'],
 ['Hand me a problem I haven’t seen before and I’ll work it out. I take on hard challenges.','Any challenge','What clients value','02'],
 ['Backend, data, frontend and deployment. One developer who understands the whole stack.','Wide knowledge','What clients value','03'],
 ['Clean Django APIs and PostgreSQL schemas built to keep working as your data grows.','Solid backends','What clients value','04'],
 ['From first sketch to live URL, I stay on the project until it ships.','Ownership','What clients value','05'],
 ['With data analysis in my background, I build systems with reporting in mind.','Data minded','What clients value','06']];
 const pal=[['#0f0a1f','#fff','#c4f82a'],['#c4f82a','#1e1040','#5b21b6'],['#fff','#1e1040','#7c3aed'],['#2e1065','#fff','#f0abfc'],['#ede9fe','#1e1040','#7c3aed'],['#7c3aed','#fff','#fde047']];
 const card=(t,i)=>{const c=pal[i%6];return '<figure class="tc" style="--c:'+c[0]+';--t:'+c[1]+';--k:'+c[2]+';--r:'+(i%2?2.2:-2.2)+'deg"><q>'+t[0]+'</q><figcaption class="who"><i>'+t[3]+'</i><div><b>'+t[1]+'</b><small>'+t[2]+'</small></div></figcaption></figure>'};
 const fill=(el,list,o)=>{const h=list.map((t,i)=>card(t,i+o)).join('');el.innerHTML=h+h};
 const ta=$('.trk.a'),tb=$('.trk.b');fill(ta,T,0);fill(tb,T.slice().reverse(),3);
 const tl=[gsap.to(ta,{xPercent:-50,duration:50,ease:'none',repeat:-1}),gsap.fromTo(tb,{xPercent:-50},{xPercent:0,duration:62,ease:'none',repeat:-1})];
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)tl.forEach(t=>t.pause());
 const sp={k:1,h:1},skw=[gsap.quickTo(ta,'skewX',{duration:.4,ease:'power3'}),gsap.quickTo(tb,'skewX',{duration:.4,ease:'power3'})];
 const trg=ScrollTrigger.create({trigger:'.tm',start:'top bottom',end:'bottom top'});
 gsap.ticker.add(()=>{if(!trg.isActive)return;const v=trg.getVelocity();sp.k+=(1+Math.min(Math.abs(v)/450,6)-sp.k)*.08;const k=sp.k*sp.h;tl.forEach(t=>t.timeScale(k));const s=gsap.utils.clamp(-9,9,-v/220);skw[0](s);skw[1](s)});
 const rows=$('.trows');rows.addEventListener('pointerenter',()=>gsap.to(sp,{h:0,duration:.6}));rows.addEventListener('pointerleave',()=>gsap.to(sp,{h:1,duration:.8}))}
ScrollTrigger.config({ignoreMobileResize:true});
gsap.utils.toArray('.card').forEach((c,i,arr)=>{if(i<arr.length-1)gsap.to(c,{scale:.94,ease:'none',scrollTrigger:{trigger:arr[i+1],start:'top 85%',end:'top 25%',scrub:true}})});
document.querySelectorAll('.mq').forEach(m=>m.textContent=(m.dataset.t+' • ').repeat(4));
gsap.fromTo('.mq:not(.o)',{xPercent:0},{xPercent:-45,ease:'none',scrollTrigger:{trigger:'#about',start:'top bottom',end:'bottom top',scrub:true}});
gsap.fromTo('.mq.o',{xPercent:-45},{xPercent:0,ease:'none',scrollTrigger:{trigger:'#about',start:'top bottom',end:'bottom top',scrub:true}});
{const ab=$('#abt');ab.innerHTML=ab.innerHTML.replace(/(<[^>]+>)|([^<\s]+)/g,(m,t,w)=>t?t:'<span class="w">'+w+'</span>');
 gsap.to('#abt .w',{opacity:1,stagger:.08,ease:'none',scrollTrigger:{trigger:'#abt',start:'top 82%',end:'bottom 48%',scrub:true}})}
gsap.to('#badge',{rotate:360,duration:16,ease:'none',repeat:-1});
gsap.from('#badge',{scale:.3,opacity:0,duration:1.2,ease:'back.out(1.6)',scrollTrigger:{trigger:'#badge',start:'top 85%'}});
{const fo=$('#contact'),fg=$('#fgiant'),word='ENEFIOK';fg.textContent='';
 const ls=[...word].map(ch=>{const e=document.createElement('span');e.textContent=ch;fg.appendChild(e);return e});
 gsap.fromTo(fg,{yPercent:45},{yPercent:0,ease:'none',scrollTrigger:{trigger:'main',start:'bottom bottom',end:()=>'+='+fo.offsetHeight,scrub:true,invalidateOnRefresh:true}});
 gsap.fromTo('.talk,.frow',{y:70,opacity:0},{y:0,opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:'main',start:'bottom bottom',end:()=>'+='+fo.offsetHeight*.8,scrub:true,invalidateOnRefresh:true}});
 ScrollTrigger.create({trigger:'main',start:'bottom 85%',onEnter:()=>gsap.to('.pill',{autoAlpha:0,duration:.3}),onLeaveBack:()=>gsap.to('.pill',{autoAlpha:1,duration:.3})});
 if(fine){fo.addEventListener('pointermove',e=>{ls.forEach(l=>{const r=l.getBoundingClientRect(),d=Math.hypot(e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2)),k=Math.max(0,1-d/280);gsap.to(l,{y:-k*34,scaleY:1+k*.1,color:gsap.utils.interpolate('#ffffff','#c4f82a',k),duration:.4,overwrite:'auto'})})});
  fo.addEventListener('pointerleave',()=>gsap.to(ls,{y:0,scaleY:1,color:'#ffffff',duration:.6,stagger:.03}))}
 const clk=$('#clock'),fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Lagos',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
 const tick=()=>clk.textContent='Uyo, Nigeria · '+fmt.format(new Date())+' WAT';tick();setInterval(tick,1000);
 $('#top').addEventListener('click',()=>lenis?lenis.scrollTo(0,{duration:2.2}):scrollTo({top:0,behavior:'smooth'}))}
gsap.to('.sunburst',{rotate:360,duration:60,ease:'none',repeat:-1});
gsap.fromTo('.disc',{scale:.4},{scale:1.35,ease:'none',scrollTrigger:{trigger:'#orbit',start:'top bottom',end:'bottom top',scrub:true}});
gsap.fromTo('.orbit h2',{scale:.55,opacity:.15},{scale:1,opacity:1,ease:'none',scrollTrigger:{trigger:'#orbit',start:'top 75%',end:'center center',scrub:true}});
gsap.from('.stats > div',{x:120,opacity:0,stagger:.15,duration:.9,ease:'back.out(1.6)',scrollTrigger:{trigger:'#orbit',start:'top 45%'}});
document.querySelectorAll('[data-count]').forEach(el=>{const o={v:0};gsap.to(o,{v:+el.dataset.count,duration:1.6,ease:'power2.out',snap:{v:1},onUpdate:()=>{el.textContent=o.v},scrollTrigger:{trigger:el,start:'top 90%',once:true}})});
if(fine)document.querySelectorAll('.magnetic').forEach(b=>{const x=gsap.quickTo(b,'x',{duration:.4,ease:'power3'}),y=gsap.quickTo(b,'y',{duration:.4,ease:'power3'});
 b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();x((e.clientX-r.left-r.width/2)*.35);y((e.clientY-r.top-r.height/2)*.35)});
 b.addEventListener('pointerleave',()=>{x(0);y(0)})});
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const h=a.getAttribute('href');if(h==='#contact'){e.preventDefault();const y=document.documentElement.scrollHeight;lenis?lenis.scrollTo(y,{duration:2}):scrollTo({top:y,behavior:'smooth'});return}const t=document.querySelector(h);if(!t)return;e.preventDefault();lenis?lenis.scrollTo(t,{duration:1.6}):t.scrollIntoView({behavior:'smooth'})}));
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>ScrollTrigger.refresh());
addEventListener('load',()=>ScrollTrigger.refresh());
/* Hero exit parallax */
gsap.to('.hero-word',{yPercent:-25,scale:1.12,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
gsap.to('.portrait',{yPercent:14,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
/* Project cards: text pops in, screenshot and big letters drift with scroll */
gsap.utils.toArray('.card').forEach(c=>{
 gsap.from(c.querySelectorAll('.ctxt > *'),{y:50,opacity:0,stagger:.1,duration:.8,ease:'power3.out',scrollTrigger:{trigger:c,start:'top 75%'}});
 gsap.fromTo(c.querySelector('.shot i'),{yPercent:40,rotate:-8,scale:.8},{yPercent:-40,rotate:8,scale:1.15,ease:'none',scrollTrigger:{trigger:c,start:'top bottom',end:'bottom top',scrub:true}});
 gsap.fromTo(c.querySelector('.shot'),{backgroundPositionY:'0%'},{backgroundPositionY:'100%',ease:'none',scrollTrigger:{trigger:c,start:'top bottom',end:'bottom top',scrub:true}})});
/* Scroll progress + scroll-velocity skew on marquees, services and strips */
gsap.to('.prog',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.3}});
{const tg=gsap.utils.toArray('.mq,.marquee,.svc'),gv=ScrollTrigger.create({start:0,end:'max'});let sk=0;
 gsap.ticker.add(()=>{const t=gsap.utils.clamp(-6,6,-gv.getVelocity()/320);sk+=(t-sk)*.1;if(Math.abs(sk)<.02&&Math.abs(t)<.02){if(sk!==0){sk=0;gsap.set(tg,{skewX:0})}return}gsap.set(tg,{skewX:sk})})}
/* Custom cursor that swells over anything clickable or interactive */
if(fine){const c=document.createElement('div');c.className='cur';document.body.appendChild(c);
 const cx=gsap.quickTo(c,'x',{duration:.25,ease:'power3'}),cy=gsap.quickTo(c,'y',{duration:.25,ease:'power3'});
 addEventListener('pointermove',e=>{c.style.opacity=1;cx(e.clientX);cy(e.clientY)});
 document.querySelectorAll('a,button,.card,.role,.tc,.svc,.dots i,.tile').forEach(el=>{el.addEventListener('pointerenter',()=>gsap.to(c,{scale:3.2,duration:.35,ease:'power3'}));el.addEventListener('pointerleave',()=>gsap.to(c,{scale:1,duration:.35,ease:'power3'}))})}
restart();
})();