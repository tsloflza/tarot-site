const $=s=>document.querySelector(s), main=$('main'), bar=$('#bar'), D=ms=>cfg.motion?ms:1;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const cfg=Object.assign({lang:'sc',tone:'forest',face:'aurora',back:'aurora',reversed:true,motion:!matchMedia('(prefers-reduced-motion:reduce)').matches,style:'gentle'},store.get('tarot.cfg2'));
let game=null, view='read', busy=false;
const T=s=>cfg.lang==='sc'?[...s].map(c=>SC[c]||c).join(''):s;
const src=(deck,id)=>`assets/decks/${deck}/${id==='back'?'back':String(id).padStart(2,'0')}.webp`;
const save=()=>{store.set('tarot.cfg2',cfg)};
const star=(c='')=>$('#star').className=c;
const opts=(o,cur)=>Object.entries(o).map(([k,v])=>`<option value="${k}"${k===cur?' selected':''}>${T(Array.isArray(v)?v[0]:v)}</option>`).join('');
const btn=(act,label,extra='')=>`<button data-act="${act}" ${extra}>${T(label)}</button>`;

function header(open){
  const sel=(k,o,label)=>`<label>${T(label)}<select data-cfg="${k}">${opts(o,cfg[k])}</select></label>`;
  const box=(k,label)=>`<label><input type="checkbox" data-cfg="${k}"${cfg[k]?' checked':''}> ${T(label)}</label>`;
  $('header').innerHTML=`<h1><span>A</span>rcana</h1><nav>${btn('read','占卜',view==='read'?'aria-current="page"':'')}${btn('book','圖鑑',view==='book'?'aria-current="page"':'')}</nav>
  <details${open?' open':''}><summary aria-label="${T('設定')}"><span>⚙\uFE0E</span></summary><div class="panel">
  ${sel('lang',{tc:'繁體中文',sc:'簡體中文'},'語言')}${sel('tone',TONES,'背景色調')}${sel('face',DECKS,'牌面')}${sel('back',DECKS,'牌背')}${sel('style',STYLES,'解讀風格')}
  ${box('reversed','啟用逆位')}${box('motion','動態背景')}</div></details>`;
}
function go(fn){
  busy=true;
  main.animate([{opacity:1},{opacity:0}],{duration:D(350),fill:'forwards'}).onfinish=()=>{
    main.getAnimations().forEach(a=>a.cancel());busy=false;fn();
    main.animate([{opacity:0},{opacity:1}],{duration:D(600)})};
}
function apply(){
  document.documentElement.lang=cfg.lang==='sc'?'zh-Hans':'zh-Hant';
  document.body.dataset.tone=cfg.tone;document.body.classList.toggle('still',!cfg.motion);
}
function render(){
  apply();header($('header details')?.open);
  bar.innerHTML='';bar.hidden=!(view==='read'&&game);
  if(view==='book')return book();
  if(!game)return home();
  game.done?revealView():pickView();
}
function home(){
  main.innerHTML=`<section class="home"><h2>${T('靜心默念你的問題')}</h2><div class="spreads">${Object.entries(SPREADS).map(([k,s])=>`<button class="flip deal" data-act="start" data-k="${k}"><span class="in"><span class="b"><b>${T(s.name)}</b><small>${s.slots.length} ${T('張')}</small></span><span class="f"><img src="${src(cfg.back,'back')}" alt=""></span></span></button>`).join('')}</div></section>`;
}
function start(k){
  const d=CARDS.map((_,id)=>({id,rev:(cfg.reversed||SPREADS[k].forceRev)&&rand(2)===1}));
  for(let i=21;i>0;i--){const j=rand(i+1);[d[i],d[j]]=[d[j],d[i]]}
  game={spread:k,deck:d,picks:[],open:[]};star();save();busy=true;bar.hidden=true;
  main.innerHTML=`<section class="shuffle"><div class="pile">${Array.from({length:7},(_,i)=>`<img style="--i:${i}" src="${src(cfg.back,'back')}" alt="">`).join('')}</div><p>${T('洗牌中…')}</p></section>`;
  setTimeout(()=>go(render),cfg.motion?3000:200);
}
function rand(n){const a=new Uint32Array(1),lim=4294967296-4294967296%n;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%n}

