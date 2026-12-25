const $=s=>document.querySelector(s), main=$('main');
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const cfg=Object.assign({lang:'tc',tone:'midnight',face:'aurora',back:'aurora',reversed:true,motion:!matchMedia('(prefers-reduced-motion:reduce)').matches,style:'gentle'},store.get('tarot.cfg'));
let game=store.get('tarot.game'), view='read', busy=false;
const T=s=>cfg.lang==='sc'?[...s].map(c=>SC[c]||c).join(''):s;
const src=(deck,id)=>`assets/decks/${deck}/${id==='back'?'back':String(id).padStart(2,'0')}.webp`;
const save=()=>{store.set('tarot.cfg',cfg);store.set('tarot.game',game)};
const star=(c='')=>$('#star').className=c;
const opts=(o,cur)=>Object.entries(o).map(([k,v])=>`<option value="${k}"${k===cur?' selected':''}>${T(Array.isArray(v)?v[0]:v)}</option>`).join('');
const btn=(act,label,extra='')=>`<button data-act="${act}" ${extra}>${T(label)}</button>`;

function header(){
  const sel=(k,o,label)=>`<label>${T(label)}<select data-cfg="${k}">${opts(o,cfg[k])}</select></label>`;
  $('header').innerHTML=`<h1>Arcana</h1><nav>${btn('read','占卜',view==='read'?'aria-current="page"':'')}${btn('book','圖鑑',view==='book'?'aria-current="page"':'')}</nav>
  <details><summary>${T('設定')}</summary><div class="panel">
  ${sel('lang',{tc:'繁體中文',sc:'簡體中文'},'語言')}${sel('tone',TONES,'背景色調')}${sel('face',DECKS,'牌面')}${sel('back',DECKS,'牌背')}
  <label><input type="checkbox" data-cfg="reversed"${cfg.reversed?' checked':''}> ${T('啟用逆位（下次洗牌生效）')}</label>
  <label><input type="checkbox" data-cfg="motion"${cfg.motion?' checked':''}> ${T('動態背景')}</label></div></details>`;
}
function apply(){
  document.documentElement.lang=cfg.lang==='sc'?'zh-Hans':'zh-Hant';
  document.body.dataset.tone=cfg.tone;document.body.classList.toggle('still',!cfg.motion);
}
function render(){
  apply();const open=$('header details')?.open;header();if(open)$('header details').open=true;
  if(view==='book')return book();
  if(!game)return home();
  game.picks.length<SPREADS[game.spread].slots.length?pickView():revealView();
}
function home(){
  main.innerHTML=`<section class="home"><h2>${T('靜心默念你的問題')}</h2><div class="spreads">${Object.entries(SPREADS).map(([k,s])=>`<button data-act="start" data-k="${k}"><b>${T(s.name)}</b><small>${s.slots.length} ${T('張')}</small></button>`).join('')}</div></section>`;
}
function start(k){
  const d=CARDS.map((_,id)=>({id,rev:(cfg.reversed||SPREADS[k].forceRev)&&rand(2)===1}));
  for(let i=21;i>0;i--){const j=rand(i+1);[d[i],d[j]]=[d[j],d[i]]}
  game={spread:k,deck:d,picks:[],open:[]};star();save();busy=true;
  main.innerHTML=`<section class="shuffle"><div class="pile">${Array.from({length:7},(_,i)=>`<img style="--i:${i}" src="${src(cfg.back,'back')}" alt="">`).join('')}</div><p>${T('洗牌中…')}</p></section>`;
  setTimeout(()=>{busy=false;render()},cfg.motion?1600:200);
}
function rand(n){const a=new Uint32Array(1),lim=4294967296-4294967296%n;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%n}

