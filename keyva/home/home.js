// 키바 소개 페이지. T(화면 글)는 페이지마다 안에 들어 있다
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const plat=navigator.platform||'',apple=/iPhone|iPad|Mac/.test(plat);
const st={kb:T.k,os:apple?'ios':'android',view:'big',mode:document.documentElement.dataset.m||'light',theme:'retro',snd:'mxbrown'};
const nm=o=>o[T.k]||o.en,th=i=>KB.T.find(t=>t.id==i),GLOBE='@'+KB.icons.findIndex(i=>i.includes('6.93 6h-2.95'));

// 키보드 그리기 (자판·색은 앱에서 뽑은 값)
const css=t=>{const g=t.glow.split('|');return `--cap:${t.cap};--mod:${t.mod};--ac:${t.acc};--lg:${t.lg};--lgm:${t.lgm};--lga:${t.lga};--plate:${t.plate};--gr:${t.grad&&t.grad!='none'?t.grad:'linear-gradient(transparent,transparent)'};--g1:${g[1]||'#000'};--g2:${g[2]||g[1]||'#000'}`};
function draw(id,lay,live){
  const t=th(id),ks=(t.k[lay]||'').split(',');let i=0;const tag=live?'button':'span';
  const key=e=>{const [c,l]=(ks[i++]||'|').split('|'),lang=e[2]=='한/영'||e[2]=='注/EN'||e[2]==GLOBE;
    return `<${tag} ${live?'type="button"':''} ${lang?'data-lang':''} class="${e[0]}${e[2]=='한/영'?' ko':''}" style="flex-grow:${e[1]};${c?`--kc:${c};`:''}${l?`--kl:${l}`:''}"><span class="lg"${e[3]?` data-h="${e[3]}"`:''}>${e[2][0]=='@'?KB.icons[e[2].slice(1)]:e[2]}</span></${tag}>`};
  const rows=KB.L[lay].map(r=>'<div class="krow">'+r.map(e=>e[0]=='kgap'?`<span class="kgap" style="flex-grow:${e[1]}"></span>`:e[0]=='kpair'?`<div class="kpair" style="flex-grow:${e[1]}">${e[2].map(key).join('')}</div>`:key(e)).join('')+'</div>').join('');
  return `<div class="kb ${t.sq?'sq':''} ${KB.L[lay].length>4?'five':''} ${id=='backlight'?'glow':''}" style="${css(t)}">${rows}</div>`;
}

// 백라이트: 누른 키에서 물결처럼 퍼진다. 거리·속도·잔광은 앱의 값
function Glow(kb,rain){
  const mk=c=>{const e=document.createElement('canvas');e.className=c;kb.append(e);return e};
  const a=mk('gl'),b=mk('gtop'),ca=a.getContext('2d'),cb=b.getContext('2d'),W=kb.offsetWidth,H=kb.offsetHeight,S=.5;
  a.width=b.width=W*S;a.height=b.height=H*S;ca.scale(S,S);
  const at=k=>{let x=k.offsetWidth/2,y=k.offsetHeight/2,e=k;while(e&&e!=kb){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return {x,y}};
  const ks=$$('.key',kb).map(k=>({k,...at(k),w:k.offsetWidth})),U=W/10,RH=62,rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),c1=[63,107,255],c2=[190,70,255];
  const hue=h=>{h=(h%1+1)%1*6;const f=n=>{const k=(n+h)%6;return Math.round(255*Math.max(.12,Math.min(1,Math.abs(k-3)-1)))};return [f(0),f(4),f(2)]};
  let rip=[],raf=0,n=0;const lit=new Map();
  const frame=now=>{
    raf=0;ca.clearRect(0,0,W,H);ca.globalCompositeOperation='lighter';rip=rip.filter(r=>now-r.t<1500);
    for(const s of ks){let lv=0,best=0,col=c1;
      for(const r of rip){const d=s.k==r.k?0:Math.hypot((s.x-r.x)/U,(s.y-r.y)/RH*1.25),re=9;if(d>=re)continue;const t=now-r.t-d/17*1000;if(t<=0)continue;
        const v=Math.min(1,t/50)*Math.exp(-Math.max(0,t-50)/330)*(1-d/re)**.55;lv=Math.max(lv,v)+Math.min(lv,v)*.25;
        if(v>best){best=v;const m=Math.min(1,d/re*1.25);col=rain?hue(r.h+d/re*.7):c1.map((c,i)=>Math.round(c+(c2[i]-c)*m))}}
      lv=Math.min(1,lv);
      if(lv>.015){const R=Math.max(52,s.w*.72),g=ca.createRadialGradient(s.x,s.y,4,s.x,s.y,R);g.addColorStop(0,`rgba(${col},${lv})`);g.addColorStop(.5,`rgba(${col},${lv*.75})`);g.addColorStop(1,`rgba(${col},0)`);ca.fillStyle=g;ca.fillRect(s.x-R,s.y-R,R*2,R*2)}
      const q=Math.round(lv*6),c=q?`color-mix(in srgb,rgb(${col.map(v=>Math.round((v+(255-v)*.45)/24)*24)}) ${Math.round(q/6*100)}%,var(--kl))`:'';
      if(lit.get(s.k)!=c){lit.set(s.k,c);s.k.firstElementChild.style.color=c}
    }
    cb.clearRect(0,0,b.width,b.height);cb.drawImage(a,0,0);
    if(rip.length)raf=requestAnimationFrame(frame);
  };
  return k=>{const p=ks.find(s=>s.k==k);if(!p)return;rip.push({...p,t:performance.now(),h:n++*.17});if(rip.length>8)rip.shift();raf||=requestAnimationFrame(frame)};
}