// Lay out the current spread so that it fits a box of maxW × maxH pixels.
function board(maxW,maxH,mini){
  const s=SPREADS[game.spread];
  const boxW=i=>i===s.cross?1.75:1;
  const cols=Math.max(...s.pos.map((p,i)=>p[0]+boxW(i))), rows=Math.max(...s.pos.map(p=>p[1]))+1;
  const w=Math.min(maxW/cols,maxH/(rows*1.93),mini?120:210), H=w*1.93;
  return `<div class="board${mini?' mini':''}" style="width:${cols*w}px;height:${rows*H}px;--w:${w}px">${s.slots.map((label,i)=>{
    const [x,y]=s.pos[i], c=game.picks[i]!=null?game.deck[game.picks[i]]:null, open=game.open.includes(i);
    let body='';
    if(c&&mini) body=`<img src="${src(cfg.back,'back')}" alt="">`;
    else if(c){const [n,u,r]=CARDS[c.id];
      body=`<button class="flip${open?' open':''}" data-act="flip" data-i="${i}" aria-label="${T(label)}"><span class="in"><img class="b" src="${src(cfg.back,'back')}" alt=""><span class="f"><img class="${c.rev?'rev':''}" src="${src(cfg.face,c.id)}" alt=""><span class="cap"><b>${T(n)}</b><em>${T(c.rev?'逆位':'正位')}</em><small>${T(c.rev?r:u)}</small></span></span></span></button>`}
    const next=mini&&i===game.picks.length;
    return `<div class="slot${i===s.cross?' cross':''}${next?' next':''}" data-slot="${i}" style="left:${x*w}px;top:${y*H}px"><div class="card">${body}</div><span class="pos">${T(label)}</span></div>`}).join('')}</div>`;
}
function pickView(){
  const s=SPREADS[game.spread], n=game.picks.length, full=n===s.slots.length, wide=innerWidth>800;
  bar.innerHTML=`${n?btn('undo','復原上一張'):''}${btn('home','重選牌陣')}${full?btn('confirm','確認','class="primary"'):''}`;
  const W=main.clientWidth, H=main.clientHeight;
  const w=Math.max(36,Math.min((W*(wide?.54:.94)-70)/9,(H-130)/3/1.75,130));
  let cells='<span></span>'+[1,2,3,4,5,6,7,8].map(c=>`<span class="co">${c}</span>`).join('');
  [8,7,7].forEach((len,r)=>{cells+=`<span class="co">${'ABC'[r]}</span>`;
    for(let c=0;c<8;c++){const i=r*8+c-(r===2?1:0);
      cells+=c<len&&!game.picks.includes(i)?`<button class="pick" data-act="pick" data-i="${i}" aria-label="${'ABC'[r]}${c+1}"${full?' disabled':''}><img src="${src(cfg.back,'back')}" alt=""></button>`:'<span class="gone"></span>'}});
  main.innerHTML=`<section class="picking"><div><div class="grid" style="--w:${w}px">${cells}</div></div>
  <aside><p class="now">${T(full?'抽牌完成':'現在抽')}<b>${T(full?s.name:s.slots[n])}</b>${n} / ${s.slots.length}</p>${board(wide?W*.38:W*.9,Math.max(H-120,320),true)}</aside></section>`;
}
function revealView(){
  const s=SPREADS[game.spread], all=game.open.length===s.slots.length;
  bar.innerHTML=`${all?'':btn('all','全部翻開')}${btn('again','重新洗牌')}${btn('home','重選牌陣')}<button id="moon" data-act="copy" aria-label="${T('複製提示詞')}" title="C">☾</button>`;
  main.innerHTML=`<section class="reveal"><h2>${T(s.name)}</h2>${board(main.clientWidth*.94,Math.max(main.clientHeight-90,game.spread==='celtic'?560:280))}</section>`;
}
function prompt(){
  const s=SPREADS[game.spread];
  return T(`我的問題：

你是一位塔羅解讀師，只使用大阿爾克那。
牌陣：${s.name}
抽牌結果：
${s.slots.map((l,i)=>{const c=game.deck[game.picks[i]];return `${i+1}. ${l}：${CARDS[c.id][0]}（${c.rev?'逆位':'正位'}）`}).join('\n')}
${s.rule?s.rule+'\n':''}解讀風格：${STYLES[cfg.style][1]}
請針對我的問題，依牌位逐一解讀，再給整體建議。全文約 300 字，適合口頭朗讀。`);
}
async function copy(){
  if(view!=='read'||!game||!game.done)return;
  const text=prompt();let ok=false;
  try{await navigator.clipboard.writeText(text);ok=true}catch{
    const a=document.createElement('textarea');a.value=text;document.body.append(a);a.select();
    try{ok=document.execCommand('copy')}catch{}a.remove()}
  star();void $('#star').offsetWidth;star(ok?'ok':'fail');
}
function book(){
  main.innerHTML=`<section class="book">${CARDS.map((c,i)=>`<button data-act="zoom" data-i="${i}"><img src="${src(cfg.face,i)}" alt="" loading="lazy"><b>${T(c[0])}</b></button>`).join('')}</section>`;
}
function zoom(i,rev){
  const [n,u,r,m]=CARDS[i];
  $('#zoom').innerHTML=`<img class="${rev?'rev':''}" src="${src(cfg.face,i)}" alt=""><div><h3>${T(n)}</h3><p><b>${T('正位')}</b> ${T(u)}</p><p><b>${T('逆位')}</b> ${T(r)}</p><p>${T(m)}</p><form method="dialog"><button>${T('關閉')}</button></form></div>`;
  const d=$('#zoom');d.classList.remove('closing');d.showModal();
  d.animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}],{duration:D(1000),easing:'ease'});
}
function closeZoom(e){
  e.preventDefault();const d=$('#zoom');if(d.classList.contains('closing'))return;
  d.classList.add('closing');
  const a=d.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.9)'}],{duration:D(900),easing:'ease',fill:'forwards'});
  a.onfinish=()=>{d.close();a.cancel();d.classList.remove('closing')};
}
$('#zoom').addEventListener('submit',closeZoom);
$('#zoom').addEventListener('cancel',closeZoom);
function flip(i){
  if(game.open.includes(i))return;
  game.open.push(i);save();main.querySelector(`.flip[data-i="${i}"]`).classList.add('open');
  if(game.open.length===SPREADS[game.spread].slots.length)bar.querySelector('[data-act="all"]')?.remove();
}
function pick(el){
  const i=+el.dataset.i, target=main.querySelector(`[data-slot="${game.picks.length}"] .card`);
  const a=el.getBoundingClientRect(), b=target.getBoundingClientRect(), ghost=el.firstChild.cloneNode();
  busy=true;el.style.visibility='hidden';ghost.className='ghost';
  Object.assign(ghost.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px'});document.body.append(ghost);
  const done=()=>{ghost.remove();game.picks.push(i);save();busy=false;render()};
  ghost.animate([{},{left:b.left+'px',top:b.top+'px',width:b.width+'px'}],{duration:D(850),easing:'ease-in-out',fill:'forwards'}).onfinish=done;
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el||busy)return;
  const act=el.dataset.act;
  if(act==='read'||act==='book'){if(view!==act)go(()=>{view=act;render()})}
  else if(act==='start'){busy=true;el.classList.add('open');setTimeout(()=>go(()=>start(el.dataset.k)),D(1200))}
  else if(act==='again')go(()=>start(game.spread));
  else if(act==='confirm')go(()=>{game.done=true;save();render()});
  else if(act==='home')go(()=>{game=null;star();save();render()});
  else if(act==='undo'){game.picks.pop();star();save();render()}
  else if(act==='pick')pick(el);
  else if(act==='flip'){const i=+el.dataset.i;if(game.open.includes(i)){const c=game.deck[game.picks[i]];zoom(c.id,c.rev)}else flip(i)}
  else if(act==='all')SPREADS[game.spread].slots.forEach((_,i)=>setTimeout(()=>flip(i),i*400));
  else if(act==='copy')copy();
  else if(act==='zoom')zoom(+el.dataset.i);
});
document.addEventListener('change',e=>{
  const k=e.target.dataset.cfg;if(!k)return;
  cfg[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;
  if(k==='style'||k==='lang')star();save();
  if(k!=='style'&&!busy)render();
});
document.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='c'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)copy()});
let timer;addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!busy)render()},150)});

