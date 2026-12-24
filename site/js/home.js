(function(){
'use strict';
var $=U.$,$$=U.$$,S=SCH,root=document.documentElement,walk=$('#walk'),stage=$('.stage');
var MIN=1978,MAX=2028,LAST=2026;   /* 걷는 연도, 기록이 있는 마지막 해 */
var beats=$$('.beat').map(function(el){return {el:el,a:+el.dataset.y0,b:+el.dataset.y1,len:+el.dataset.len,era:+el.dataset.era,num:$('.num',el),say:$('.say',el),cur:0}});
var walking=null,vh=0,lw=0,total=0,cur=0,on=null;

/* ---------- 처음 화면: 통합검색과 바로 찾는 낱말 ---------- */
$('.it-w ul').innerHTML=['입학식','도서관','서석조','글로컬대학'].filter(function(w){return U.searchAll(w).total}).map(function(w){return '<li><a href="'+U.to.search(w)+'">'+w+'</a></li>'}).join('');
$('.it-f').addEventListener('submit',function(e){e.preventDefault();location.href=U.to.search($('#iq').value.trim())});

/* 사진 이름과 시기. 자료의 값을 그대로 적는다(이름에 시기가 들어 있으면 한 번만) */
$$('[data-rec]').forEach(function(p){var r=U.record(p.dataset.rec);if(r)p.innerHTML='<span class="vh">사진 </span>'+U.esc(r.title.indexOf(r.when)<0?r.title+', '+r.when:r.title)});

/* ---------- 걷기: 그해 기록을 장면에 싣는다 ---------- */
function weight(e){return (e.major?8:0)+(e.stories.length?3:0)-(e.title.length>44?2:0)}
function pick(y,n){return U.events({year:y}).map(function(e,i){return [e,i]}).sort(function(a,b){return weight(b[0])-weight(a[0])||a[1]-b[1]}).slice(0,n).sort(function(a,b){return a[1]-b[1]}).map(function(x){return x[0]})}
/* 긴 제목 끝의 괄호 설명은 연혁에서 읽는다 */
function short(t){return t.length>40?t.replace(/\s*\([^()]*\)\s*$/,''):t}
function li(e){return '<li'+(e.major?' class="mj"':'')+'><time>'+e.date+'</time><span>'+U.esc(short(e.title))+'</span></li>'}
var READY=U.record('committee_2026');   /* 2027~2028년은 연혁이 없어 사진 속 준비위원회 출범을 적는다 */
function fill(b,y){
  if(b.cur===y)return;b.cur=y;b.num.textContent=y;
  var l=y>LAST?[READY&&{date:READY.when,title:READY.title}].filter(Boolean):pick(y,+b.el.dataset.max||(innerWidth<1001?2:3));
  b.say.innerHTML=l.length?'<ol class="now">'+l.map(li).join('')+'</ol>':'';fit(b);
}
/* 기록 칸의 높이는 장면마다 같다. 넘치면 아래 줄부터 덜어 내되 주요 사건은 남긴다 */
function fit(b){var l=$('.now',b.el);if(walking&&l)while(l.children.length>1&&l.offsetHeight>b.say.clientHeight+1){var x=$$('li:not(.mj)',l).pop()||l.lastElementChild;x.remove()}}
var mark=U.ruler($('.ruler'),{min:MIN,max:MAX,eras:S.eras,deca:function(y){return y%10===8},mid:function(){return false},go:go,next:function(c,d){return Math.max(MIN,Math.min(MAX,c+d))}});
function show(y,era){cur=y;mark(y,era,y+'년, '+S.eras[era][0])}
function set(b,y){
  fill(b,y);if(cur!==y)show(y,b.era);
  if(on!==b){if(on)on.el.classList.remove('on');b.el.classList.add('on');on=b}
}
/* 스크롤 위치와 연도를 잇는다. 스크롤은 브라우저가 하고, 여기서는 읽기만 한다 */
function layout(){
  var want=!U.calm&&innerHeight>=480;
  if(want!==walking){walking=want;root.classList.toggle('walking',want);on=null;
    beats.forEach(function(b){b.el.classList.remove('on')});   /* 걷기를 껐을 때 모두 켜 둔 장면을 거둔다 */
    if(!want)beats.forEach(function(b){b.el.classList.add('on');fill(b,b.cur||(b.a===2027?MAX:b.a))})}
  vh=innerHeight;lw=root.clientWidth;total=0;
  beats.forEach(function(b){if(walking)b.cur=0;b.top=total;b.h=b.len*(innerWidth<761?.8:1)*vh/100;total+=b.h});
  walk.style.height=walking?total+vh+'px':'';
  draw();rest();
}
/* 보이지 않는 장면에도 기록을 실어 둔다. 화면에서만 감추므로 낭독기는 다섯 시대를 차례로 읽는다 */
function rest(){if(walking)beats.forEach(function(b){if(!b.cur)fill(b,b.a===2027?MAX:b.a)})}
function draw(){
  var b;if(Math.abs(root.clientWidth-lw)>1)return;
  if(!walking){var mid=innerHeight*.5;b=beats.filter(function(b){var r=b.el.getBoundingClientRect();return r.top<=mid&&r.bottom>mid})[0];if(b)show(b.cur,b.era);return}
  if(scrollY-walk.offsetTop>total+vh)return;
  var s=Math.max(0,Math.min(total-1,scrollY-walk.offsetTop));b=beats.filter(function(b){return s>=b.top}).pop();
  var p=(s-b.top)/b.h,n=b.b-b.a+1;
  b.el.style.setProperty('--p',p.toFixed(4));set(b,b.a+Math.min(n-1,Math.floor(p*n)));
}
function go(y,quick){
  var b=beats.filter(function(b){return y>=b.a&&y<=b.b})[0];if(!b)return;
  if(!walking){fill(b,y);show(y,b.era);scrollTo({top:b.el.getBoundingClientRect().top+scrollY,behavior:'instant'});return}
  var n=b.b-b.a+1,t=walk.offsetTop+(y===MIN?0:b.top+(y-b.a+.5)/n*b.h);
  scrollTo({top:t,behavior:quick||Math.abs(t-scrollY)>vh*2.2?'instant':'smooth'});
}
var tick=false;addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(function(){tick=false;draw()})}},{passive:true});
/* lw: 자리를 잰 때의 폭. 화면을 돌리는 도중에 온 스크롤로 해가 바뀌지 않게 한다 */
/* 휴대폰 주소창이 접히는 정도의 높이 변화에는 다시 재지 않는다 */
var rw=innerWidth;addEventListener('resize',function(){if(innerWidth===rw&&Math.abs(innerHeight-vh)<130&&innerWidth<1001)return;rw=innerWidth;
  /* 걷던 해, 또는 읽던 구역으로 돌아간다 */
  var y=cur,at=$$('main>section').filter(function(s){return s.getBoundingClientRect().bottom>(s===walk&&walking?innerHeight:innerHeight*.4)})[0],top=at&&at.getBoundingClientRect().top;
  layout();if(at===walk&&y){go(y,true);draw()}else if(at)scrollBy({top:at.getBoundingClientRect().top-top,behavior:'instant'});where()});
