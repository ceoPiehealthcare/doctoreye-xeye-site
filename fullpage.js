{
const root=document.documentElement;
const pages=[...document.querySelectorAll('.fly li,.vis,.use,.con')],foot=document.querySelector('footer');
const names=['처음','망막으로','AI 분석','황반변성','당뇨망막병증','녹내장','망막전막','비전','검사 흐름','도입 문의'];
const mq=matchMedia('(hover:hover) and (pointer:fine) and (min-height:560px) and (prefers-reduced-motion:no-preference)');
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const max=()=>root.scrollHeight-innerHeight;
const box=el=>{const r=el.getBoundingClientRect();return{top:r.top+scrollY,bottom:r.bottom+scrollY}};
const current=y=>{let i=0;pages.forEach((p,n)=>{if(box(p).top<=y+2)i=n});return i};
let raf=0,moving=false,lastT=0,lastD=0,wait=false;

const nav=document.createElement('nav');nav.className='dots';nav.setAttribute('aria-label','화면 이동');
const dots=pages.map((p,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',names[i]);b.title=names[i];
  b.onclick=()=>mq.matches?move(box(p).top):p.scrollIntoView({behavior:calm.matches?'auto':'smooth'});nav.append(b);return b});
document.body.append(nav);
function mark(){const y=scrollY+innerHeight/2,i=current(y);dots.forEach((d,n)=>n===i?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'))}

function move(to){
  to=Math.max(0,Math.min(max(),Math.round(to)));
  const from=scrollY,gap=to-from;if(Math.abs(gap)<2)return false;
  cancelAnimationFrame(raf);moving=true;
  const ms=Math.min(1500,900+Math.max(0,Math.abs(gap)/innerHeight-1)*120);let t0=0;
  const step=t=>{t0||=t;const k=Math.min(1,(t-t0)/ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
    scrollTo(0,from+gap*e);if(k<1)raf=requestAnimationFrame(step);else moving=false};
  raf=requestAnimationFrame(step);return true}

// 이동할 위치. 화면보다 긴 섹션 안에서는 null을 돌려주어 일반 스크롤에 맡긴다.
function target(dir,reach){
  const y=scrollY,h=innerHeight,i=current(y),b=box(pages[i]),tall=b.bottom-b.top>h+2;
  if(dir>0){const left=b.bottom-(y+h);
    if(tall&&left>2)return left>reach?null:b.bottom-h;
    return pages[i+1]?box(pages[i+1]).top:foot?max():y}
  if(y>b.top+2)return tall&&y-b.top>reach&&y+h<=b.bottom+2?null:tall&&y+h>b.bottom+2?b.bottom-h:b.top;
  if(!i)return 0;
  const p=box(pages[i-1]);return p.bottom-p.top>h+2?p.bottom-h:p.top}

addEventListener('wheel',e=>{
  if(!mq.matches||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
  const ta=e.target.closest?.('textarea,select');if(ta&&ta.scrollHeight>ta.clientHeight+2)return;
  const now=performance.now(),d=Math.abs(e.deltaY)*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1);
  const fresh=now-lastT>90||d>lastD*1.6+8;lastT=now;lastD=d;
  if(moving){e.preventDefault();wait=true;return}
  if(wait&&!fresh){e.preventDefault();return} // 트랙패드 관성 무시
  wait=false;
  const to=target(Math.sign(e.deltaY),d);
  if(to===null)return;
  e.preventDefault();if(move(to))wait=true;
},{passive:false});

addEventListener('keydown',e=>{
  if(!mq.matches||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,select,textarea'))return; // 입력 중에는 넘기지 않음
  const onControl=e.target.closest?.('a,button');
  const dir={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1}[e.key]||(e.key===' '&&!onControl?(e.shiftKey?-1:1):0);
  const end=e.key==='Home'?0:e.key==='End'?max():null;
  if(!dir&&end===null)return;
  if(moving){e.preventDefault();return}
  const to=end??target(dir,e.key.startsWith('Arrow')?60:innerHeight*.85);
  if(to===null)return;
  e.preventDefault();move(to)});

const stop=()=>{if(moving){cancelAnimationFrame(raf);moving=false}};
addEventListener('pointerdown',e=>{if(!e.target.closest?.('.dots'))stop()});
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=document.querySelector(a.getAttribute('href'));
  if(t&&mq.matches){e.preventDefault();move(box(t).top)}}));
addEventListener('scroll',mark,{passive:true});
let w=innerWidth,h=innerHeight,keep=0;
addEventListener('scroll',()=>{if(innerWidth===w&&innerHeight===h)keep=current(scrollY)},{passive:true});
addEventListener('resize',()=>{if(mq.matches&&(innerWidth!==w||innerHeight!==h)){stop();const b=box(pages[keep]);if(b.bottom-b.top<=innerHeight+2)scrollTo(0,b.top)}w=innerWidth;h=innerHeight;mark()});
const mode=()=>root.classList.toggle('paged',mq.matches);mq.addEventListener('change',mode);mode();mark();
}