// Lay out the current spread so that it fits a box of maxW × maxH pixels.
function board(maxW,maxH,mini){
  const s=SPREADS[game.spread];
  const boxW=i=>i===s.cross?1.75:1;
  const cols=Math.max(...s.pos.map((p,i)=>p[0]+boxW(i))), rows=Math.max(...s.pos.map(p=>p[1]))+1;
  const w=Math.min(maxW/cols,maxH/(rows*1.93),mini?70:210), H=w*1.93;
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
  const s=SPREADS[game.spread], n=game.picks.length, wide=innerWidth>800;
  const w=Math.max(36,Math.min((innerWidth*(wide?.64:.9)-60)/9,(innerHeight-250)/3/1.75,130));
  let cells='<span></span>'+[1,2,3,4,5,6,7,8].map(c=>`<span class="co">${c}</span>`).join('');
  [8,7,7].forEach((len,r)=>{cells+=`<span class="co">${'ABC'[r]}</span>`;
    for(let c=0;c<8;c++){const i=r*8+c-(r===2?1:0);
      cells+=c<len&&!game.picks.includes(i)?`<button class="pick" data-act="pick" data-i="${i}" aria-label="${'ABC'[r]}${c+1}"><img src="${src(cfg.back,'back')}" alt=""></button>`:'<span class="gone"></span>'}});
  main.innerHTML=`<section class="picking"><div><div class="grid" style="--w:${w}px">${cells}</div></div>
  <aside><p class="now">${T('現在抽')}<b>${T(s.slots[n])}</b>${n+1} / ${s.slots.length}</p>${board(wide?innerWidth*.26:innerWidth*.9,innerHeight-320,true)}</aside></section>
  <footer>${n?btn('undo','復原上一張'):''}${btn('home','重選牌陣')}</footer>`;
}
function revealView(){
  const s=SPREADS[game.spread], all=game.open.length===s.slots.length;
  main.innerHTML=`<section class="reveal"><h2>${T(s.name)}</h2>${board(innerWidth*.94,Math.max(innerHeight-250,game.spread==='celtic'?620:300))}</section>
  <footer>${all?'':btn('all','全部翻開')}${game.open.length?'':btn('undo','復原上一張')}${btn('again','重新洗牌')}${btn('home','重選牌陣')}
  <label>${T('解讀風格')}<select data-cfg="style">${opts(STYLES,cfg.style)}</select></label>
  <button id="moon" data-act="copy" aria-label="${T('複製提示詞')}" title="C">☾</button></footer>`;
}
function prompt(){
  const s=SPREADS[game.spread];
  return T(`我的問題：

你是一位塔羅解讀師，只使用大阿爾克那。
牌陣：${s.name}
抽牌結果：
${s.slots.map((l,i)=>{const c=game.deck[game.picks[i]];return `${i+1}. ${l}：${CARDS[c.id][0]}（${c.rev?'逆位':'正位'}）`}).join('\n')}
${s.rule?s.rule+'\n':''}解讀風格：${STYLES[cfg.style][1]}
請針對我的問題，依牌位逐一解讀，再給整體建議。全文約 300 字，適合口頭朗讀，請使用繁體中文回覆。`);
}
async function copy(){
  if(view!=='read'||!game||game.picks.length<SPREADS[game.spread].slots.length)return;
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
  $('#zoom').showModal();
}
function flip(i){
  if(game.open.includes(i))return;
  game.open.push(i);save();main.querySelector(`.flip[data-i="${i}"]`).classList.add('open');
  if(game.open.length===1)main.querySelector('[data-act="undo"]')?.remove();
  if(game.open.length===SPREADS[game.spread].slots.length)main.querySelector('[data-act="all"]')?.remove();
}
function pick(el){
  const i=+el.dataset.i, target=main.querySelector(`[data-slot="${game.picks.length}"] .card`);
  const a=el.getBoundingClientRect(), b=target.getBoundingClientRect(), ghost=el.firstChild.cloneNode();
  busy=true;el.style.visibility='hidden';ghost.className='ghost';
  Object.assign(ghost.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px'});document.body.append(ghost);
  const done=()=>{ghost.remove();game.picks.push(i);save();busy=false;render()};
  ghost.animate([{},{left:b.left+'px',top:b.top+'px',width:b.width+'px'}],{duration:cfg.motion?500:1,easing:'ease-in-out',fill:'forwards'}).onfinish=done;
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el||busy)return;
  const act=el.dataset.act;
  if(act==='read'||act==='book'){view=act;render()}
  else if(act==='start')start(el.dataset.k);
  else if(act==='again')start(game.spread);
  else if(act==='home'){game=null;star();save();render()}
  else if(act==='undo'){game.picks.pop();star();save();render()}
  else if(act==='pick')pick(el);
  else if(act==='flip'){const i=+el.dataset.i;if(game.open.includes(i)){const c=game.deck[game.picks[i]];zoom(c.id,c.rev)}else flip(i)}
  else if(act==='all')SPREADS[game.spread].slots.forEach((_,i)=>setTimeout(()=>flip(i),i*220));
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

const cv=$('#sky'),g=cv.getContext('2d'),stars=Array.from({length:110},()=>[Math.random(),Math.random(),Math.random()*1.6+.3,Math.random()*7]);
let last=0;
(function sky(t){
  requestAnimationFrame(sky);if(t-last<50)return;last=t||0;
  if(cv.width!==innerWidth||cv.height!==innerHeight){cv.width=innerWidth;cv.height=innerHeight}
  g.clearRect(0,0,cv.width,cv.height);g.fillStyle='#f5e9c8';const s=cfg.motion?last/1000:0;
  for(const [x,y,r,p] of stars){g.globalAlpha=.25+.55*Math.abs(Math.sin(s*.6+p));g.beginPath();g.arc(x*cv.width,((y-s*.004*r)%1+1)%1*cv.height,r,0,7);g.fill()}
})(0);
render();