/* 걷는 무대가 화면을 반 넘게 채웠을 때만 화살표 키로 해를 옮긴다 */
function onStage(){var r=walk.getBoundingClientRect();return r.top<innerHeight*.5&&r.bottom>innerHeight*.5}
document.addEventListener('keydown',function(e){if((e.key!=='ArrowRight'&&e.key!=='ArrowLeft')||U.typing(e)||e.defaultPrevented||!onStage())return;e.preventDefault();go(Math.max(MIN,Math.min(MAX,cur+(e.key==='ArrowRight'?1:-1))),true)});
document.addEventListener('click',function(e){var a=e.target.closest('[data-year]');if(a){e.preventDefault();go(+a.dataset.year)}});
function byHash(){var m=location.hash.match(/^#y?(\d{4})$/);if(m&&+m[1]>=MIN&&+m[1]<=MAX&&location.hash!=='#y2028')go(+m[1],true)}

/* 글꼴이 늦게 오면 글의 높이가 달라지므로 기록을 다시 싣고 맞춘다 */
function refit(){if(!walking)return;beats.forEach(function(b){b.cur=0});if(on)fill(on,cur);draw();rest()}

/* ---------- 지금 보는 구간: 머리글 아래에 붙어 다닌다. 걷는 동안에는 시대 이름까지 ---------- */
var hereL=$$('.here a'),hereS=hereL.map(function(a){return $(a.hash)}),hereE=$('.here-e'),hereI=-1;
function where(){
  var i=0;hereS.forEach(function(s,n){if(s.getBoundingClientRect().top<=innerHeight*.38)i=n});
  if(innerHeight+scrollY>=root.scrollHeight-4)i=hereS.length-1;
  var t=hereS[i]===walk?S.eras[cur?U.eraOf(cur):0][0]:'';
  if(hereE.textContent!==t)hereE.textContent=t;else if(i===hereI)return;
  hereI=i;hereL.forEach(function(a,n){if(n===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  var o=$('.here ol'),a=hereL[i];o.scrollLeft=a.offsetLeft-(o.clientWidth-a.offsetWidth)/2;   /* 좁은 화면에서는 켜진 이름을 가운데로 */
}
addEventListener('scroll',function(){requestAnimationFrame(where)},{passive:true});

/* ---------- 나의 순천향 찾기 ---------- */
var dial=$('.dial'),dIn=$('.dial-in'),h='';for(var y=MIN;y<=LAST;y++)h+='<span data-y="'+y+'">'+y+'</span>';dIn.innerHTML=h;
var items=$$('span',dIn),yr=0,dt;
function pos(y){var s=items[y-MIN];return s.offsetLeft+s.offsetWidth/2-dial.clientWidth/2}
function turn(y,quick){y=Math.max(MIN,Math.min(LAST,y));if(quick)choose(y);dial.scrollTo({left:pos(y),behavior:quick||U.calm||Math.abs(y-yr)>4?'instant':'smooth'})}
function near(){return MIN+Math.max(0,Math.min(LAST-MIN,Math.round(dial.scrollLeft/items[0].offsetWidth)))}
dial.addEventListener('scroll',function(){var y=near();if(y!==yr&&!(Math.abs(dial.scrollLeft-pos(yr))<3))choose(y)},{passive:true});
function choose(y){if(yr)items[yr-MIN].classList.remove('on');yr=y;items[y-MIN].classList.add('on');dial.setAttribute('aria-valuenow',y);dial.setAttribute('aria-valuetext',y+'년');clearTimeout(dt);dt=setTimeout(tell,120)}
addEventListener('resize',function(){if(yr)dial.scrollLeft=pos(yr)});   /* 화면 폭이 바뀌어도 고른 해가 가운데 */
dial.addEventListener('keydown',function(e){var k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key];if(e.key==='Home')k=-99;if(e.key==='End')k=99;if(k){e.preventDefault();turn(yr+k,true)}});
$$('[data-d]').forEach(function(b){b.addEventListener('click',function(){turn(yr+ +b.dataset.d)})});
var dg=null;dial.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button)return;dg={x:e.clientX,l:dial.scrollLeft,m:false};dial.setPointerCapture(e.pointerId)});
dial.addEventListener('pointermove',function(e){if(!dg)return;var d=e.clientX-dg.x;if(Math.abs(d)>5)dg.m=true;if(dg.m){dial.classList.add('drag');dial.scrollLeft=dg.l-d}});
dial.addEventListener('pointerup',function(e){if(!dg)return;var m=dg.m;dg=null;dial.classList.remove('drag');if(m)turn(near(),false);else{var r=dial.getBoundingClientRect(),o=Math.round((e.clientX-r.left-r.width/2)/items[0].offsetWidth);if(o)turn(yr+o)}});
dial.addEventListener('pointercancel',function(){dg=null;dial.classList.remove('drag')});
/* 학과와 조직: 연혁의 날짜와 제목을 그대로 보여 준다. [고르는 이름, 연혁 날짜, 제목에 든 낱말].
   단과대학 여섯은 연혁에 없어 학과와 조직 자료의 글을 쓴다 */
var DEPT=[['순천향의과대학','1978.03.01','의과대학'],['물리학과, 화학과, 생물학과','1979.09.20','물리학과'],['대학원','1984.03.01','대학원'],['지역사회개발대학원','1988.11.30','지역사회'],['교육대학원','1995.10.23','교육대학원'],['의료과학대학','2007.01.01','의료과학대학'],['법과학대학원','2010.12.01','법과학대학원'],['향설나눔대학','2014.01.01','향설나눔대학'],['산학평생대학','2015.01.01','산학평생대학'],['기술경영행정대학원','2015.03.01','기술경영'],['SCH미디어랩스','2016.01.01','미디어랩스'],['인문사회과학대학','2016.01.01','인문사회'],['SW융합대학','2022.01.01','SW융합대학'],['의생명융합학부, 탄소중립학과','2024.04.29','의생명융합학부'],['국제대학','2026.03.01','국제대학'],['AI의료융합전문대학원','2026.10.01','AI의료융합']].map(function(d){
  var e=U.events({year:+d[1].slice(0,4)}).filter(function(e){return e.date===d[1]&&e.title.indexOf(d[2])>-1})[0];return e&&{name:d[0],year:e.year,when:e.date,text:e.title}
}).concat(S.orgs.filter(function(o){return o.kind==='단과대학'}).map(function(o){
  var m=o.desc.match(/(\d{4})년 (.+?으로 확장·개편)/);return m&&{name:o.name,year:+m[1],when:m[1],text:m[2]}
})).filter(Boolean).sort(function(a,b){return a.year-b.year||(a.when<b.when?-1:1)});
var places=S.buildings.slice().sort(function(a,b){return a[0].localeCompare(b[0],'ko')}),BL=places.filter(function(b){return !b[2]});
var fd=$('#f-dept'),fp=$('#f-place');
fd.innerHTML=DEPT.map(function(d,i){return '<option value="'+i+'"'+(d.name==='공과대학'?' selected':'')+'>'+U.esc(d.name)+'</option>'}).join('');
fp.innerHTML=BL.map(function(d,i){return '<option value="'+i+'"'+(d[0]==='향설도서관'?' selected':'')+'>'+U.esc(d[0])+'</option>'}).join('');
function gap(g,ahead){return g>0?ahead:g<0?'입학하시기 '+-g+'년 전의 일입니다.':'입학하신 해의 일입니다.'}
var told=0;   /* 낭독은 요약 한 문장만. 처음 열 때는 말하지 않는다 */
function tell(e){
  var l=pick(yr,4),n=yr;
  for(var i=1;!l.length&&n===yr&&i<9;i++)n=U.by[yr-i]?yr-i:U.by[yr+i]?yr+i:yr;
  $('.find-l').innerHTML='<h3>'+yr+'년의 학교</h3><ol>'+(l.length?l.map(function(e){return '<li><time>'+(e.md||yr)+'</time><span>'+U.esc(e.title)+'</span></li>'}).join(''):'<li class="no">'+yr+'년 연혁은 없습니다. 가장 가까운 기록은 '+n+'년에 있습니다.</li>')+'</ol><p class="find-go"><a class="big" href="#'+yr+'" data-year="'+yr+'">'+yr+'년으로 걸어가기</a><a class="big" href="'+U.to.year(n)+'">'+n+'년 연혁 보기</a></p>';
  var d=DEPT[fd.value],b=BL[fp.value],g=d.year-yr,k=b[1]-yr;
  $('#a-dept').innerHTML='<time>'+d.when+'</time> '+U.esc(d.text)+'<br>'+gap(g,'입학하신 해보다 '+g+'년 뒤의 일입니다.');
  $('#a-place').innerHTML='<time>'+b[1]+'</time> '+(k>0?'입학하신 뒤 '+k+'년이 지나 사용승인을 받았습니다.':'사용승인을 받았습니다.<br>'+gap(k,''));
  var c=e&&e.target,o=c&&$(c===fd?'#a-dept':'#a-place');
  if(o)$('#find-n').textContent=o.innerText.replace(/\s+/g,' ');else if(told&&told!==yr)$('#find-n').textContent=n===yr?yr+'년 연혁 '+l.length+'건을 보여 줍니다.':yr+'년 연혁은 없습니다.';
  told=yr;
}
fd.addEventListener('change',tell);fp.addEventListener('change',tell);

/* ---------- 50개 이야기: SCH.homeStories의 순서 그대로, 가로로 넘긴다 ---------- */
(function(){
  var rail=$('.rail'),list=S.homeStories.map(U.story),n=list.length,want=null,wt;
  rail.innerHTML=list.map(function(s){
    var c=U.caption(s);
    return '<li><a class="st lit-card" href="'+U.to.story(s.no)+'">'+(s.photo?U.photo(s.photo,{color:true,ratio:'3/2',alt:'',sizes:'(max-width:600px) 80vw, 430px'}):'')+'<b class="num">'+s.when+'</b><strong>'+U.esc(s.title)+'</strong><span class="st-s">'+U.esc(s.line)+'</span>'+(c&&(c.show||c.credit)?'<small><span class="vh">사진 </span>'+U.esc(c.text)+(c.credit?'<br>'+U.esc(c.credit):'')+'</small>':'')+'</a></li>'}).join('')+
    '<li class="st-all"><a class="st-go" href="stories.html"><b class="num" aria-hidden="true">50</b><span class="go">50편 모두 보기</span></a><ul aria-label="시대로 골라 보기">'+S.eras.map(function(e,i){var x=U.era(i);return '<li><a href="stories.html?era='+i+'"><span>'+x.name+'</span><time>'+x.range+'</time><i>'+U.stories({era:i}).length+'편</i></a></li>'}).join('')+'</ul></li>';
  var li=[].slice.call(rail.children),b=$$('[data-st]');
  $('.rail-t').innerHTML=list.map(function(){return '<i></i>'}).join('');
  function left(i){return li[i].offsetLeft-li[0].offsetLeft}
  function now(){return Math.max(0,Math.min(n-1,Math.round(rail.scrollLeft/left(1))))}
  function show(){var i=want==null?now():want;$('.rail-n').innerHTML='<b>'+(i+1)+'</b> / '+n;$$('.rail-t i').forEach(function(x,k){x.className=k===i?'on':k<i?'past':''});b.forEach(function(x){x.setAttribute('aria-disabled',+x.dataset.st<0?i<1:i>n-2)});
    if(i!==lit){lit=i;$$('.ph',rail).forEach(function(x){x.classList.toggle('on',li[i].contains(x))});if(seen)U.warm(li[i])}return i}
  /* 지금 위치의 카드는 제 색으로 켠다. 색 사진은 이 구간에 가까이 왔을 때부터 불러온다 */
  var lit=-1,seen=!window.IntersectionObserver;
  if(!seen)new IntersectionObserver(function(l,o){if(l.some(function(x){return x.isIntersecting})){seen=true;o.disconnect();U.warm(li[lit])}},{rootMargin:'400px'}).observe(rail);
  /* 빠르게 여러 번 눌러도 누른 만큼 넘어간다 */
  function to(i){want=Math.max(0,Math.min(n-1,i));rail.scrollTo({left:left(want),behavior:U.calm?'instant':'smooth'});show();clearTimeout(wt);wt=setTimeout(function(){want=null;show()},700);$('#rail-s').textContent=n+'편 가운데 '+(want+1)+'번째, '+list[want].title}
  function step(d){to((want==null?now():want)+d)}
  b.forEach(function(x){x.addEventListener('click',function(){if(x.getAttribute('aria-disabled')!=='true')step(+x.dataset.st)})});
  rail.addEventListener('keydown',function(e){var k=e.key;if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();step(k==='ArrowRight'?1:-1)}else if(k==='Home'||k==='End'){e.preventDefault();to(k==='Home'?0:n-1)}});
  rail.addEventListener('scroll',show,{passive:true});addEventListener('resize',show);show();
})();

