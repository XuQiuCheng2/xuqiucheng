// 页面渲染（版式参考 Take Ninagawa）：首页 = 作品 / 略歴 / 連絡先 三段；作品页 = 映像 / 展示風景 / 作品情報 三段
// 作品名统一用日文原名；作品说明按 日本語 → English → 中文 并列；界面语言默认日语
(function(){
  const S = window.SITE, app = document.getElementById('app');
  const UI = {
    works:{ja:"作品",en:"Works",zh:"作品"}, cv:{ja:"略歴",en:"CV",zh:"履历"}, contact:{ja:"連絡先",en:"Contact",zh:"联系"},
    video:{ja:"映像",en:"Video",zh:"影像"}, images:{ja:"展示風景・画像",en:"Images",zh:"图片"}, info:{ja:"作品情報",en:"Information",zh:"作品信息"},
    year:{ja:"制作年",en:"Year",zh:"年份"}, medium:{ja:"素材・技法",en:"Materials / Medium",zh:"材料 / 媒介"},
    size:{ja:"サイズ・時間",en:"Dimensions / Duration",zh:"尺寸 / 时长"}, ex:{ja:"展示歴",en:"Exhibition History",zh:"展览记录"},
    notex:{ja:"未発表",en:"Not yet exhibited",zh:"未展出"}, photo:{ja:"撮影",en:"Photo",zh:"摄影"}, credits:{ja:"クレジット",en:"Credits",zh:"制作人员"},
    bio:{ja:"プロフィール",en:"Biography",zh:"简介"}, edu:{ja:"経歴",en:"Background",zh:"经历"}, sel:{ja:"展示・受賞・出演",en:"Exhibitions, Awards & Performances",zh:"展览・获奖・演出"},
    hint:{ja:"カーソルを動かすと痕跡が残ります。押したままドラッグすると描けます。Delete キーですべて消えます。",en:"Move the cursor to leave traces. Press and drag to paint. Press Delete to clear everything.",zh:"移动鼠标会留下痕迹，按住拖动可以作画。按 Delete 键全部清除。"}, hintTouch:{ja:"指でなぞると痕跡が残ります。",en:"Swipe to leave traces.",zh:"手指滑动会留下痕迹。"},
    clear:{ja:"絵を消す",en:"Clear painting",zh:"清除绘画"}, top:{ja:"ページの先頭へ",en:"Back to top",zh:"回到顶部"}
  };
  const LANGS=["ja","en","zh"], NAMES={ja:"日本語",en:"English",zh:"中文"};
  let lang = new URLSearchParams(location.search).get('lang') || (()=>{try{return localStorage.getItem('lang')}catch(e){}})() || 'ja';
  if(!LANGS.includes(lang)) lang='ja';
  const L = o => o ? (o[lang] || o.ja || o.en || '') : '';
  const esc = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const img = f => 'images/' + f;
  const ex = w => S.extra[w.slug] || {};
  const T = w => w.t.ja;
  const sec = (id,title,body,cls='') => `<section class="sec ${cls}" id="${id}"><h2 class="sec-title">${title}</h2>${body}</section>`;
  const subnav = (title,items) => `<div class="pagehead">${title?`<h1>${title}</h1>`:''}<nav class="subnav">${items.map(([id,t])=>`<button data-jump="${id}">${t}</button>`).join('')}</nav></div>`;

  function home(){
    const grid = `<ul class="grid">${S.works.map(w=>{
      const cover=(ex(w).img||[])[0];
      return `<li><a class="card" href="#/work/${w.slug}">
        <div class="ph">${cover?`<img src="${img(cover)}" alt="${esc(T(w))}" loading="lazy">`:''}</div>
        <p class="cap">${esc(T(w))}, ${w.year}</p></a></li>`}).join('')}</ul>`;
    const rows=a=>a.map(r=>`<div class="row"><span class="y">${r.y}</span><span>${esc(L(r))}</span></div>`).join('');
    const cv = `<div class="cv"><h3>${L(UI.bio)}</h3><p class="bio">${esc(L(S.bio))}</p>
      <h3>${L(UI.edu)}</h3>${rows(S.edu)}<h3>${L(UI.sel)}</h3>${rows(S.cv)}</div>`;
    return '<div class="homegap"></div>' + sec('works',L(UI.works),grid) + sec('cv',L(UI.cv),cv) + sec('contact',L(UI.contact),contactHTML());
  }
  // 联系方式：邮箱、Instagram 各配一个简洁线性图标
  const ICON={
    mail:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5 12 13l8.5-6.5"/></svg>',
    ig:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg>'
  };
  function contactHTML(){
    const c=S.contact;
    return `<div class="contact">${c.email?`<p><a href="mailto:${esc(c.email)}">${ICON.mail}<span>${esc(c.email)}</span></a></p>`:''}
      ${c.instagram?`<p><a href="https://www.instagram.com/${esc(c.instagram)}/" target="_blank" rel="noopener">${ICON.ig}<span>@${esc(c.instagram)}</span></a></p>`:''}</div>`;
  }
  function work(slug){
    const w=S.works.find(x=>x.slug===slug); if(!w) return home();
    const e=ex(w), imgs=e.img||[], parts=[];
    const firstEx = (w.ex&&w.ex[0]) ? L(w.ex[0]) : '';
    if(e.video) parts.push(['video',L(UI.video),`<div class="split"><p class="side">${esc(firstEx)}</p>
      <div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${e.video}" title="${esc(T(w))}" loading="lazy" allowfullscreen></iframe></div></div>`]);
    if(imgs.length) parts.push(['images',L(UI.images),`<ul class="thumbs">${imgs.map((f,i)=>`<li><button data-lb="${i}"><img src="${img(f)}" alt="${esc(T(w))} ${i+1}" loading="lazy"></button></li>`).join('')}</ul>`]);
    const st = e.st ? LANGS.filter(k=>e.st[k]).map(k=>`<div class="st" lang="${k==='zh'?'zh-Hans':k}">${e.st[k].split(/\n\s*\n/).filter(Boolean).map(p=>`<p>${esc(p)}</p>`).join('')}</div>`).join('') : '';
    const exList = (w.ex||[]).length ? `<ul>${w.ex.map(x=>`<li>${esc(L(x))}</li>`).join('')}</ul>` : `<p>${L(UI.notex)}</p>`;
    parts.push(['info',L(UI.info),`<div class="info">
      ${st}
      <dl class="meta">
        <dt>${L(UI.year)}</dt><dd>${w.year}</dd>
        <dt>${L(UI.medium)}</dt><dd>${esc(L(w.m))}</dd>
        ${w.size?`<dt>${L(UI.size)}</dt><dd>${esc(L(w.size))}</dd>`:''}
        <dt>${L(UI.ex)}</dt><dd>${exList}</dd>
        ${e.credits?`<dt>${L(UI.credits)}</dt><dd>${esc(L(e.credits))}</dd>`:''}
        ${w.photo?`<dt>${L(UI.photo)}</dt><dd>${esc(w.photo)}</dd>`:''}
      </dl></div>`]);
    lb.list = imgs.map(img);
    return subnav(`${esc(T(w))}<span class="en">${esc(w.t.en)}, ${w.year}</span>`, parts.map(p=>[p[0],p[1]]))
      + parts.map(p=>sec(p[0],p[1],p[2])).join('');
  }

  // 图片放大
  const lb = {list:[], i:0, el:document.getElementById('lightbox')};
  function openLb(i){lb.i=i;lb.el.querySelector('img').src=lb.list[i];lb.el.hidden=false;}
  lb.el.addEventListener('click',e=>{ if(e.target.dataset.step) openLb((lb.i+ +e.target.dataset.step+lb.list.length)%lb.list.length); else lb.el.hidden=true; });
  addEventListener('keydown',e=>{ if(lb.el.hidden) return; if(e.key==='Escape') lb.el.hidden=true; if(e.key==='ArrowRight') openLb((lb.i+1)%lb.list.length); if(e.key==='ArrowLeft') openLb((lb.i-1+lb.list.length)%lb.list.length); });

  app.addEventListener('click',e=>{
    const j=e.target.closest('[data-jump]'); if(j){document.getElementById(j.dataset.jump).scrollIntoView({behavior:'smooth'});}
    const b=e.target.closest('[data-lb]'); if(b){openLb(+b.dataset.lb);}
  });

  function render(){
    const h=location.hash.replace(/^#\/?/,''), [p,arg]=h.split('/');
    app.innerHTML = p==='work' ? work(arg) : home();
    document.documentElement.lang = lang==='zh'?'zh-Hans':lang;
    document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=L(UI[el.dataset.i18n==='hint'&&matchMedia('(hover: none)').matches?'hintTouch':el.dataset.i18n]));
    document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));
    if(p==='cv'||p==='contact') setTimeout(()=>document.getElementById(p)?.scrollIntoView(),0);
    window.dispatchEvent(new CustomEvent('pagechange',{detail:h||'/'}));
  }
  document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;try{localStorage.setItem('lang',lang)}catch(e){};render();});
  document.getElementById('totop').onclick=()=>scrollTo({top:0,behavior:'smooth'});
  window.addEventListener('hashchange',()=>{render(); if(!/^#\/?(cv|contact)$/.test(location.hash)) window.scrollTo(0,0);});
  render();
})();