// 한글 모아 쓰기 (폰 화면 입력 칸)
const CH=[...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'],JU=[...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'],JO=[...' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const PR={ㅗㅏ:'ㅘ',ㅗㅐ:'ㅙ',ㅗㅣ:'ㅚ',ㅜㅓ:'ㅝ',ㅜㅔ:'ㅞ',ㅜㅣ:'ㅟ',ㅡㅣ:'ㅢ',ㄱㅅ:'ㄳ',ㄴㅈ:'ㄵ',ㄴㅎ:'ㄶ',ㄹㄱ:'ㄺ',ㄹㅁ:'ㄻ',ㄹㅂ:'ㄼ',ㄹㅅ:'ㄽ',ㄹㅌ:'ㄾ',ㄹㅍ:'ㄿ',ㄹㅎ:'ㅀ',ㅂㅅ:'ㅄ'};
function hangul(a){
  let o='',c='',v='',f='';const put=()=>{o+=c&&v?String.fromCharCode(0xAC00+(CH.indexOf(c)*21+JU.indexOf(v))*28+(f?JO.indexOf(f):0)):c+v;c=v=f=''};
  for(const x of a){
    if(JU.includes(x)){
      if(f){const s=Object.entries(PR).find(e=>e[1]==f)?.[0],m=s?s[1]:f;f=s?s[0]:'';put();c=m;v=x}
      else if(v&&PR[v+x])v=PR[v+x];else{if(v)put();v=x}
    }else if(CH.includes(x)){
      if(c&&v&&!f&&JO.includes(x))f=x;else if(f&&PR[f+x])f=PR[f+x];else{if(c||v)put();c=x}
    }else{put();o+=x}
  }
  put();return o;
}

// 폰
const esc=s=>s.replace(/[&<]/g,c=>c=='&'?'&amp;':'&lt;');
let sent=[],typed=[],chatF=0;
const SB='<svg viewBox="0 0 62 18"><path d="M0 12h3v5H0zM5 9h3v8H5zM10 6h3v11h-3zM15 2h3v15h-3z"/><path d="M31 4c3 0 5.700 1.100 7.700 3l-1.800 1.900A8.500 8.500 0 0 0 31 6.600c-2.300 0-4.300.8-5.900 2.300L23.300 7A11 11 0 0 1 31 4zm0 5c1.700 0 3.100.6 4.200 1.600L31 15.500l-4.200-4.900A6.200 6.200 0 0 1 31 9z"/><rect x="42" y="3" width="17" height="12" rx="3.500"/><path d="M60 7h2v4h-2z"/></svg>';
const phone=os=>`<div class="kbox" data-w="444" data-h="900" style="width:444px"><div class="ph ${os}"><div class="scr"><div class="sb"><b>9:41</b>${SB}</div><div class="who"><i></i>Keyva</div><div class="msgs"></div><div class="inp"></div>${draw(st.theme,os+st.kb,1)}<div class="nav" style="background:${th(st.theme).plate}"></div></div></div></div>`;
const chat=()=>{const [a,b,ph]=T.m,t=hangul(typed);
  $$('.msgs').forEach(e=>e.innerHTML=`<p>${a}</p><p class="me">${b}</p>`+sent.map(s=>`<p class="me">${esc(s)}</p>`).join(''));
  $$('.inp').forEach(e=>{e.classList.toggle('e',!t);e.innerHTML=`<span>${t?esc(t).replace(/ /g,'&nbsp;'):ph}</span>`;e.classList.toggle('lg',!!t&&e.firstChild.offsetWidth>e.clientWidth-40)})};
const write=k=>{
  if(!$('.inp'))return;const t=k.textContent.trim();
  if(k.classList.contains('acc')){const s=hangul(typed).trim();if(s)sent=[...sent,s].slice(-4);typed=[]}
  else if(t=='⌫')typed.pop();else if(k.classList.contains('space')||/^空/.test(t))typed.push(' ');
  else if(/^[^\s⇧]$/.test(t)&&t!='←'&&t!='→')typed.push(t);else return;
  cancelAnimationFrame(chatF);chatF=requestAnimationFrame(chat);
};

// 무대: 크게 / 폰에서
const stage=$('#stage'),wide=matchMedia('(min-width:960px)');let glow=new Map();
// 배율을 1로 돌리고 잰다: zoom이 걸린 크기는 브라우저마다 다르게 나온다
const fit=()=>{const H=stage.clientHeight,W=stage.clientWidth,b=$$(':scope>.kbox',stage),gap=44*(b.length-1);
  b.forEach(e=>{e.style.zoom=1;const w=+e.dataset.w||420,h=+e.dataset.h||e.offsetHeight+14;e.style.zoom=Math.min((W-gap)/b.length/w,H/h)})};
const paint=()=>{
  const p=st.view=='phone',both=p&&wide.matches;$('.hero').classList.toggle('phones',p);
  stage.innerHTML=p?(both?['ios','android']:[st.os]).map(phone).join(''):`<div class="kbox">${draw(st.theme,st.os+st.kb,1)}</div>`;
  $('#os').hidden=both;$('#os').style.display=both?'none':'';if(p)chat();fit();glow=new Map();
  if(st.theme=='backlight')$$('.kb',stage).forEach(k=>glow.set(k,Glow(k)));
};
new ResizeObserver(fit).observe(stage);
// 테마 그림은 칸에 맞춰 줄인다
new ResizeObserver(()=>{const b=$('.tw');if(b)$('#ts').style.setProperty('--tz',Math.min(74,b.clientWidth-4)/420)}).observe($('#ts'));
// 휴대폰에서 보기를 바꿨는데 키보드가 화면 밖이면 보이게 올린다
const reveal=()=>{const r=stage.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)scrollBy({top:r.top-10,behavior:'smooth'})};wide.onchange=()=>paint();