/* ---------- 최근 등록 자료: 누르면 자료 상세로 ---------- */
var strip=$('.strip');
strip.innerHTML=S.recent.map(function(id){var r=U.record(id),k=r.photo,p=S.pics[k];return '<li style="--r:'+(p.w/p.h).toFixed(3)+'">'+U.photo(k,{link:U.to.record(id),lit:true,sizes:'(max-width:1000px) 450px, 640px'})+'<p><b>'+U.esc(r.title)+'</b>'+U.esc(r.when)+'</p></li>'}).join('');
/* 더 갈 곳이 없는 쪽 단추는 흐리게 */
function ends(){var m=strip.scrollWidth-strip.clientWidth;$$('[data-rs]').forEach(function(b){b.setAttribute('aria-disabled',+b.dataset.rs<0?strip.scrollLeft<4:strip.scrollLeft>m-4)})}
$$('[data-rs]').forEach(function(b){b.addEventListener('click',function(){if(b.getAttribute('aria-disabled')!=='true')strip.scrollBy({left:+b.dataset.rs*innerWidth*.6,behavior:U.calm?'instant':'smooth'})})});
strip.addEventListener('scroll',ends,{passive:true});addEventListener('resize',ends);ends();

/* ---------- 축하 메시지: 밤하늘의 불빛 ---------- */
var sky=$('.msgs'),KEY='sch-b-msg',ORDER=[0,1,2,5,3,4,7,6,8,9,10,11,12];
function light(t,w,mine){var l=document.createElement('li');l.innerHTML='<button type="button" tabindex="-1"><span>'+U.esc(t)+'</span><small>'+U.esc(w||'이름 없이')+'</small></button>';if(mine)l.className='new';sky.appendChild(l);return l}
ORDER.concat(S.messages.map(function(m,i){return i}).slice(ORDER.length)).forEach(function(i){var m=S.messages[i];if(m)light(m[0],m[1])});
/* 이 브라우저에 남긴 메시지. 모양이 다른 값은 버린다 */
function saved(){var a;try{a=JSON.parse(localStorage.getItem(KEY))}catch(e){}return Array.isArray(a)?a.filter(function(m){return Array.isArray(m)&&typeof m[0]==='string'&&m[0].trim()}).map(function(m){return [m[0].slice(0,60),typeof m[1]==='string'?m[1].slice(0,12):'']}):[]}
saved().slice(-3).forEach(function(m){light(m[0],m[1],true)});
function lamps(){return $$('button',sky)}
/* 탭으로 한 번 들어와 화살표로 옮긴다. 켜진 불빛은 하나 */
function shine(b,focus){lamps().forEach(function(x){x.tabIndex=x===b?0:-1;x.classList.toggle('on',x===b)});sky.classList.add('one');if(focus)b.focus()}
lamps()[0].tabIndex=0;
sky.addEventListener('focusin',function(e){var b=e.target.closest('button');if(b)shine(b)});
sky.addEventListener('focusout',function(e){if(!sky.contains(e.relatedTarget)){sky.classList.remove('one');lamps().forEach(function(x){x.classList.remove('on')})}});
sky.addEventListener('click',function(e){var b=e.target.closest('button');if(b)shine(b,true)});
sky.addEventListener('keydown',function(e){var l=lamps(),i=l.indexOf(document.activeElement),k={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:l.length-1}[e.key];if(i<0||k===undefined)return;e.preventDefault();shine(l[(k+l.length)%l.length],true)});
/* 배경의 작은 별. 자리는 늘 같다 */
(function(){var s=50,a=[];function r(){s=(s*16807)%2147483647;return s/2147483647}for(var i=0;i<90;i++)a.push('<i style="left:'+(r()*100).toFixed(1)+'%;top:'+(r()*100).toFixed(1)+'%;opacity:'+(.15+r()*.5).toFixed(2)+'"></i>');$('.stars').innerHTML=a.join('')})();
/* 불빛은 이 구역에 들어왔을 때 세 번 밝아졌다가 켜진 채로 멈춘다 */
if(window.IntersectionObserver)new IntersectionObserver(function(l,o){if(l.some(function(x){return x.isIntersecting})){sky.classList.add('glow');o.disconnect()}},{threshold:.1}).observe(sky);
/* 빈칸 알림: 입력칸에 이어 두고, 적기 시작하면 거둔다 */
function need(i,o,m){function off(){o.textContent='';i.removeAttribute('aria-invalid')}i.addEventListener('input',function(){if(i.value.trim())off()});
  return {off:off,ok:function(){if(i.value.trim()){off();return true}o.textContent=m;i.setAttribute('aria-invalid','true');i.focus();return false}}}
