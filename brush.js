// 互动笔触：鼠标滑过留下会慢慢消失的随机亮色痕迹；按住拖动则留下一幅画（每个页面各自保留，可清除）
(function(){
  const COLORS=["#e0504f","#6cae3f","#2647ff","#ffcc00","#ff4fa3","#00b3c7","#ff7a1a","#8a4dff"];
  const rand=(a,b)=>a+Math.random()*(b-a);
  // 笔触浓淡：数值越小越淡（文字是重点，所以调淡）
  const TRAIL_ALPHA=.38, PAINT_ALPHA=.48;
  const pick=prev=>{let c;do{c=COLORS[Math.floor(Math.random()*COLORS.length)];}while(c===prev);return c;};
  const trailC=document.getElementById('trail'), paintC=document.getElementById('paint');
  const tx=trailC.getContext('2d'), px=paintC.getContext('2d');
  let W,H,dpr;
  function size(){dpr=Math.min(window.devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
    for(const c of [trailC,paintC]){c.width=W*dpr;c.height=H*dpr;}
    tx.setTransform(dpr,0,0,dpr,0,0);px.setTransform(dpr,0,0,dpr,0,0);redrawPaint();}
  // 一笔 = 若干根“刷毛”，每根有固定偏移和透明度，画出来像随手的笔触
  function newStroke(color,base){
    const bristles=[];
    const n=12; for(let i=0;i<n;i++) bristles.push({o:(rand(-.5,.5)+rand(-.5,.5)),w:rand(.25,.8),a:rand(.25,.8)});
    return {color,base,bristles,pts:[]};
  }
  // 每根刷毛画成一条连续路径（不分段），避免一节一节的珠子感；速度快时刷毛收拢变细
  function path(ctx,s,pts,alpha,ox,oy){
    if(pts.length<2) return;
    ctx.strokeStyle=s.color;ctx.lineCap='round';ctx.lineJoin='round';
    for(const br of s.bristles){
      ctx.globalAlpha=br.a*alpha;ctx.lineWidth=Math.max(.8,s.base*br.w*.55);
      ctx.beginPath();
      for(let i=0;i<pts.length;i++){
        const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];
        const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
        const off=br.o*s.base*pts[i].p, x=pts[i].x-dy/len*off-ox, y=pts[i].y+dx/len*off-oy;
        if(i===0) ctx.moveTo(x,y);
        else{const pm=pts[i-1];const px_=(pm.x-dy/len*off-ox+x)/2,py_=(pm.y+dx/len*off-oy+y)/2;ctx.quadraticCurveTo(px_,py_,x,y);}
      }
      ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  // 速度越快笔越细，像真的笔
  const pressure=(v)=>Math.max(.25,Math.min(1.2,1.3-v/40));

  // ---- 痕迹（会消失）----
  // 每一笔痕迹在 3–5 秒之间随机消失
  const lifeOf=s=>s.life; let trail=[], trailStroke=null, lastMove=0, lastColor=null;
  // ---- 绘画（保留，按页面分开，坐标存页面坐标以便随滚动移动）----
  const paintings={}; let page=location.hash||'#/', cur=null, down=false, last=null;
  const strokes=()=>paintings[page]||(paintings[page]=[]);

  function redrawPaint(){
    px.clearRect(0,0,W,H);px.globalCompositeOperation='multiply';
    const ox=scrollX,oy=scrollY;
    for(const s of strokes()) path(px,s,s.pts,PAINT_ALPHA,ox,oy);
    px.globalCompositeOperation='source-over';
  }
  // 链接上也能画：拖动超过几像素才算作画，并取消这次点击
// 文字の上で押したら普通に文字を選べる（コピーできる）。絵を描くのは文字のない場所から
  const interactive=el=>el.closest('button,input,textarea,select,iframe,video');
  const onText=(el,x,y)=>{
    if(!el.closest('p,h1,h2,h3,h4,li,dd,dt,.row,.cap,.sub,.facts,.date')) return false;
    const r=document.caretRangeFromPoint?document.caretRangeFromPoint(x,y):null;
    if(!r||r.startContainer.nodeType!==3) return true;
    const rg=document.createRange(); rg.selectNodeContents(r.startContainer);
    for(const b of rg.getClientRects()) if(x>=b.left-4&&x<=b.right+4&&y>=b.top-2&&y<=b.bottom+2) return true;
    return false;
  };

  // 笔触的声音：湿润、流畅的颜料声（原创合成）——黏稠的「咻——」加上偶尔冒出的小气泡「啵」。
  // 很轻，只有安静时才听得到。浏览器规定要先点一下或按键后才能发声。
  const SND_MAX={trail:.010,paint:.020};
  let ac=null,ng=null,nf=null,out=null,sndT=0,dist=0;
  function initSound(){
    if(ac){if(ac.state==='suspended')ac.resume();return;}
    const C=window.AudioContext||window.webkitAudioContext; if(!C) return;
    ac=new C(); const sr=ac.sampleRate, len=sr*3;
    const b=ac.createBuffer(1,len,sr), d=b.getChannelData(0); let br=0;
    for(let i=0;i<len;i++){br=(br+.04*(Math.random()*2-1))/1.04; d[i]=br*2.5;}
    const src=ac.createBufferSource(); src.buffer=b; src.loop=true; src.start();
    // 带共鸣的滤波器随速度滑动 → 像液体在流动的「wah」质感
    nf=ac.createBiquadFilter(); nf.type='bandpass'; nf.frequency.value=500; nf.Q.value=3.5;
    // 缓慢晃动，让声音像黏稠液体一样有起伏
    const lfo=ac.createOscillator(), lg=ac.createGain(); lfo.frequency.value=5.5; lg.gain.value=120; lfo.connect(lg).connect(nf.frequency); lfo.start();
    ng=ac.createGain(); ng.gain.value=0;
    out=ac.createGain(); out.gain.value=1; out.connect(ac.destination);
    src.connect(nf).connect(ng).connect(out);
  }
  function blob(kind){ // 小气泡：音高快速上滑的短促正弦
    const t=ac.currentTime, o=ac.createOscillator(), g=ac.createGain(), f=rand(260,520);
    o.type='sine'; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f*rand(1.8,2.6),t+.07);
    const a=SND_MAX[kind]*rand(.6,1.1);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(a,t+.008); g.gain.exponentialRampToValueAtTime(.0001,t+.11);
    o.connect(g).connect(out); o.start(t); o.stop(t+.13);
  }
  function rustle(v,kind){
    if(!ac||ac.state!=='running') return;
    const t=ac.currentTime, k=Math.min(1,v/30);
    ng.gain.setTargetAtTime(SND_MAX[kind]*1.6*(.35+.65*k),t,.06);
    nf.frequency.setTargetAtTime(320+k*900,t,.12);
    dist+=v; if(dist>rand(90,220)){dist=0; if(Math.random()<.75) blob(kind);}
    clearTimeout(sndT); sndT=setTimeout(()=>ng.gain.setTargetAtTime(0,ac.currentTime,.2),110);
  }
  addEventListener('pointerdown',initSound,{passive:true});
  addEventListener('touchstart',initSound,{passive:true});
  addEventListener('keydown',initSound);
  let moved=0, suppressClick=false;
  addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopPropagation();suppressClick=false;}},true);
  addEventListener('dragstart',e=>e.preventDefault());

  addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'&&!down) return;
    const now=performance.now();
    if(down&&cur){
      const p={x:e.clientX+scrollX,y:e.clientY+scrollY};
      const v=Math.hypot(p.x-last.x,p.y-last.y); if(v<1.5) return;
      rustle(v,'paint');
      p.p=pressure(v); cur.pts.push(p); moved+=v; if(moved>6) suppressClick=true;
      redrawPaint();
      last=p; return;
    }
    addTrail(e.clientX,e.clientY,false);
  },{passive:true});

  function addTrail(x,y,fresh){
    const now=performance.now();
    // 停顿后重新移动、手指重新按下，或画了一段时间，就换一个随机颜色
    if(fresh||!trailStroke||now-lastMove>350||trailStroke.pts.length>60){
      lastColor=pick(lastColor); trailStroke=newStroke(lastColor,rand(3.5,8)); trailStroke.life=rand(3000,5000); trail.push(trailStroke);
    }
    const prev=trailStroke.pts[trailStroke.pts.length-1];
    const p={x,y,t:now};
    const dv=prev?Math.hypot(p.x-prev.x,p.y-prev.y):0;
    p.p=prev?pressure(dv):.6; if(dv>0) rustle(dv,'trail');
    trailStroke.pts.push(p); lastMove=now;
  }
  // 手机：手指滑动（包括滚动页面时）也留下痕迹，不影响正常滚动
  addEventListener('touchstart',e=>{const t=e.touches[0]; if(t) addTrail(t.clientX,t.clientY,true);},{passive:true});
  addEventListener('touchmove',e=>{const t=e.touches[0]; if(t) addTrail(t.clientX,t.clientY,false);},{passive:true});

  addEventListener('pointerdown',e=>{
    if(e.button!==0||e.pointerType==='touch'||interactive(e.target)||onText(e.target,e.clientX,e.clientY)) return;
    down=true; moved=0; suppressClick=false; document.body.classList.add('drawing');
    cur=newStroke(pick(lastColor),rand(6,13)); lastColor=cur.color;
    last={x:e.clientX+scrollX,y:e.clientY+scrollY,p:.8}; cur.pts.push(last); strokes().push(cur);
  });
  const up=()=>{down=false;cur=null;setTimeout(()=>suppressClick=false,0);document.body.classList.remove('drawing');};
  addEventListener('pointerup',up); addEventListener('pointercancel',up); addEventListener('blur',up);
  addEventListener('scroll',redrawPaint,{passive:true});
  addEventListener('resize',size);
  addEventListener('pagechange',()=>{page=location.hash||'#/';redrawPaint();});
  // 清除全部笔触（所有页面的绘画 + 正在消失的痕迹）：点「清除」或按 Delete / Backspace
  function clearAll(){for(const k in paintings) paintings[k]=[]; trail=[]; trailStroke=null; redrawPaint();}
  document.getElementById('clear').onclick=clearAll;
  addEventListener('keydown',e=>{
    if(e.key!=='Delete'&&e.key!=='Backspace') return;
    if(e.target.closest&&e.target.closest('input,textarea,[contenteditable]')) return;
    e.preventDefault(); clearAll();
  });

  function frame(){
    const now=performance.now();
    tx.clearRect(0,0,W,H);
    trail=trail.filter(s=>{s.pts=s.pts.filter(p=>now-p.t<s.life);return s.pts.length>0||s===trailStroke;});
    // 痕迹分成小段，每段按年龄淡出
    for(const s of trail) for(let i=0;i<s.pts.length-1;i+=4){
      const chunk=s.pts.slice(i,i+6), age=(now-chunk[chunk.length-1].t)/s.life;
      path(tx,s,chunk,Math.max(0,1-age)*TRAIL_ALPHA,0,0);
    }
    requestAnimationFrame(frame);
  }
  size();requestAnimationFrame(frame);
})();
