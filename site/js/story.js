/* 이야기 상세. 본문이 있으면(SCH.storyBody) 블록을 차례로 그리고, 없으면 짧은 화면을 그린다 */
(function(){
'use strict';
var esc=U.esc,main=U.$('#main'),s=U.story(U.param('no')),body=s&&SCH.storyBody[s.no];
if(!s||!s.title){none();return}
document.title=s.title+' | 50개 이야기 | 순천향대학교 50주년 디지털 역사관';
main.innerHTML=hero()+(body?article():brief())+turn();
light();if(body)toc();
if(location.hash){var t=document.getElementById(location.hash.slice(1));if(t)t.scrollIntoView({behavior:'instant'})}

function none(){
  document.title='이야기를 찾지 못했습니다 | 순천향대학교 50주년 디지털 역사관';
  main.classList.add('sy-none');
  main.innerHTML='<h1 class="t-h1">이야기를 찾지 못했습니다</h1><p class="read">주소에 적힌 번호의 이야기가 없습니다. 목록에서 읽을 이야기를 골라 주세요.</p><p><a class="big" href="stories.html">50개 이야기 보기</a></p>';
}
function label(when,holder){return [when,holder].filter(Boolean).map(esc).join(' · ')}

/* ---------- 머리: 제목이 가장 크다. 본문이 있는 이야기는 넓은 사진, 그 밖에는 액자에 건 사진, 사진이 없으면 그 자리에 연도 ---------- */
function hero(){
  var k=body?body.hero:s.photo,p=SCH.pics[k],full=body&&p&&p.w>=1600;
  var words='<div class="h-w"><p class="h-when"><a href="stories.html?era='+s.era+'">'+U.era(s.era).name+'</a><span class="yn">'+esc(s.when)+'</span></p><h1>'+esc(s.title)+'</h1>'+(body?'<p class="h-q">'+esc(body.question)+'</p>':s.line?'<p class="h-q">'+esc(s.line)+'</p>':'')+'</div>';
  var back='<a class="back" href="stories.html">50개 이야기</a>';
  if(full)return '<header class="hero full">'+U.photo(k,{ratio:'auto',eager:true,sizes:'100vw'})+'<div class="h-in">'+back+'<div class="h-b">'+words+photoName()+'</div></div></header>';
  return '<header class="hero '+(p?'framed':'plain')+'"><div class="h-in">'+back+words+
    (p?'<figure class="h-f" style="--w:'+(p.max||Math.min(p.w,860))+'px">'+U.photo(k,{set:'o',ratio:p.w+'/'+p.h,eager:true,sizes:'(max-width:900px) 100vw, 60vw'})+'<figcaption>'+photoName()+'</figcaption></figure>':
     '<p class="num h-y" aria-hidden="true">'+s.year+(/^\d{4}년대/.test(s.when)?'<small>년대</small>':'')+'</p>')+'</div></header>';
}
/* 대표 사진의 이름과 날짜, 그 아래 소장처나 이용 조건. 누르면 그 자료로 */
function photoName(){
  var c=U.caption(s),r=c&&U.record(c.record);if(!r)return '';
  var from=c.credit||r.holder||r.source;
  return '<a class="h-cap go" href="'+U.to.record(r.id)+'"><span><b>'+esc(c.text)+'</b>'+(from?'<br>'+esc(from):'')+'</span></a>';
}

/* ---------- 본문 ---------- */
function article(){
  return '<div class="intro"><p>'+esc(body.intro)+'</p><button type="button" class="btn" data-share>공유하기</button></div>'+
  '<div class="flow"><nav class="toc" aria-label="목차"><button type="button" class="toc-b" aria-expanded="false" aria-controls="toc-l"><span class="vh">목차, 지금 읽는 단락 </span><span class="toc-n"></span></button><p class="toc-t">목차</p><ol id="toc-l">'+body.sections.map(function(x,i){return '<li><a href="#'+x.id+'"><i>'+(i+1)+'</i>'+esc(x.nav)+'</a></li>'}).join('')+'</ol></nav>'+
  '<article>'+body.sections.map(sec).join('')+'<section class="refs"><h2 class="t-h3">참고 자료</h2><ol>'+body.refs.map(function(r){return '<li>'+esc(r)+'</li>'}).join('')+'</ol></section></article></div>'+see();
}
function sec(x,i){
  var b=x.blocks,text=b.filter(function(k){return k.t==='text'}).map(function(k){return '<p>'+glue(esc(k.text))+'</p>'}).join('');
  var q=b.filter(function(k){return k.t==='quote'}),media=b.filter(function(k){return k.t!=='text'&&k.t!=='quote'});
  /* 사료의 크기에 따라 자리를 바꾼다: 작은 사진은 글 오른쪽, 문서 카드는 글 왼쪽, 넓은 사진은 화면을 가로질러, 두 장은 어긋나게 */
  var f=media[0]||{},lay=f.t==='doc'?'doc':f.t==='images'?'pair':f.t==='image'?f.size:'plain';
  return '<section class="sec s-'+lay+'" id="'+x.id+'"><h2><span class="idx">'+(i+1)+'</span><span>'+esc(x.title)+'</span></h2><div class="txt read">'+text+'</div>'+media.map(block).join('')+'</section>'+
    q.map(function(k){return '<figure class="quote"><blockquote>'+esc(k.text)+'</blockquote><figcaption>'+esc(k.by)+'</figcaption></figure>'}).join('');
}
/* 작은따옴표로 묶은 짧은 이름과 조사 사이에서 줄이 나뉘지 않게 */
function glue(t){return t.replace(/‘[^‘’]{1,14}’[^\s.,<]*/g,'<span class="nb">$&</span>')}
function block(k){
  if(k.t==='images')return '<div class="two">'+k.items.map(function(x){return pic(x,1)}).join('')+'</div>';
  if(k.t==='doc')return '<figure class="fig doc"><div class="sheet"><p>'+esc(k.head)+'</p><ul>'+k.lines.map(function(l){return '<li>'+esc(l)+'</li>'}).join('')+'</ul></div>'+cap(k,k.rec)+'</figure>';
  return pic(k);
}
function pic(k,two){var p=SCH.pics[k.photo];
  return '<figure class="fig '+k.size+'"><div class="mat">'+U.photo(k.photo,{set:'o',ratio:k.size==='wide'?'auto':p.w+'/'+p.h,sizes:k.size==='wide'?'100vw':two?'(max-width:900px) 100vw, 46vw':'480px'})+'</div>'+cap(k,p.rec||k.photo)+'</figure>';
}
/* 누르는 곳은 자료명 하나이고, 그 영역을 사진까지 넓힌다. 자료명, 시기, 소장처는 기록관 자료와 같게 쓰고, 이야기 쪽 이름이 자료명을 품고 더 자세하면 그것을 쓴다 */
function cap(k,id){
  var r=U.record(id)||k,t=k.title||'';
  return '<figcaption><a class="go" href="'+U.to.record(id)+'">'+esc(t.indexOf(r.title)>-1?t:r.title)+'</a><span>'+label(r.when||k.when,r.holder||k.holder)+'</span></figcaption>';
}

/* ---------- 함께 보기 ---------- */
function see(){
  var v=body.see||{},p=v.leader&&U.person(v.leader);
  return '<section class="see"><h2 class="t-h2">함께 보기</h2><ul>'+
   (v.year?'<li><a href="'+U.to.year(v.year)+'"><b class="see-n num" aria-hidden="true">'+v.year+'</b><small>이 시기 연혁</small><strong class="go">'+v.year+'년</strong></a></li>':'')+
   (p?'<li class="see-p"><a class="lit-card" href="'+U.to.leader(v.leader)+'">'+U.portrait(v.leader,{alt:''})+'<small>이끈 사람들</small><strong class="go">'+esc(p.name)+'</strong></a></li>':'')+
   (v.shine?'<li class="see-s"><a href="soon.html?m=shine"><b aria-hidden="true"></b><strong class="go">순천향을 빛낸 사람들</strong></a></li>':'')+'</ul></section>'+where();
}
/* 이야기의 장소: 캠퍼스 지도에 있는 건물이 잡힐 때만 */
function where(){
  var l=U.storyPlaces(s);
  return l.length?'<div class="at"><h2 class="t-h3">이야기의 장소</h2><p>'+l.map(function(b){return '<a class="go" href="'+U.to.campus(b)+'">'+esc(b)+', 지도에서 보기</a>'}).join('')+'</p></div>':'';
}

/* ---------- 원고가 아직 없는 이야기 ---------- */
function brief(){
  var l=s.events.map(U.event),own=l.length,y=own?l[0].year:Math.max(s.year,/^\d{4}년대|^\d{4}~\d{4}년대/.test(s.when)?U.era(s.era).from:0);
  if(!own)l=U.events({year:y}).slice(0,4);
  return '<div class="brief"><div class="b-l"><p>이 이야기의 원고는 준비 중입니다.</p><button type="button" class="btn" data-share>공유하기</button></div>'+
   '<section class="b-r"><h2 class="t-h3">이 시기 연혁</h2><ol>'+l.map(function(e){return '<li><a href="'+U.to.year(e.year)+'"><time>'+e.date+'</time><span>'+esc(e.title)+'</span></a></li>'}).join('')+'</ol><a class="go" href="'+U.to.year(y)+'">'+y+'년 연혁 보기</a>'+where()+'</section></div>';
}

/* ---------- 이전, 다음. 연도 순, 같은 해는 번호 순 ---------- */
function turn(){
  var l=U.stories().sort(function(a,b){return a.year-b.year||a.no-b.no}),i=l.indexOf(s);
  function one(x,c,t){return x?'<a class="'+c+'" href="'+U.to.story(x.no)+'"><small>'+t+'</small><i class="num" aria-hidden="true">'+x.year+'</i><strong>'+esc(x.title)+'</strong></a>':'<a class="'+c+'" href="stories.html"><small>목록으로</small><i class="num" aria-hidden="true">50</i><strong>이야기 목록</strong></a>'}
  return '<nav class="turn" aria-label="이전 이야기와 다음 이야기">'+one(l[i-1],'t-p','이전 이야기')+one(l[i+1],'t-n','다음 이야기')+'</nav>';
}

/* 사진이 화면에 들어오면 불이 켜진다 */
function light(){
  requestAnimationFrame(function(){requestAnimationFrame(function(){U.$('.hero').classList.add('on')})});
  var f=U.$$('.fig');
  if(U.calm||!window.IntersectionObserver){f.forEach(function(x){x.classList.add('on')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{rootMargin:'0px 0px -22% 0px'});
  f.forEach(function(x){io.observe(x)});
  addEventListener('beforeprint',function(){f.forEach(function(x){x.classList.add('on')})});
}

/* 목차: 지금 단락을 표시하고, 빛이 읽은 만큼 내려간다 */
function toc(){
  var nav=U.$('.toc'),b=U.$('.toc-b'),as=U.$$('ol a',nav),ss=U.$$('.sec'),art=U.$('article'),cur=-1,wait=0;
  function run(){
    wait=0;var line=innerHeight*.38,i=0,r=art.getBoundingClientRect();
    ss.forEach(function(x,n){if(x.getBoundingClientRect().top<=line)i=n});
    var a=ss[i].getBoundingClientRect().top,z=i<ss.length-1?ss[i+1].getBoundingClientRect().top:r.bottom,f=Math.max(0,Math.min(1,(line-a)/(z-a)));
    nav.style.setProperty('--at',((i+f)/ss.length).toFixed(4));
    if(i===cur)return;cur=i;
    as.forEach(function(x,n){if(n===i)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current')});
    U.$('.toc-n').innerHTML='<i>'+(i+1)+'</i>'+esc(body.sections[i].nav);
  }
  function ask(){if(!wait)wait=requestAnimationFrame(run)}
  function fold(o){nav.classList.toggle('open',o);b.setAttribute('aria-expanded',o)}
  b.addEventListener('click',function(){fold(!nav.classList.contains('open'))});
  U.$('ol',nav).addEventListener('click',function(){fold(false)});
  nav.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){fold(false);b.focus()}});
  document.addEventListener('click',function(e){if(!nav.contains(e.target))fold(false)});
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);addEventListener('load',ask);run();
}
})();