var mf=$('.msg-f'),mn=$('#m-n'),mNeed=need($('#m-t'),$('#m-e'),'축하 메시지를 적어 주세요.'),gNeed=need($('#g-t'),$('#g-e'),'어떤 자료인지 적어 주세요.');
mf.addEventListener('submit',function(e){e.preventDefault();var t=$('#m-t').value.trim(),w=$('#m-w').value.trim();mn.textContent='';if(!mNeed.ok())return;
  var old=$$('.new',sky);if(old.length>2)old[0].remove();
  var l=light(t,w,true),a=saved();a.push([t,w]);try{localStorage.setItem(KEY,JSON.stringify(a.slice(-3)))}catch(x){}
  mf.reset();mn.textContent='메시지를 남겼습니다. 불빛이 하나 더 켜졌습니다.';l.scrollIntoView({block:'center',behavior:U.calm?'instant':'smooth'})});
$('[data-leave]').addEventListener('click',function(e){e.preventDefault();mf.scrollIntoView({block:'center',behavior:U.calm?'instant':'smooth'});$('#m-t').focus({preventScroll:true})});

/* ---------- 사료 기증 ---------- */
var gy=$('#g-y'),gp=$('#g-p');
gy.innerHTML='<option>잘 모르겠습니다</option>'+S.eras.map(function(e,i){return '<option>'+(i===0?e[2]+'년까지':i===4?e[1]+'년부터':e[1]+'년에서 '+e[2]+'년 사이')+'</option>'}).join('');
gp.innerHTML='<option>잘 모르겠습니다</option>'+places.map(function(b){return '<option>'+U.esc(b[0])+'</option>'}).join('');
$('.give-f').addEventListener('submit',function(e){e.preventDefault();var o=$('.give-o'),t=$('#g-t').value.trim();o.textContent='';if(!gNeed.ok())return;
  o.textContent='기증 신청을 받았습니다. '+[$('input[name=k]:checked').value,gy.selectedIndex?gy.value:'',gp.selectedIndex?gp.value:'','“'+t+'”'].filter(Boolean).join(', ')});

