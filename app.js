// 页面渲染（版式参考 Take Ninagawa）：首页 = 作品 / 略歴 / 連絡先 三段；作品页 = 映像 / 展示風景 / 作品情報 三段
// 作品名统一用日文原名；作品说明按 日本語 → English → 中文 并列；界面语言默认日语
(function(){
  const S = window.SITE, app = document.getElementById('app');
  const UI = {
    works:{ja:"作品",en:"Works",zh:"作品"}, cv:{ja:"略歴",en:"CV",zh:"履历"}, contact:{ja:"連絡先",en:"Contact",zh:"联系"}, word:{ja:"Word",en:"Word",zh:"Word"},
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
  const T = w => L(w.t);
  // 版式参考 Cargo（cargocollective.com/akisasamoto）：全部居中；首页只有作品小图；略歴、連絡先各自一页；作品页是窄栏，图片竖排
  function home(){
    return `<ul class="grid home">${S.works.map(w=>{
      const cover=(ex(w).img||[])[0];
      return `<li><a class="card" href="#/work/${w.slug}">
        <div class="ph">${cover?`<img src="${img(cover)}" alt="${esc(T(w))}" loading="lazy">`:''}</div>
        <p class="cap">${esc(T(w))}</p></a></li>`}).join('')}</ul>`;
  }
  function cv(){
    const rows=a=>a.map(r=>`<div class="row"><span class="y">${r.y}</span><span>${esc(L(r))}</span></div>`).join('');
    return `<section class="page cv"><h2 class="label">${L(UI.cv)}</h2><p class="bio">${esc(L(S.bio))}</p>
      <h3>${L(UI.edu)}</h3>${rows(S.edu)}<h3>${L(UI.sel)}</h3>${rows(S.cv)}</section>`;
  }
  // Word：读 word.md（可以在 GitHub 网页上直接编辑，保存后自动上线）
  // 写法：每篇以「## 日期 标题」开头，下面写正文，段落之间空一行；新的写在最上面
  let wordCache=null;
  function parseWord(md){
    return md.split(/^## /m).map(s=>s.trim()).filter(Boolean).map(block=>{
      const [head,...rest]=block.split('\n'); const m=head.trim().match(/^([0-9][0-9./-]*)\s*(.*)$/);
      return {date:m?m[1]:'', title:m?m[2]:head.trim(), paras:rest.join('\n').split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean)};
    });
  }
  function word(){
    if(wordCache===null){
      wordCache=false;
      fetch('word.md?'+Date.now()).then(r=>r.ok?r.text():Promise.reject()).then(t=>{wordCache=parseWord(t);}).catch(()=>{wordCache=[];}).finally(()=>{ if(/^#\/?word/.test(location.hash)) render(); });
      return `<section class="page words"><h2 class="label">Word</h2></section>`;
    }
    const list=(wordCache||[]).map(w=>`<article class="post">${w.date?`<p class="date">${esc(w.date)}</p>`:''}${w.title?`<h3>${esc(w.title)}</h3>`:''}<div class="st">${w.paras.map(p=>`<p>${esc(p)}</p>`).join('')}</div></article>`).join('');
    return `<section class="page words"><h2 class="label">Word</h2>${list}</section>`;
  }
  function contact(){ return `<section class="page"><h2 class="label">${L(UI.contact)}</h2>${contactHTML()}</section>`; }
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
    const i=S.works.findIndex(x=>x.slug===slug); if(i<0) return home();
    const w=S.works[i], e=ex(w), imgs=e.img||[];
    const prev=S.works[(i-1+S.works.length)%S.works.length], next=S.works[(i+1)%S.works.length];
    const st = e.st ? LANGS.filter(k=>e.st[k]).map(k=>`<div class="st" lang="${k==='zh'?'zh-Hans':k}">${e.st[k].split(/\n\s*\n/).filter(Boolean).map(p=>`<p>${esc(p)}</p>`).join('')}</div>`).join('') : '';
    const exList = (w.ex||[]).length ? w.ex.map(x=>`<li>${esc(L(x))}</li>`).join('') : `<li>${L(UI.notex)}</li>`;
    lb.list = imgs.map(img);
    return `<article class="work">
      <h1>${esc(T(w))}</h1>
      <p class="sub">${esc(lang==='ja'?w.t.en:w.t.ja)}</p>
      <p class="facts">${w.year} · ${esc(L(w.m))}${w.size?` · ${esc(L(w.size))}`:''}</p>
      ${imgs.map((f,n)=>`<button class="shot" data-lb="${n}"><img src="${img(f)}" alt="${esc(T(w))} ${n+1}" loading="${n?'lazy':'eager'}"></button>`).join('')}
      ${e.video?`<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${e.video}" title="${esc(T(w))}" loading="lazy" allowfullscreen></iframe></div>`:''}
      <div class="text">${st}</div>
      <dl class="meta">
        <dt>${L(UI.ex)}</dt><dd><ul>${exList}</ul></dd>
        ${e.credits?`<dt>${L(UI.credits)}</dt><dd>${esc(L(e.credits))}</dd>`:''}
        ${w.photo?`<dt>${L(UI.photo)}</dt><dd>${esc(w.photo)}</dd>`:''}
      </dl>
      <nav class="pn"><a href="#/work/${prev.slug}">← ${esc(T(prev))}</a><a href="#/">${L(UI.works)}</a><a href="#/work/${next.slug}">${esc(T(next))} →</a></nav>
    </article>`;
  }

  // 图片放大
  const lb = {list:[], i:0, el:document.getElementById('lightbox')};
  function openLb(i){lb.i=i;lb.el.querySelector('img').src=lb.list[i];lb.el.hidden=false;}
  lb.el.addEventListener('click',e=>{ if(e.target.dataset.step) openLb((lb.i+ +e.target.dataset.step+lb.list.length)%lb.list.length); else lb.el.hidden=true; });
  addEventListener('keydown',e=>{ if(lb.el.hidden) return; if(e.key==='Escape') lb.el.hidden=true; if(e.key==='ArrowRight') openLb((lb.i+1)%lb.list.length); if(e.key==='ArrowLeft') openLb((lb.i-1+lb.list.length)%lb.list.length); });

  app.addEventListener('click',e=>{
    const b=e.target.closest('[data-lb]'); if(b){openLb(+b.dataset.lb);}
  });

  function render(){
    const h=location.hash.replace(/^#\/?/,''), [p,arg]=h.split('/');
    app.innerHTML = p==='work' ? work(arg) : p==='cv' ? cv() : p==='contact' ? contact() : p==='word' ? word() : home();
    document.querySelectorAll('[data-nav]').forEach(x=>x.classList.toggle('on',x.dataset.nav===(p==='work'||!p?'works':p)));
    document.documentElement.lang = lang==='zh'?'zh-Hans':lang;
    document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=L(UI[el.dataset.i18n==='hint'&&matchMedia('(hover: none)').matches?'hintTouch':el.dataset.i18n]));
    document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));
    window.dispatchEvent(new CustomEvent('pagechange',{detail:h||'/'}));
  }
  document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;try{localStorage.setItem('lang',lang)}catch(e){};render();});
  // 菜单按钮：点开 / 再点关闭；点链接、点页面其他地方、按 Esc 都会关上
  const mb=document.getElementById('menubtn'), menu=document.getElementById('menu');
  const setMenu=open=>{menu.hidden=!open; mb.setAttribute('aria-expanded',String(open));};
  mb.onclick=e=>{e.stopPropagation(); setMenu(menu.hidden);};
  menu.addEventListener('click',e=>{ if(e.target.closest('a')) setMenu(false); });
  document.addEventListener('click',e=>{ if(!menu.hidden&&!e.target.closest('#menu,#menubtn')) setMenu(false); });
  addEventListener('keydown',e=>{ if(e.key==='Escape') setMenu(false); });
  document.getElementById('totop').onclick=()=>scrollTo({top:0,behavior:'smooth'});
  window.addEventListener('hashchange',()=>{render(); window.scrollTo(0,0);});
  render();
})();