// 고르기
const press=(q,f)=>$$(q).forEach(b=>b.setAttribute('aria-pressed',f(b)));
const label=()=>{press('.tw',b=>b.dataset.i==st.theme);press('.ch',b=>b.dataset.i==st.snd);press('#os button',b=>b.dataset.o==st.os);press('#vw button',b=>b.dataset.v==st.view);$('#md').setAttribute('aria-label',T[st.mode=='dark'?'lt':'dk'])};
function init(){
  $('#ts').setAttribute('aria-label',T.theme);
  $('#ts').innerHTML=KB.T.map(t=>`<button class="tw" data-i="${t.id}"><span class="m"><span class="kbox">${draw(t.id,'iosen')}</span></span>${nm(t.name)}</button>`).join('');
  T.c.forEach((c,i)=>{$('#s'+i).innerHTML=KB.S.filter(s=>s.cat==i).map(s=>`<button class="ch" data-i="${s.id}">${nm(s.name)}</button>`).join('')});
  paint();label();dispatchEvent(new Event('ready'));
}
const on=(q,s,f)=>$$(q).forEach(e=>e.onclick=v=>{const b=v.target.closest(s);if(b){f(b.dataset);label()}});
on('#ts','.tw',d=>{st.theme=d.i;paint();tick()});on('.keys','.ch',d=>{st.snd=d.i;tick()});
on('#os','button',d=>{st.os=d.o;paint();reveal()});on('#vw','button',d=>{st.view=d.v;paint();reveal()});
$('#md').onclick=()=>{document.documentElement.dataset.m=st.mode=st.mode=='dark'?'light':'dark';try{localStorage.setItem('keyva-mode',st.mode)}catch(e){}label()};
// 언어 메뉴는 밖을 누르거나 Esc로 닫는다
const lm=$('.langs');document.addEventListener('pointerdown',e=>{if(!lm.contains(e.target))lm.open=false});addEventListener('keydown',e=>{if(e.key=='Escape'&&lm.open){lm.open=false;$('summary',lm).focus()}});