// Background: soft light orbs on a low-resolution canvas (blurred by CSS), plus stars and meteors.
const HUES={midnight:[225,265,195],violet:[275,315,235],forest:[150,172,95],wine:[345,15,300],ink:[220,260,40]};
const sky=$('#sky'),g=sky.getContext('2d'),mist=$('#mist'),m=mist.getContext('2d');
const stars=Array.from({length:150},()=>[Math.random(),Math.random(),Math.random()*1.7+.3,Math.random()*7]);
let last=-99;
(function paint(t){
  requestAnimationFrame(paint);if(t-last<40)return;last=t||0;
  const W=innerWidth,H=innerHeight,s=cfg.motion?last/1000:0;
  if(sky.width!==W||sky.height!==H){sky.width=W;sky.height=H;mist.width=W>>3;mist.height=H>>3}
  const w=mist.width,h=mist.height,hues=HUES[cfg.tone]||HUES.forest;
  m.clearRect(0,0,w,h);m.globalCompositeOperation='lighter';
  for(let i=0;i<7;i++){
    const x=w*(.5+.45*Math.sin(s*(.05+i*.011)+i*2.1)),y=h*(.5+.42*Math.cos(s*(.04+i*.009)+i*1.3));
    const r=Math.max(w,h)*(.16+.07*Math.sin(s*.2+i)),o=m.createRadialGradient(x,y,0,x,y,r);
    o.addColorStop(0,`hsla(${hues[i%3]},80%,48%,.42)`);o.addColorStop(1,'transparent');
    m.fillStyle=o;m.fillRect(0,0,w,h)}
  g.clearRect(0,0,W,H);g.fillStyle='#f5e9c8';
  for(const [x,y,r,p] of stars){g.globalAlpha=.15+.75*Math.abs(Math.sin(s*.5+p));g.beginPath();g.arc(x*W,((y-s*.003*r)%1+1)%1*H,r,0,7);g.fill()}
  const k=s%7;
  if(cfg.motion&&k<1.4){const n=Math.floor(s/7),x=W*((n*.37)%1)+k*260,y=H*((n*.23)%.5)+k*120,l=g.createLinearGradient(x,y,x-130,y-60);
    l.addColorStop(0,'#fff6d8');l.addColorStop(1,'transparent');g.globalAlpha=1-k/1.4;g.strokeStyle=l;g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x-130,y-60);g.stroke()}
  g.globalAlpha=1;
})(0);
render();