$('#give-d').addEventListener('close',function(){$('.give-f').reset();$('.give-o').textContent='';gNeed.off()});

/* ---------- 50년사 차례 ---------- */
var bk=0;function book(){var e=U.era(bk),st=U.stories({era:bk}),five=st.filter(function(s){return s.first}).concat(st.filter(function(s){return !s.first})).slice(0,5);$('.bk-p').innerHTML='<b class="num">'+e.from+'</b><div><h3>'+(bk+1)+'장 '+e.name+'</h3><p class="note">'+e.range+' · 이야기 '+st.length+'편 중 '+five.length+'편</p><ul>'+five.map(function(s){return '<li>'+U.esc(s.title)+'</li>'}).join('')+'</ul></div>';$('.bk-n').textContent=bk+1+' / 5';$$('[data-bk]').forEach(function(b){b.setAttribute('aria-disabled',bk+ +b.dataset.bk<0||bk+ +b.dataset.bk>4)})}
$$('[data-bk]').forEach(function(b){b.addEventListener('click',function(){if(b.getAttribute('aria-disabled')==='true')return;bk+= +b.dataset.bk;book()})});book();

if('scrollRestoration' in history&&/^#y?\d{4}$/.test(location.hash)&&location.hash!=='#y2028')history.scrollRestoration='manual';
layout();turn(1998,true);tell();byHash();where();addEventListener('hashchange',byHash);
/* 글꼴과 걷기 구간 높이가 정해진 뒤에 자리로 다시 간다 */
document.fonts&&document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',refit);
document.fonts&&document.fonts.ready.then(function(){turn(yr,true);refit();draw();where();if(location.hash&&!/^#y?(19|20)\d\d$/.test(location.hash)||location.hash==='#y2028'){var t=document.getElementById(location.hash.slice(1));t&&t.scrollIntoView()}});
})();