// 소리: 파일은 미리 받아 두고 첫 터치 때 풀어 둔다
let ac,idx=0;const raw={},buf={};
const load=n=>raw[n]??=Promise.all(['d','d2','d3','d4','u'].map(v=>fetch(`/keyva/home/s/${n}_${v}.wav`).then(r=>r.arrayBuffer())));
KB.S.forEach(s=>load(s.id).catch(()=>{delete raw[s.id]}));
const ready=n=>buf[n]??=load(n).then(a=>Promise.all(a.map(b=>ac.decodeAudioData(b.slice(0))))).then(a=>buf[n]=a).catch(()=>{delete buf[n];delete raw[n]});
const prep=async()=>{if(ac)return;ac=new (window.AudioContext||webkitAudioContext)({latencyHint:'interactive'});await ready(st.snd);for(const s of KB.S)await ready(s.id)};
const wake=()=>{if(!ac)prep();if(ac.state!='running')ac.resume()};
// 첫 누름이 늦지 않게 화면이 뜨면 바로 소리를 풀어 둔다
addEventListener('load',()=>setTimeout(prep,150));
const out=(b,g)=>{const s=ac.createBufferSource(),v=ac.createGain();s.buffer=b;v.gain.value=g;s.connect(v).connect(ac.destination);s.start()};
async function play(up){
  wake();const n=st.snd;let b=buf[n];if(!Array.isArray(b)){if(up)return;await ready(n);b=buf[n];if(!Array.isArray(b))return}
  if(up)out(b[4],.7);else out(b[idx++%4],1);
}
// 아이폰은 손을 뗄 때 비로소 소리가 열린다
for(const t of['touchend','pointerup','keydown'])addEventListener(t,()=>{if(ac&&ac.state!='running')ac.resume()},{passive:true,capture:true});
const tick=()=>{play();setTimeout(()=>play(1),110)};

// 누르기: 손가락·마우스와 컴퓨터 자판. 소리를 맨 먼저 낸다
const dn=k=>{play();clearTimeout(k.tm);k.at=performance.now();k.classList.add('down');glow.get(k.closest('.kb'))?.(k);write(k)};
// 톡 치고 바로 떼도 눌린 모습과 뗄 때 소리가 살도록 잠깐은 눌러 둔다
const up=k=>{if(!k.classList.contains('down'))return;clearTimeout(k.tm);const f=()=>{k.classList.remove('down');play(1)},w=55-(performance.now()-k.at);w>0?k.tm=setTimeout(f,w):f()};
// 키 사이 틈을 눌러도 가장 가까운 키가 눌린다
const near=e=>{const k=e.target.closest('.key');if(k)return k;const kb=e.target.closest('.kb');if(!kb)return;
  let b,m=14;for(const q of $$('.key',kb)){const r=q.getBoundingClientRect(),d=Math.hypot(Math.max(r.left-e.clientX,0,e.clientX-r.right),Math.max(r.top-e.clientY,0,e.clientY-r.bottom));if(d<m){m=d;b=q}}return b};
const held=new Map();
stage.addEventListener('pointerdown',e=>{if(e.button)return;const k=near(e);if(k){held.set(e.pointerId,k);dn(k)}});
// 누른 키에 초점이 남으면 컴퓨터 자판의 스페이스가 그 키를 누른다
stage.addEventListener('mousedown',e=>e.preventDefault());
addEventListener('click',e=>{if(e.detail&&e.target.closest('.tw,.ch,.seg'))document.activeElement.blur()});
stage.addEventListener('contextmenu',e=>e.preventDefault());
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{
  const k=held.get(e.pointerId);if(!k)return;held.delete(e.pointerId);up(k);
  if(t=='pointerup'&&'lang' in k.dataset){const h=T.k,o=h=='en'?'ko':'en';st.kb=st.kb==h?o:h;paint()}
});
const Q='QWERTYUIOPASDFGHJKLZXCVBNM',K=s=>[...s].map(c=>'Key'+c);
const Z=[...'1234567890'].map(d=>'Digit'+d).concat('Minus',K('QWERTYUIOPASDFGHJKL'),'Semicolon',K('ZXCVBNM'),'Comma','Period','Slash');
const el=c=>{
  const kb=$('.kb',stage),q=s=>$$(s,kb);
  if(c=='Space')return q('.key.space')[0];if(c=='Backspace')return q('.key').find(k=>k.textContent.trim()=='⌫');if(c=='Enter')return q('.key.acc')[0];
  if(st.kb=='zht')return q('.key.zy')[Z.indexOf(c)];if(!/^Key/.test(c))return;
  const i=Q.indexOf(c[3]),j=q('.key.cj');return st.kb=='ja'?j[i%j.length]:q('.key.l')[i];
};
const kd={};
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||lm.contains(e.target))return;
  const f=e.target.closest?.('.key');if(/^(Enter|Space)$/.test(e.code)&&!f&&e.target!=document.body)return;
  // 키보드가 보일 때만 스페이스로 친다. 안 보이면 원래대로 화면이 내려간다
  if(e.code=='Space'){const r=stage.getBoundingClientRect();if(r.bottom<80||r.top>innerHeight-80)return}
  const k=f&&/^(Enter|Space)$/.test(e.code)?f:el(e.code);
  if(k){if(!e.repeat){kd[e.code]=k;dn(k)}if(f||/^(Space|Backspace|Slash)$/.test(e.code))e.preventDefault()}
});
addEventListener('keyup',e=>{if(kd[e.code]){up(kd[e.code]);delete kd[e.code]}});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();scrollTo({top:0,behavior:'smooth'})}});

// 마지막 문구: 키보드로 치듯 한 자모씩. 다 치면 3초 쉬고 처음부터
{
const h=$('#type'),now=$('.now',h),full=$('.full',h),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let run=0,seen=false;
new IntersectionObserver(e=>{seen=e[0].isIntersecting},{threshold:.3}).observe(h);
const parts=c=>{const n=c.charCodeAt(0)-0xAC00;if(n<0||n>11171)return [c];const a=CH[n/588|0],v=n%588/28|0,f=n%28,o=String.fromCharCode(0xAC00+(n/588|0)*588+v*28);return f?[a,o,c]:[a,o]};
async function start(){
  const id=++run,[a,m,z]=T.cta.split(/[\[\]]/),t=a+m+z,s=a.length,e=s+m.length;
  const show=x=>{const p=(i,j)=>esc(x.slice(i,j)).replace(/\n/g,'<br>');return p(0,s)+`<em>${p(s,e)}</em>`+p(e)};
  full.innerHTML=show(t);if(calm){now.innerHTML=show(t);return}
  const wait=ms=>new Promise((ok,no)=>{const f=()=>id!=run?no(0):seen&&!document.hidden?setTimeout(()=>id==run?ok():no(0),ms):setTimeout(f,200);f()});
  try{for(;;){
    now.innerHTML='';h.classList.remove('busy');await wait(500);h.classList.add('busy');let d='',n=0;
    for(const c of t){for(const q of parts(c)){now.innerHTML=show(d+q);await wait(70+(n++*37%5)*14)}d+=c;if(c=='\n')await wait(220)}
    h.classList.remove('busy');await wait(3000);
  }}catch(x){if(x)throw x}
}
addEventListener('ready',start);
}

// 움직이는 그림: 화면에 보일 때만 돌고, 멈춤 단추로 멈춘다
{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const DUR={wave:5100,color:11200,glow:10700,typo:9000};
const PAL=['#ff7f9f','#ffb443','#ffe066','#63cf9b','#58a9f5','#8d6bff'];
const gal=$('#gal'),pp=$('#pp'),dots=$('#dots');
let cur=0,play=!calm,ended=false,seen=false;
class Demo{
  constructor(f,i){this.f=f;this.i=i;this.box=$('.kbox',f);this.kind=f.dataset.d;this.run=0;this.el=0;new ResizeObserver(()=>this.fit()).observe(f)}
  go(){return play&&seen&&!document.hidden}
  // PC: 왼쪽 글, 오른쪽 키보드. 휴대폰: 위 글, 아래 키보드
  fit(){const b=this.box,W=this.f.clientWidth,H=this.f.clientHeight,wide=matchMedia('(min-width:860px),(min-width:700px) and (max-height:500px)').matches,x=wide?(W<900?300:370):14,y=wide?30:this.kind=='typo'||this.kind=='color'?160:110,w=W-x-(wide?W<900?24:46:14),h=H-y-(wide?30:20),bh=b.offsetHeight+14,z=Math.min(w/420,h/bh);b.style.transform=`translate(${x+(w-420*z)/2}px,${y+(h-bh*z)/2}px) scale(${z})`}
  // 멈춰 있는 동안은 흐르지 않는 시계
  sleep(ms,id){return new Promise((ok,no)=>{let left=ms,last=performance.now();const f=n=>{if(id!=this.run)return no(0);if(this.go()){const d=Math.min(50,n-last);left-=d;this.el+=d;const b=$('[aria-current=true] b',dots);if(b)b.style.width=Math.min(100,this.el/DUR[this.kind]*100)+'%'}last=n;left<=0?ok():requestAnimationFrame(f)};requestAnimationFrame(f)})}
  async start(on){
    const id=++this.run,s=ms=>this.sleep(ms,id),lay=T.k;this.el=0;
    this.box.innerHTML=draw(this.box.dataset.kb,'ios'+(this.kind=='typo'&&lay!='ko'?'en':lay));this.fit();
    const pal=$('.pal',this.f);if(pal)pal.innerHTML=PAL.map(c=>`<i style="--p:${c}"></i>`).join('');if(this.kind=='typo')$('.typo',this.f).innerHTML='';if(!on)return;
    const kb=$('.kb',this.box),fg=document.createElement('i');fg.className='fg';kb.append(fg);const ks=$$('.key',kb);
    const at=(k,dx=0)=>{let x=k.offsetWidth*(.5+dx),y=k.offsetHeight*.5,e=k;while(e!=kb){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return [x,y]};
    const move=(k,dx)=>{const [x,y]=at(k,dx);fg.style.opacity=1;fg.style.transform=`translate(${x}px,${y}px)`};
    const hit=async(k,hold=95)=>{fg.classList.add('t');k.classList.add('down');await s(hold);k.classList.remove('down');fg.classList.remove('t')};
    const L=t=>ks.find(k=>k.textContent.trim()==t),sp=$('.space',kb)||ks.at(-1);
    try{for(let i=0;i<(this.kind=='wave'?3:this.kind=='glow'?2:1);i++)await this[this.kind]({s,kb,fg,ks,move,hit,L,sp});fg.style.opacity=0;next()}catch(e){if(e)throw e}
  }
  async typo({s,fg,move,hit,L,sp}){
    const ko=T.k=='ko',p=$('.typo',this.f),say=(t,bad)=>p.innerHTML=bad?`<span class="${bad}">${t}</span>`:`<span>${t}</span>`;
    // 잘못 누르는 키는 두 키의 경계에 닿는다
    const seq=ko?[...'ㅅㅐㅇㄱㅏㄱㅈㅗㄷㅏㄴㅡㄴ']:[...'keybosrd'],miss=ko?6:5,dx=ko?-.42:-.4,a=[];
    say('');await s(700);
    for(let i=0;i<seq.length;i++){const k=L(seq[i]);move(k,i==miss?dx:0);await s(i==miss?330:215);a.push(seq[i]);say(hangul(a));await hit(k)}
    say(hangul(a),'bad');await s(750);move(sp);await s(320);p.innerHTML=ko?'<span>생각<span class="ok">보</span>다는</span> ':'<span>keybo<span class="ok">a</span>rd</span> ';await hit(sp,120);
    await s(250);fg.style.opacity=0;await s(2300);
  }
  async color({s,kb,fg,ks,move,hit}){
    const dots=$$('.pal i',this.f);
    const l=ks.filter(k=>!k.matches('.mod,.acc,.space'));ks.forEach(k=>k.classList.add('tint'));
    // 색마다 비스듬한 줄 하나씩
    const c=l.map(k=>{let x=k.offsetWidth/2,y=0,e=k;while(e!=kb){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return {k,x,y,g:x+y*.62}}).sort((a,b)=>a.g-b.g);
    await s(600);
    for(let i=0;i<6;i++){
      dots.forEach((d,j)=>d.classList.toggle('on',i==j));await s(260);
      const set=c.slice(Math.round(i*c.length/6),Math.round((i+1)*c.length/6)).sort((a,b)=>i%2?b.y-a.y:a.y-b.y);
      for(const o of set){move(o.k);await s(150);o.k.style.setProperty('--kc',PAL[i]);o.k.style.setProperty('--kl','#23212b');await hit(o.k,70)}
    }
    fg.style.opacity=0;dots.forEach(d=>d.classList.remove('on'));await s(2400);
  }
  async glow({s,kb,ks,hit,move}){
    this.g??=0;if(this.gk!=kb){this.gk=kb;this.gf=Glow(kb,true)}
    const l=ks.filter(k=>!k.matches('.mod')),o=[.05,.62,.3,.9,.45,.75,.18,.55];
    for(const r of o){const k=l[Math.floor((r+this.g++*.037)%1*l.length)];move(k);await s(260);this.gf(k);await hit(k,110);await s(210)}
  }
  async wave({s,kb,fg}){
    // 줄마다 물결치듯 눌렸다 올라온다
    fg.style.opacity=0;const r=$$('.krow',kb).map(r=>$$('.key',r)),n=Math.max(...r.map(a=>a.length));
    for(let i=0;i<n+r.length+2;i++){r.forEach((a,y)=>a.forEach((k,x)=>{const p=Math.round(x*(n-1)/Math.max(1,a.length-1))+y;k.classList.toggle('down',p==i||p==i-1)}));await s(62)}
    await s(620);
  }
}
const all=$$('[data-d]').map((f,i)=>new Demo(f,i));
const ui=()=>{const s=ended?'end':play?'play':'stop';pp.dataset.s=s;pp.setAttribute('aria-label',T.pp[s=='play'?0:1]);$$('button',dots).forEach((b,i)=>b.setAttribute('aria-current',i==cur));all.forEach((d,i)=>d.f.classList.toggle('on',i==cur))};
// 고른 카드만 움직이고 나머지는 멈춘 그림
const pick=(i,scroll)=>{cur=i;ended=false;$$('b',dots).forEach(b=>b.style.width=0);ui();all.forEach((d,j)=>d.start(j==i));if(scroll)gal.scrollTo({left:all[i].f.offsetLeft-(gal.clientWidth-all[i].f.offsetWidth)/2,behavior:calm?'auto':'smooth'})};
const next=()=>{if(cur<all.length-1)pick(cur+1,true);else{ended=true;play=false;ui()}};
dots.innerHTML=all.map(()=>'<button><i><b></b></i></button>').join('');
$$('button',dots).forEach((b,i)=>b.onclick=()=>{play=true;pick(i,true)});
all.forEach((d,i)=>d.f.onclick=()=>{if(i!=cur){play=true;pick(i,true)}});
pp.onclick=()=>{if(ended){play=true;pick(0,true)}else{play=!play;ui()}};
let tm;gal.addEventListener('scroll',()=>{clearTimeout(tm);tm=setTimeout(()=>{const m=gal.scrollLeft+gal.clientWidth/2,i=all.map(d=>Math.abs(d.f.offsetLeft+d.f.offsetWidth/2-m)).reduce((a,v,i,l)=>v<l[a]?i:a,0);if(i!=cur){if(ended)play=true;pick(i)}},140)});
new IntersectionObserver(e=>{seen=e[0].isIntersecting},{threshold:.4}).observe(gal);
addEventListener('ready',()=>{$$('button',dots).forEach((b,i)=>b.setAttribute('aria-label',$('figcaption',all[i].f).textContent));pick(cur,true)});
}
init();
