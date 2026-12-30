/* 「캠퍼스의 시간」: 건물이 들어선 순서대로 자라는 3D 캠퍼스. 기준은 _제작/캠퍼스_기준서.md
   - 바탕은 둘이다. 모형(밤 남색 도면 같은 땅, 남색 건물, 파란 모서리, 따뜻한 창)과 항공사진(2025년 정사영상을 지형과 지붕에)
   - 연도 자가 2025에 닿으면 모형 위로 사진이 번진다. 그보다 앞선 해에는 사진을 쓰지 않는다
   - 자료는 campus-data.js(window.SCH_CAMPUS), 사진은 campus-ortho.js. 둘 다 _제작/tools/build_campus.py가 만든다
   - 바뀔 때만 다시 그린다. 가만히 있으면 0프레임 */
(function(){
'use strict';
var $=U.$,$$=U.$$,esc=U.esc,S=window.SCH,D=window.SCH_CAMPUS,T=window.THREE,root=document.documentElement;
var MIN=1978,MAX=2026,PHOTO=D.meta.photo.year;
var stage=$('#cm-stage'),cv=$('#cm-cv'),card=$('#cm-card'),CALM=U.calm;
var PHONE=innerWidth<=760||(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<=820);
var TIME={t0:performance.now()};

/* ══════════ 자료 ══════════ */
var B=D.buildings.map(function(d,i){
  var s=S.buildings.filter(function(x){return U.norm(x[0])===U.norm(d.name)})[0];
  return {d:d,i:i,year:d.year||0,site:s?s[0]:'',rise:0,goal:0,flash:0,sel:0,hov:0};
});
var ORDER=B.slice().sort(function(a,b){return (a.year||9999)-(b.year||9999)||a.i-b.i});
var BY={};B.forEach(function(b){if(b.year)(BY[b.year]=BY[b.year]||[]).push(b)});
/* 사용승인 연도가 없는 건물은 2026년에만 보인다 */
function up(b,y){return b.year?b.year<=y:y>=MAX}
function countAt(y){return B.filter(function(b){return up(b,y)}).length}
/* 주소의 이름으로 건물 찾기. 이름은 SCH.buildings의 이름이고, 다른 표기는 U.onCampus가 맞춘다 */
function find(name){
  if(!name)return null;var k=U.norm(name),s=U.onCampus?U.onCampus(name):'';
  return B.filter(function(b){return (s&&b.site===s)||U.norm(b.d.name)===k||U.norm(b.d.code)===k})[0]||P.filter(function(q){return q.story&&U.norm(q.name)===k})[0]||null;
}
/* 자료(records)의 장소 값 가운데 이 건물을 가리키는 것. 표기가 달라 건물 이름을 그대로 쓰지 않는다 */
function placesOf(b){
  var seen={},l=[];if(!b.site||!U.onCampus)return l;
  S.records.forEach(function(r){(r.places||[]).forEach(function(p){if(!seen[p]){seen[p]=1;if(U.onCampus(p)===b.site)l.push(p)}})});
  return l.map(function(p){return {name:p,n:U.records({place:p}).length}}).filter(function(x){return x.n}).sort(function(a,b){return b.n-a.n});
}
function termsOf(b){return [b.d.name].concat(b.d.terms||[],b.site&&b.site!==b.d.name?[b.site]:[])}
function has(t,l){return l.some(function(k){return t.indexOf(k)>-1})}
function eventsOf(b){var l=termsOf(b);return U.events().filter(function(e){return has(e.title,l)||has(e.text,l)}).slice(0,5)}
function storiesOf(b,pl){
  var l=termsOf(b),o=U.stories().filter(function(s){return has(s.title,l)});
  pl.forEach(function(p){U.records({place:p.name}).forEach(function(r){U.related(r.id).stories.forEach(function(s){if(o.indexOf(s)<0)o.push(s)})})});
  return o.slice(0,4);
}
function dateText(v){return !v?'':v.length===4?v+'년':v.replace(/-/g,'.')}
/* 건물 이야기: campus-story.js(window.SCH_CAMPUS_STORY). 열쇠는 건물 code, 시설은 이름표의 이름. 파일이 없으면 카드는 대장 값만 보인다 */
var STORY=window.SCH_CAMPUS_STORY||{},SK={};
Object.keys(STORY).forEach(function(k){SK[U.norm(k)]=STORY[k]});
function storyFor(keys){for(var i=0,s;i<keys.length;i++){s=keys[i]&&(STORY[keys[i]]||SK[U.norm(keys[i])]);if(s&&typeof s==='object')return s}return null}
function told(s){return !!(s&&(s.one||(s.steps&&s.steps.length)||s.name))}
B.forEach(function(b){b.story=storyFor([b.d.code,b.d.name,b.site])});
/* 시설(정문, 후문, 대운동장, 순천향호). 이야기가 있는 것만 누를 수 있다 */
var P=D.pois.map(function(p,i){
  var s=storyFor([p.name,p.name.replace(/\s*\(.*\)\s*/,''),(p.name.match(/\((.*)\)/)||[])[1]]);
  return {poi:1,i:i,p:p,name:p.name,story:told(s)?s:null,year:0,d:{name:p.name,code:'poi'+i,label:p.p}};
});
var KIND={gate:'출입문',field:'운동장',water:'호수'};
function floorsText(d){return '지상 '+d.floors+'층'+(d.under?', 지하 '+d.under+'층':'')}

/* ══════════ 상태와 화면 글 ══════════ */
var st={year:MAX,want:true,sel:null,poi:null,playing:false,entry:0},V=null;   /* entry: 입학한 해(없으면 0). V: 3D. 못 열면 null */
function photoOn(){return st.want&&st.year>=PHOTO}
var num=$('#cm-num'),fact=$('#cm-fact'),fresh=$('#cm-new'),say=$('#cm-say'),playB=$('#cm-play');
var ruler=$('.ruler',stage);
var mark=U.ruler(ruler,{min:MIN,max:MAX,eras:S.eras.filter(function(e){return e[1]<=MAX}),deca:function(y){return y%10===8},mid:function(){return false},
  go:function(y){stop();setYear(y)},next:function(c,d){return Math.max(MIN,Math.min(MAX,c+d))}});
/* 연도 자에 더하는 표시: 건물이 들어선 해의 점(동 수만큼), 사진이 있는 해 */
(function(){
  var n=$('.r-in',ruler),h='',w=MAX-MIN;
  Object.keys(BY).forEach(function(y){h+='<i class="cm-dot'+(BY[y].length>2?' n3':BY[y].length>1?' n2':'')+'" data-y="'+y+'" style="left:'+(y-MIN)/w*100+'%"></i>'});
  h+='<i class="cm-ph" style="left:'+(PHOTO-MIN)/w*100+'%;right:0"></i><i class="cm-pht" style="left:'+(PHOTO-MIN-.35)/w*100+'%">항공사진</i><i class="cm-tip" id="cm-hint" aria-hidden="true" hidden>끌어서 연도를 바꿉니다</i>';
  n.insertAdjacentHTML('beforeend',h);
})();
var dots=$$('.cm-dot',ruler),pht=$('.cm-pht',ruler);
function names(l){return l.map(function(b){return esc(b.d.name)}).join(', ')}
function paint(){
  var y=st.year,e=U.eraOf(y),E=U.era(e),n=countAt(y),nw=BY[y]||[];
  num.textContent=y;
  /* 입학한 해로 보는 동안에는 그해와 지금에서 두 수를 견준다. 그 사이 해에서는 여느 때와 같다 */
  var cmp=!!st.entry&&(y===st.entry||y>=MAX);
  fact.innerHTML=cmp?entryHtml():y>=MAX?'지금 캠퍼스의 건물 <b>'+B.length+'동</b>':'지금의 건물 '+B.length+'동 가운데 <b>'+n+'동</b>이 들어섰습니다';
  fresh.innerHTML=nw.length?'<span>'+y+'년에 들어선 건물</span>'+names(nw):'';
  if(nar.on)infoH();
  mark(y,e,y+'년, '+E.name+', 건물 '+n+'동'+(nw.length?', 새로 들어선 건물 '+nw.map(function(b){return b.d.name}).join(', '):''));
  dots.forEach(function(d){d.classList.toggle('past',+d.dataset.y<=y)});
  /* 고른 연도 표시가 「항공사진」 글자에 닿으면 글자를 숨긴다 */
  var tw=$('.r-t',ruler).clientWidth||1,hx=(y-MIN)/(MAX-MIN)*tw,px=(PHOTO-MIN-.35)/(MAX-MIN)*tw;pht.classList.toggle('off',hx+26>px-(pht.offsetWidth||50)&&hx-26<px);
  var on=photoOn(),can=y>=PHOTO&&!!V;
  $$('.cm-view button').forEach(function(b){var p=b.dataset.view==='photo';b.setAttribute('aria-pressed',String(p===on));if(p){b.setAttribute('aria-disabled',String(!can))}});
  if(V)tell(y<PHOTO?'항공사진은 '+PHOTO+'년에 찍은 한 장입니다. '+PHOTO+'년부터 볼 수 있습니다.':'');
  if(V)V.rezone();
  $$('.cm-path [data-sy]',card).forEach(function(n){var c=+n.dataset.sy===y;n.classList.toggle('on',c);if(c)n.setAttribute('aria-current','true');else n.removeAttribute('aria-current')});
  entryPaint();url();
}
/* 사실 안내. 넓은 화면에서는 계속 보이고, 휴대폰에서는 바뀔 때와 꺼진 단추를 눌렀을 때 잠깐 보인다(지도를 가리지 않게) */
var sayT=0,briefT=0;
function tell(t,again){
  if(say.textContent===t&&!again)return;say.textContent=t;say.classList.add('show');clearTimeout(sayT);sayT=setTimeout(function(){say.classList.remove('show');if(V)V.rezone()},5200);if(V)V.rezone();
}
/* 잠깐 보이고 사라지는 안내 */
function brief(t){tell(t,true);clearTimeout(briefT);briefT=setTimeout(function(){if(say.textContent===t){say.textContent='';paint()}},4600)}
function url(){
  try{var q=new URLSearchParams(location.search);st.sel?q.set('b',st.sel.site||st.sel.d.name):st.poi?q.set('b',st.poi.name):q.delete('b');q.delete('view');if(!st.want)q.set('view','model');st.entry?q.set('in',st.entry):q.delete('in');
    var s=q.toString();history.replaceState(history.state,'',location.pathname+(s?'?'+s:'')+'#'+st.year)}catch(e){}
}
function setYear(y,o){
  y=Math.max(MIN,Math.min(MAX,Math.round(y)));o=o||{};
  var was=st.year;st.year=y;narYear(y,o);
  B.forEach(function(b){var g=up(b,y)?1:0;if(g&&!b.goal&&y>was&&b.year===y)b.flash=1;if(!g)b.flash=0;b.goal=g;if(CALM||o.snap||!V){b.rise=g;b.flash=0}});
  paint();if(V){V.sync(o);V.year();if(telling())V.glow(nowTold())}
}
function setView(photo){st.want=!!photo;paint();if(V)V.sync({})}

/* ══════════ 건물 이야기(내레이션) ══════════
   재생하는 동안 새 건물이 들어선 해에 이르면 그 건물의 이야기가 오른쪽 판에 위에서 아래로 이어서 뜬다(좁은 화면은 한 줄씩 바꿔 보인다). 자료는 campus-narration.js(window.SCH_CAMPUS_NARR), 열쇠는 건물 code
   - 그해 이야기가 끝나야 재생 시계가 다음 해로 간다(telling). 이야기의 시간은 타이머로 재고, 그동안 지도는 바뀔 때만 다시 그린다
   - 다음 이야기까지 사이의 빈 해는 1초가 안 되므로 판을 닫지 않고 앞 이야기를 남겨 둔다. 마지막 이야기의 다음 해에 닫는다
   - 멈춤: 지금 건물의 글을 모두 보인 채 남는다(hold). 다시 재생하면 다음 건물이나 다음 해부터 잇는다
   - 닫기: 그 재생이 끝날 때까지 이야기를 켜지 않는다(mute). 움직임 줄이기에서는 연도를 옮길 때 글 전체를 보인다 */
var NARR=window.SCH_CAMPUS_NARR||{},narr=$('#cm-narr'),narrB=$('.nb',narr),narrS=$('#cm-narr-s'),NK=Object.keys(NARR);
/* 한 해에 여러 동이면 들려주는 순서는 자료에 적힌 순서다. 「n년에 들어선 건물」 줄도 같은 순서로 적는다 */
Object.keys(BY).forEach(function(y){BY[y].sort(function(a,b){return NK.indexOf(a.d.code)-NK.indexOf(b.d.code)||a.i-b.i})});
var TOLD=Object.keys(BY).map(Number).filter(function(y){return tales(y).length}).sort(function(a,b){return a-b});   /* 이야기가 있는 해 */
var nar={on:false,y:0,list:[],i:0,k:0,all:false,done:false,hold:false,mute:false,t:0,late:false,rate:1,full:false};   /* k: 지금 줄(0은 제목). rate: 시험용 빠르기. full: 이 건물의 글 전체를 이미 읽어 주었다 */
function tales(y){return (BY[y]||[]).filter(function(b){return Object.prototype.hasOwnProperty.call(NARR,b.d.code)})}
/* 시간(초). 넓은 화면은 글 자리를 먼저 잡아 두고 줄이 위에서 아래로 이어서 뜬다: 제목 뒤 0.9초(그해 첫 건물은 솟는 동안을 더해 1.5초)에 첫 줄,
   다음 줄은 글자 수에 맞춰 0.55~1초 간격, 마지막 줄 뒤에는 남은 읽을 시간(글자당 0.065초에서 줄이 뜨는 데 쓴 시간을 뺀 값, 2.5~5초)만큼 머문다.
   좁은 화면은 한 줄씩 바꿔 보이므로 줄마다 읽을 시간(2~3.2초)을 주고 마지막 줄 뒤에 1.5초 쉰다. 넓은 화면의 빠르기는 FLOW의 숫자만 고치면 된다 */
var FLOW={head:.9,first:1.5,base:.45,per:.014,min:.55,max:1,read:.065,tailMin:2.5,tailMax:5},NARROW=matchMedia('(max-width:760px)');   /* campus.css의 좁은 화면 구간과 같은 값 */
function oneLine(){return NARROW.matches}
function lineSec(t){return oneLine()?Math.max(2,Math.min(3.2,1.3+t.length*.05)):Math.max(FLOW.min,Math.min(FLOW.max,FLOW.base+t.length*FLOW.per))}
function tailSec(l){
  if(oneLine())return lineSec(l[l.length-1])+1.5;
  var n=0,run=0;l.forEach(function(t,i){n+=t.length;if(i<l.length-1)run+=lineSec(t)});
  return Math.max(FLOW.tailMin,Math.min(FLOW.tailMax,n*FLOW.read-run));
}
function nowTold(){return nar.on&&nar.y===st.year?nar.list[nar.i]:null}
function telling(){return nar.on&&!nar.hold&&!nar.done&&nar.y===st.year}
function narLater(s){clearTimeout(nar.t);nar.t=setTimeout(narStep,s*1000/nar.rate)}
function narStep(){
  if(document.hidden){nar.late=true;return}      /* 다른 탭을 보는 동안에는 기다린다 */
  var l=NARR[nar.list[nar.i].d.code].l;
  if(nar.k<l.length){nar.k++;narMark();if(!nar.full)narrS.textContent=l[nar.k-1];narLater(nar.k===l.length?tailSec(l):lineSec(l[nar.k-1]))}
  else if(nar.i+1<nar.list.length)narShow(nar.i+1);
  else narDone();
}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&nar.late){nar.late=false;if(telling())narStep()}});
function narDone(){clearTimeout(nar.t);nar.done=true;if(V)V.go()}
/* 줄마다 지난 줄, 지금 줄, 아직 안 뜬 줄을 가른다 */
function narMark(){
  $$('.nl p',narr).forEach(function(p,i){p.className=(i?'':'t ')+(nar.all?'':i===nar.k?'now':i<nar.k?'past':'wait')});
  /* 「이전 건물」은 움직임 줄이기에서만. 거기서는 그해 안에서 넘긴다 */
  var n=nar.list.length,end=nar.i===n-1,pv=$('[data-n="-1"]',narr),nx=$('[data-n="1"]',narr);
  pv.hidden=!CALM||n<2;nx.hidden=CALM&&n<2;pv.setAttribute('aria-disabled',String(!nar.i));nx.setAttribute('aria-disabled',String(end&&(CALM||nar.hold&&!nextTold())));
  narr.classList.toggle('all',nar.all);stage.classList.toggle('cm-narr-all',nar.all);
  if(!nar.all)narFollow();narCut();if(V)V.rezone();
}
/* 글 자리는 처음부터 다 잡혀 있다. 지금 줄이 판 아래로 넘칠 때만 그만큼 부드럽게 내린다 */
function narFollow(){
  var p=$$('.nl p',narr)[nar.k];if(!nar.k||!p){narrB.scrollTop=0;return}
  var d=p.getBoundingClientRect().bottom-narrB.getBoundingClientRect().bottom+20;
  if(d>0)narrB.scrollTo({top:narrB.scrollTop+d,behavior:'smooth'});
}
function narCut(){var o=narrB.scrollHeight>narrB.clientHeight+4;if(o)narrB.tabIndex=0;else if(document.activeElement!==narrB)narrB.removeAttribute('tabindex');narr.classList.toggle('cut',o&&narrB.scrollTop+narrB.clientHeight<narrB.scrollHeight-6)}
narrB.addEventListener('scroll',narCut);narrB.addEventListener('blur',function(){setTimeout(narCut)});   /* 초점이 있는 동안에는 짧은 글이어도 초점을 잃지 않게 둔다 */
addEventListener('resize',function(){if(nar.on)narCut()});
function nextTold(){return TOLD.filter(function(y){return y>nar.y})[0]||0}
function narShow(i){
  var b=nar.list[i],n=nar.list.length,N=NARR[b.d.code];
  nar.i=i;nar.k=0;nar.done=nar.all;
  $('.nc',narr).innerHTML=nar.y+'년'+(n>1?' <span class="vh">'+n+'동 가운데 '+(i+1)+'번째</span><i class="yn" aria-hidden="true">'+(i+1)+' / '+n+'</i>':'');
  $('h2',narr).textContent=b.d.name;
  $('.nl',narr).innerHTML=[N.t].concat(N.l).map(function(t){return '<p>'+esc(t)+'</p>'}).join('');
  narr.hidden=false;narrB.scrollTop=0;narMark();
  var one=oneLine();nar.full=nar.all||!one;
  narrS.textContent=b.d.name+'. '+N.t+'.'+(nar.full?' '+N.l.join(' '):'');   /* 넓은 화면은 줄이 빨리 이어지므로 글 전체를 한 번에 읽어 준다 */
  if(!nar.all){if(V)V.glow(b);narLater(one?(i?1:1.6):(i?FLOW.head:FLOW.first))}
}
/* 연도가 바뀔 때마다 setYear가 부른다. 재생 중이거나 움직임 줄이기이거나 멈춘 판에서 다음 해로 넘길 때(o.tell)만 판을 연다 */
function narYear(y,o){
  var l=tales(y),run=st.playing&&!nar.mute;
  /* 움직임 줄이기: 같은 해를 다시 부르면(연도 자를 한 해 안에서 끌 때) 보던 건물을 그대로 둔다 */
  if(CALM&&!o.tell&&nar.on&&nar.y===y&&!st.sel&&!st.poi)return;
  if(l.length&&!st.sel&&!st.poi&&(run||CALM||o.tell)){
    clearTimeout(nar.t);nar.on=true;nar.y=y;nar.list=l;nar.all=!run;nar.hold=!!o.tell;stage.classList.add('cm-has-narr');narShow(0);
  }else if(!(run&&nar.on&&nextTold()))narOff();
}
function narOff(){
  if(!nar.on)return;var f=narr.contains(document.activeElement);
  clearTimeout(nar.t);nar.on=nar.hold=nar.all=nar.late=false;narr.hidden=true;narrS.textContent='';stage.classList.remove('cm-has-narr','cm-narr-all');entryPaint();
  if(f)(playB.offsetParent?playB:V?cv:$('#cm-list-b')).focus({preventScroll:true});
  if(V)V.rezone();
}
function narHold(){
  var l=NARR[nar.list[nar.i].d.code].l,rest=l.slice(nar.k).join(' ');
  clearTimeout(nar.t);nar.late=false;nar.hold=nar.all=true;narMark();if(rest&&!nar.full)narrS.textContent=rest;
}
narr.addEventListener('click',function(e){
  var t=e.target.closest('[data-n],[data-nx]'),d,y;if(!t||t.getAttribute('aria-disabled')==='true')return;
  if(t.hasAttribute('data-nx')){nar.mute=st.playing;narOff();if(st.playing&&V)V.go();return}
  d=+t.dataset.n;
  if(nar.list[nar.i+d]){clearTimeout(nar.t);narShow(nar.i+d)}
  else if(nar.hold){y=nextTold();if(y)setYear(y,{tell:true})}
  else if(d>0&&telling())narDone();
});
narr.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();$('[data-nx]',narr).click()}});
/* 좁은 화면에서는 판이 큰 연도 바로 위의 자막이 된다. 글 덩어리의 높이를 알려 준다 */
function infoH(){stage.style.setProperty('--ih',$('.cm-info').offsetHeight+'px')}
if(window.ResizeObserver)new ResizeObserver(function(){infoH();if(V&&nar.on)V.rezone()}).observe($('.cm-info'));

/* ══════════ 건물 카드 ══════════ */
var lastFocus=null,cs={of:null,more:false,ph:0};   /* cs: 카드에서 펼쳐 둔 것과 보던 사진. 다른 건물을 고르면 처음으로 */
/* 건물 사진: campus-photos.js(window.SCH_CAMPUS_PHOTOS). 열쇠는 건물 code. 없으면 사진 칸을 만들지 않는다. 출처는 자료에만 있고 화면에 내지 않는다 */
var PHOTOS=window.SCH_CAMPUS_PHOTOS||{};
function photosOf(b){return b&&!b.poi&&Object.prototype.hasOwnProperty.call(PHOTOS,b.d.code)?PHOTOS[b.d.code]:[]}
var AR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="';
function photoHtml(b){
  var l=photosOf(b),n=l.length;if(!n)return '';
  return '<figure class="cm-pic"'+(n>1?' role="group" aria-label="'+esc(b.d.name)+' 사진 '+n+'장"':'')+'><div class="cm-fr"></div><figcaption><span class="cm-cap" role="status"></span>'+
    (n>1?'<span class="cm-pn"><button type="button" data-ph="-1" aria-label="이전 사진">'+AR+'M15 4 7 12l8 8"/></svg></button><i class="yn"></i><button type="button" data-ph="1" aria-label="다음 사진">'+AR+'m9 4 8 8-8 8"/></svg></button></span>':'')+'</figcaption></figure>';
}
function photoShow(){
  var l=photosOf(st.sel),p=l[cs.ph],f=$('.cm-pic',card);if(!f||!p)return;
  $('.cm-fr',f).innerHTML='<img src="'+p.src+'" width="'+p.w+'" height="'+p.h+'" alt="'+esc(p.alt)+'" decoding="async"'+(p.small?' class="small"':'')+' style="max-width:'+p.w+'px'+(p.pos?';object-position:'+p.pos:'')+'">';
  $('.cm-cap',f).textContent=p.cap;
  if(l.length>1){$('.cm-pn i',f).innerHTML='<span class="vh">'+l.length+'장 가운데 '+(cs.ph+1)+'번째</span><span aria-hidden="true">'+(cs.ph+1)+' / '+l.length+'</span>';
    $$('[data-ph]',f).forEach(function(b){b.setAttribute('aria-disabled',String(!l[cs.ph+ +b.dataset.ph]))})}
}
function photoStep(d){if(!photosOf(st.sel)[cs.ph+d])return;cs.ph+=d;photoShow()}
/* 걸어온 길과 이름. 날짜 칸은 lab이 있으면 그 글자, 없으면 y와 m(d)으로 만든다. 바로 윗줄과 날짜가 같으면 다시 쓰지 않고 이어지는 줄로 둔다.
   날짜는 누르면 그해로 간다(연도 자의 범위 안일 때만). 5줄을 넘으면 처음 4줄과 「더 보기」 */
function p2(n){return (n<10?'0':'')+n}
function whenOf(x){var y=+x.y||0,m=+x.m||0,d=+x.d||0;return x.lab?String(x.lab):y?y+(m?'.'+p2(m)+(d?'.'+p2(d):''):''):''}
function pathHtml(s){
  var l=(s.steps||[]).filter(function(x){return x&&x.t}),fold=l.length>5,h='',prev=null;
  if(l.length){
    h+='<h3 id="cm-path-h">걸어온 길'+(l.some(function(x){return +x.y>=MIN&&+x.y<=MAX})?'<small>날짜를 누르면 그해의 캠퍼스로 갑니다</small>':'')+'</h3><ol class="cm-path" aria-labelledby="cm-path-h">';
    l.forEach(function(x,i){
      var y=+x.y||0,m=+x.m||0,d=+x.d||0,w=whenOf(x),same=w&&w===prev,can=y>=MIN&&y<=MAX,cls='y'+(w.length>7?' long':'');prev=w;
      h+='<li'+(same?' class="same"':'')+(fold&&i>=4?' data-rest'+(cs.more?'':' hidden'):'')+'>'+
        (same||!w?'<span class="y"></span>':can?'<button type="button" class="'+cls+(y===st.year?' on" aria-current="true':'')+'" data-sy="'+y+'" data-s="'+i+'" aria-label="'+esc(x.lab?String(x.lab):y+'년'+(m?' '+m+'월':'')+(d?' '+d+'일':''))+'. '+y+'년의 캠퍼스 보기"><b>'+esc(w)+'</b></button>':'<span class="'+cls+'"><b>'+esc(w)+'</b></span>')+
        '<p>'+esc(x.t)+'</p></li>'});
    h+='</ol>';
    if(fold)h+='<p class="cm-more"><button type="button" data-more="'+(l.length-4)+'" aria-expanded="'+cs.more+'">'+(cs.more?'접기':'더 보기 <i>'+(l.length-4)+'줄</i>')+'</button></p>';
  }
  if(s.name)h+='<h3>이름</h3><p class="cm-nm">'+esc(s.name)+'</p>';
  return h;
}
/* 아래에 내용이 더 있으면 카드 아래쪽을 흐리게 해서 알린다 */
function cut(){var cb=$('.cm-cb',card);card.classList.toggle('cut',!!cb&&cb.scrollTop+cb.clientHeight<cb.scrollHeight-6)}
card.addEventListener('scroll',cut,true);addEventListener('resize',cut);
function select(b,o){
  o=o||{};
  if((st.sel||st.poi)===b&&!o.force){if(b&&V)V.fly(b);return}
  var isP=!!(b&&b.poi);
  st.sel=isP?null:b;st.poi=isP?b:null;B.forEach(function(x){x.sel=x===b?1:0});stage.classList.toggle('cm-has-card',!!b);
  if(cs.of!==b)cs={of:b,more:false,ph:0};
  stage.classList.toggle('cm-has-ph',photosOf(isP?null:b).length>0);
  if(b){askOff();narOff()}
  if(!b){card.hidden=true;card.innerHTML='';paint();if(V)V.sync({});
    /* 초점은 카드를 연 곳으로 돌려준다. 지도에서 눌러 열었거나 주소로 열렸으면 지도로 */
    if(o.focus){var t=lastFocus&&document.contains(lastFocus)&&lastFocus.offsetParent?lastFocus:V?cv:$('#cm-list-b');t.focus({preventScroll:true})}lastFocus=null;return}
  if(!isP&&!up(b,st.year)&&!o.keep){stop();setYear(b.year||MAX)}
  /* 제목과 닫기는 고정하고 그 아래만 스크롤한다. 이야기가 긴 건물도 카드가 화면을 넘지 않는다 */
  var d=b.d,s=b.story,pl=isP?[]:placesOf(b),ev=isP?[]:eventsOf(b),sr=isP?[]:storiesOf(b,pl),h='';
  h+='<div class="cm-ch"><button type="button" class="cm-x" data-x>닫기</button><h2 id="cm-card-h">'+esc(d.name)+'</h2></div>';
  h+='<div class="cm-cb" tabindex="0" role="group" aria-label="'+esc(d.name)+' 정보">'+photoHtml(b);
  if(!isP){h+='<dl class="info">';
  if(d.date)h+='<dt>사용승인</dt><dd>'+dateText(d.date)+'</dd>';
  h+='<dt>층수</dt><dd>'+floorsText(d)+'</dd>';
  /* 「대학 기록」은 이야기가 없는 건물에만. 이야기가 있으면 같은 일이 걸어온 길에 있다 */
  if(d.open&&!told(s))h+='<dt>대학 기록</dt><dd>'+dateText(d.open[0])+' '+esc(d.open[1])+'</dd>';
  h+='</dl>'}
  if(s&&s.one)h+='<p class="cm-one">'+esc(s.one)+'</p>';
  if(b.year&&b.year!==st.year)h+='<p class="cm-y"><button type="button" data-y="'+b.year+'">'+b.year+'년의 캠퍼스 보기</button></p>';
  if(s)h+=pathHtml(s);
  pl.forEach(function(p){h+='<p><a class="go" href="'+U.to.place(p.name)+'">'+(p.name===d.name?'이 장소의 기록':'「'+esc(p.name)+'」의 기록')+' '+p.n+'건</a></p>'});
  if(ev.length)h+='<h3>관련 연혁</h3><ul>'+ev.map(function(e){return '<li><a href="'+U.to.year(e.year)+'"><time>'+e.date+'</time><span>'+esc(e.title)+'</span></a></li>'}).join('')+'</ul>';
  if(sr.length)h+='<h3>관련 이야기</h3><ul>'+sr.map(function(s){return '<li><a href="'+U.to.story(s.no)+'"><span>'+esc(s.title)+'</span></a></li>'}).join('')+'</ul>';
  card.innerHTML=h+'</div>';card.hidden=false;card.setAttribute('aria-labelledby','cm-card-h');photoShow();cut();
  paint();if(V){V.sync({});if(!o.stay)V.fly(b)}
  if(o.focus){lastFocus=o.from||(card.contains(document.activeElement)?lastFocus:document.activeElement);card.focus({preventScroll:true})}
  else if(!lastFocus)lastFocus=V?cv:null;
}
card.addEventListener('click',function(e){
  var t=e.target.closest('[data-x],[data-y],[data-sy],[data-more],[data-ph]');if(!t)return;
  if(t.hasAttribute('data-x'))select(null,{focus:true});
  else if(t.hasAttribute('data-ph'))photoStep(+t.dataset.ph);
  else if(t.hasAttribute('data-more')){
    cs.more=!cs.more;$$('[data-rest]',card).forEach(function(n){n.hidden=!cs.more});
    t.setAttribute('aria-expanded',String(cs.more));t.innerHTML=cs.more?'접기':'더 보기 <i>'+esc(t.dataset.more)+'줄</i>';cut();if(V)V.rezone();
  }else{
    /* 카드를 다시 그려도 읽던 자리와 초점은 그대로 둔다. 걸어온 길의 연도는 건물이 아직 없던 해여도 그해로 가고 시점은 옮기지 않는다 */
    var b=st.sel||st.poi,f=lastFocus,si=t.dataset.s,cb=$('.cm-cb',card),top=cb?cb.scrollTop:0,n;
    stop();setYear(+(si!=null?t.dataset.sy:t.dataset.y));select(b,{force:true,keep:si!=null,stay:si!=null});lastFocus=f;
    cb=$('.cm-cb',card);if(cb)cb.scrollTop=top;cut();n=si!=null&&$('[data-s="'+si+'"]',card);(n||card).focus({preventScroll:true});
  }
});
card.addEventListener('keydown',function(e){
  if(e.key==='Escape'){e.stopPropagation();select(null,{focus:true});return}
  /* 카드를 막 열었을 때(초점이 카드에 있을 때)도 화살표 키로 내용을 내려 읽는다 */
  var cb=$('.cm-cb',card),k=e.key;if(e.target!==card||!cb||e.altKey||e.ctrlKey||e.metaKey)return;
  var dy=k==='ArrowDown'?56:k==='ArrowUp'?-56:k==='PageDown'||k===' '?cb.clientHeight*.85:k==='PageUp'?-cb.clientHeight*.85:k==='Home'?-1e6:k==='End'?1e6:0;
  if(dy){cb.scrollTop+=dy;e.preventDefault()}
});

/* ══════════ 건물 목록: 화면 낭독기와 키보드로 모든 건물에 닿는 길 ══════════ */
$('#cm-ol').innerHTML=ORDER.map(function(b){var d=b.d;
  var has=told(b.story);
  return '<li><button type="button" data-code="'+d.code+'"'+(has?' class="has"':'')+'>'+(b.year?'<time>'+b.year+'</time>':'<span class="cm-q"></span>')+'<b>'+esc(d.name)+'</b>'+(has?'<span class="vh">이야기 있음</span>':'')+'<span>'+floorsText(d)+'</span></button></li>'}).join('');
/* 이야기가 있는 건물에는 점을 찍고, 이야기가 있는 시설은 목록 아래에 따로 둔다(지도의 이름표를 누르지 못하는 사람도 닿게) */
(function(){
  var ol=$('#cm-ol'),note=$('#cm-list .note'),l=P.filter(function(q){return q.story});
  if(note&&B.some(function(b){return told(b.story)}))note.insertAdjacentHTML('beforeend',' 이름 옆에 점이 있는 곳은 이야기가 있습니다.');
  if(l.length)ol.insertAdjacentHTML('afterend','<h3 class="cm-lh" id="cm-ol2-h">시설</h3><ol class="cm-list" id="cm-ol2" aria-labelledby="cm-ol2-h">'+l.map(function(q){
    return '<li><button type="button" data-poi="'+q.i+'" class="has"><span class="cm-q">'+esc(KIND[q.p.kind]||'시설')+'</span><b>'+esc(q.name)+'</b><span class="vh">이야기 있음</span></button></li>'}).join('')+'</ol>');
  var o2=$('#cm-ol2');if(o2)o2.addEventListener('click',function(e){
    var t=e.target.closest('[data-poi]');if(!t)return;$('#cm-list').close();stop();select(P[+t.dataset.poi],{focus:true,from:$('#cm-list-b'),force:true});
  });
})();
$('#cm-ol').addEventListener('click',function(e){
  var t=e.target.closest('[data-code]');if(!t)return;
  var b=B.filter(function(x){return x.d.code===t.dataset.code})[0];$('#cm-list').close();stop();select(b,{focus:true,from:$('#cm-list-b'),force:true});
});

/* ══════════ 조작부 ══════════ */
$('.cm-view').addEventListener('click',function(e){
  var t=e.target.closest('[data-view]');if(!t)return;if(t.getAttribute('aria-disabled')==='true'){tell(say.textContent,true);return}
  stop();setView(t.dataset.view==='photo');
});
$('#cm-home').addEventListener('click',function(){if(V)V.home()});
$('#cm-in').addEventListener('click',function(){if(V)V.zoom(.72)});
$('#cm-out').addEventListener('click',function(){if(V)V.zoom(1.38)});
playB.addEventListener('click',function(){st.playing?stop():play()});
if(CALM)playB.hidden=true;   /* 움직임 줄이기: 자동 재생 없음. 연도 자와 앞뒤 단추로 한 해씩 본다 */
function play(){
  if(!V)return;var on=nar.hold;askOff();if(!on)select(null);st.playing=true;st.want=true;nar.mute=false;playB.classList.add('on');$('span',playB).textContent='멈춤';
  /* 이야기를 보다 멈춘 자리에서는 다음 건물이나 다음 해부터 잇는다 */
  if(on){
    nar.hold=nar.all=false;V.play(true);if(nar.y===st.year&&nar.list[nar.i+1])narShow(nar.i+1);else{nar.all=true;narDone()}
    /* 멈춘 사이 바꾼 바탕과 옮긴 시점을 그해에 맞게 다시 잡는다. 다음 해로 바로 넘어갈 때는 setYear가 시점을 잡는다 */
    paint();V.sync({});if(telling())V.year();return;
  }
  setYear(fromYear(),{snap:true});V.play(true,fromYear());
}
/* end: 재생이 끝까지 갔을 때. 이어 볼 것이 없으므로 글은 남기고 이어 보기 상태는 끈다 */
function stop(end){
  if(!st.playing)return;st.playing=false;playB.classList.remove('on');if(nar.on){narHold();if(end===true)nar.hold=false}entryPaint();if(V)V.play(false);
}
/* ══════════ 입학한 해로 보기 ══════════
   해를 적으면 연도 자가 그해로 가고, 재생 단추는 그해부터 재생한다. 주소는 ?in=1994 */
var yearB=$('#cm-year'),yearT=yearB.innerHTML,ask=$('#cm-ask'),askY=$('#cm-ask-y'),askE=$('#cm-ask-e'),askX=$('#cm-ask-x');
var ASK=MIN+'년부터 '+MAX+'년까지의 해를 네 자리 숫자로 적어 주세요.';
function entryYear(v){v=String(v).trim();var y=/^[0-9]{4}$/.test(v)?+v:0;return y>=MIN&&y<=MAX?y:0}
function fromYear(){return st.entry&&st.entry<MAX?st.entry:MIN}
function entryText(){var y=st.entry,n=countAt(y);return y+'년 입학 때 건물 '+(y<MAX?n+'동, 지금은 '+B.length+'동입니다.':n+'동입니다.')}
function entryHtml(){
  return esc(entryText()).replace(/(\d+동)/g,'<b>$1</b>');
}
function entryPaint(){
  var y=st.entry;
  if(!st.playing)$('span',playB).textContent=nar.hold?'이어서 재생':y&&y<MAX?'그 뒤의 캠퍼스 재생':MIN+'년부터 재생';
  yearB.classList.toggle('on',!!y);
  if(y){yearB.innerHTML='<span>'+y+'년 입학</span>';yearB.setAttribute('aria-label',y+'년 입학. 입학한 해 바꾸기')}
  else{yearB.innerHTML=yearT;yearB.removeAttribute('aria-label')}
  askX.hidden=!y;
}
function askErr(t){askE.textContent=t;t?askY.setAttribute('aria-invalid','true'):askY.removeAttribute('aria-invalid');if(V)V.rezone()}
function askOn(v,t){
  if(st.sel||st.poi)select(null);narOff();
  ask.hidden=false;stage.classList.add('cm-asking');yearB.setAttribute('aria-expanded','true');askY.value=v||'';askErr(t||'');
}
function askOff(){
  if(ask.hidden)return;ask.hidden=true;stage.classList.remove('cm-asking');yearB.setAttribute('aria-expanded','false');askErr('');
}
function setEntry(y){
  stop();askOff();select(null);st.entry=y;setYear(y||MAX);if(V)V.home();
  $('#cm-ask-s').textContent=y?entryText():'입학한 해를 지웠습니다.';
}
yearB.addEventListener('click',function(){if(ask.hidden){stop();askOn(st.entry);askY.focus();askY.select()}else askOff()});
ask.addEventListener('submit',function(e){
  e.preventDefault();var y=entryYear(askY.value);
  if(!y){askErr(ASK);askY.focus();return}
  setEntry(y);(playB.hidden||!V?yearB:playB).focus({preventScroll:true});
});
askX.addEventListener('click',function(){setEntry(0);yearB.focus({preventScroll:true})});
askY.addEventListener('input',function(){if(askE.textContent)askErr('')});
ask.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();askOff();yearB.focus({preventScroll:true})}});
/* 지도나 연도 자를 만지면 입력을 접는다 */
stage.addEventListener('pointerdown',function(e){if(!ask.hidden&&!e.target.closest('#cm-ask,#cm-year'))askOff()},true);
/* 주소의 연도. 네 자리 숫자이고 범위 안일 때만 받는다 */
function hashYear(){var h=location.hash.slice(1),y=/^[0-9]{4}$/.test(h)?+h:0;return y>=MIN&&y<=MAX?y:0}
addEventListener('hashchange',function(){var y=hashYear();if(y&&y!==st.year){stop();setYear(y)}});
/* 건물 창이 열려 있고 사진이 여러 장이면, 초점이 지도에 있든 창에 있든 좌우 화살표 키로 사진을 넘긴다(지도를 돌리는 키보다 먼저 받는다).
   연도 자, 입력칸, 메뉴와 검색 창의 키는 그대로 둔다. Shift를 함께 누르면 지도가 옆으로 움직인다 */
document.addEventListener('keydown',function(e){
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(card.hidden||photosOf(st.sel).length<2||$('dialog[open]')||e.target.closest&&e.target.closest('.ruler,input,select,textarea,[role=slider]'))return;
  e.preventDefault();e.stopPropagation();photoStep(e.key==='ArrowLeft'?-1:1);
},true);
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&(st.sel||st.poi)&&!$('dialog[open]')){select(null,{focus:true})}
});

/* ══════════ 3D ══════════ */
function can3d(){if(U.param('no3d')||!T)return false;try{var c=document.createElement('canvas');return !!(window.WebGL2RenderingContext&&c.getContext('webgl2'))}catch(e){return false}}

function make3d(){
  var RAD=Math.PI/180,LAMP='vec3(.435,.639,.961)';
  var TR=D.terrain,NX=TR.nx,NY=TR.ny,Z=TR.z,E0=1e9,i;
  for(i=0;i<Z.length;i++)if(Z[i]<E0)E0=Z[i];E0=E0/10-2;
  function zAt(ix,iy){ix=ix<0?0:ix>NX-1?NX-1:ix;iy=iy<0?0:iy>NY-1?NY-1:iy;return Z[iy*NX+ix]}
  function cr(a,b,c,d,t){return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))}
  /* 재료의 땅 높이(m, 화면 좌표). x 동쪽, y 북쪽. 10m 격자를 부드럽게 잇는다 */
  function hRaw(x,y){
    var fx=(x-TR.x0)/TR.step,fy=(TR.y0-y)/TR.step;fx=fx<0?0:fx>NX-1?NX-1:fx;fy=fy<0?0:fy>NY-1?NY-1:fy;
    var ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy,r=[],k;
    for(k=-1;k<3;k++)r.push(cr(zAt(ix-1,iy+k),zAt(ix,iy+k),zAt(ix+1,iy+k),zAt(ix+2,iy+k),tx));
    return cr(r[0],r[1],r[2],r[3],ty)/10-E0;
  }

  var renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'});
  var POST=!PHONE&&!CALM;                     /* 미니어처 흐림, 가장자리 어둡게, 입자. 휴대폰과 움직임 줄이기에서는 끈다 */
  var DPR=Math.min(devicePixelRatio||1,PHONE?1.5:2);
  /* 건물 테두리: c 선의 색과 불투명도, v 세로 모서리의 세기(배), w 굵기(px), h 바깥의 밝은 겹선 [굵기 px, 불투명도] */
  var RIM={c:[.055,.075,.105,.68],v:.5,w:1.4,h:[1,.3]};
  renderer.setPixelRatio(DPR);renderer.setClearColor(0x070b14,1);
  var gl=renderer.getContext(),MAXTEX=gl.getParameter(gl.MAX_TEXTURE_SIZE),ANISO=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  var scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1.6,30,9000);
  /* 사진 전체에 낀 색(청록)을 걷어 내는 기준. build_campus.py가 사진에서 잰 값 */
  var CAST=D.meta.photo.cast||{blk:[0,0,0],wht:[1,1,1]};

  /* 모든 재질이 함께 쓰는 값 */
  var SH={uReveal:{value:0},uC:{value:new T.Vector2(-70,10)},uBg:{value:new T.Color(0x070b14)},uCam:{value:camera.position},uFog:{value:new T.Vector2(1800,4200)},
    tP:{value:null},uSun:{value:new T.Vector3()},uGrade:{value:new T.Vector3(1.0,1.06,1.03)},
    uBlk:{value:new T.Vector3().fromArray(CAST.blk)},uWht:{value:new T.Vector3().fromArray(CAST.wht)},uWB:{value:.88},
    tM:{value:null},uOut:{value:0},uRes:{value:new T.Vector2(1,1)},uRimK:{value:1}};
  /* 사진에서 잰 그림자 방향의 반대쪽에 해를 둔다 */
  (function(){var a=(D.meta.photo.shadeTo+180)*RAD,el=50*RAD;SH.uSun.value.set(Math.sin(a)*Math.cos(el),Math.sin(el),-Math.cos(a)*Math.cos(el)).normalize()})();
  var COMMON=[
  'precision highp float;',
  'uniform float uReveal;uniform vec2 uC;uniform vec3 uBg;uniform vec3 uCam;uniform vec2 uFog;uniform sampler2D tP;uniform vec3 uSun;uniform vec3 uGrade;uniform vec3 uBlk,uWht;uniform float uWB;uniform sampler2D tM;uniform float uOut;',
  'float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
  'float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+vec2(1.,1.)),f.x),f.y);}',
  'float fbm(vec2 p){return vnoise(p)*.55+vnoise(p*2.13+7.1)*.3+vnoise(p*4.7+3.3)*.15;}',
  'float oval(vec2 xy){vec2 q=abs(xy)/vec2(860.,720.);return pow(pow(q.x,3.2)+pow(q.y,3.2),1./3.2);}',
  /* 사진의 네모난 끝이 보이지 않게, 가장자리에서 모형 땅으로 녹는다 */
  'float edgeMask(vec2 xy){return 1.-smoothstep(.56,.84,oval(xy)+(fbm(xy*.0042)-.5)*.2);}',
  /* 가운데에서 번져 나가는 사진 */
  'float spread(vec2 xy){float d=length(xy-uC);float n=(fbm(xy*.0075)-.5)*120.;float f=uReveal*1700.-250.;return 1.-smoothstep(f-55.,f+55.,d+n);}',
  'float photoAt(vec2 xy){return spread(xy)*edgeMask(xy);}',
  /* 번지는 경계의 빛: 가늘고 옅게 */
  'float frontGlow(vec2 xy){float r=spread(xy);float g=4.*r*(1.-r);return g*g*g*edgeMask(xy);}',
  /* 사진 색조. 내용은 건드리지 않는다. wbp는 사진 전체에 낀 청록색을 걷어 내고(검정과 흰색 기준을 채널마다 맞춤), tone은 조금 깊고 차게 */
  'vec3 wbp(vec3 c){vec3 k=(c-uBlk)/(uWht-uBlk)*(uWht.r-uBlk.r)+uBlk.r;return mix(c,max(k,vec3(0.)),uWB);}',
  'vec3 tone(vec3 c){c=pow(c,vec3(uGrade.x));float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,uGrade.y);c*=vec3(.965,.99,1.03)*uGrade.z;return c;}',
  'vec3 grade(vec3 c){return tone(wbp(c));}',
  /* 캠퍼스 범위: 경계 안 1, 경계에서 바깥으로 50m에 걸쳐 0. quiet는 범위 밖의 색을 다 빼고(채도 0) 어둡게, 밝은 지붕과 길이 튀지 않게
     밝은 쪽을 눌러서, 바탕 남색 쪽으로 살짝 물들여 가라앉힌다. 마을과 길의 형체는 남긴다 */
  'float campusAt(vec2 xy){float s=texture2D(tM,(xy+vec2(860.,720.))/vec2(1720.,1440.)).r*127.5-96.;return smoothstep(-45.,5.,s);}',
  'vec3 quiet(vec3 c,vec2 xy){float o=(1.-campusAt(xy))*uOut;float l=dot(c,vec3(.299,.587,.114));l=mix(l,.2,.25);l-=.55*max(l-.4,0.);',
  ' vec3 q=mix(vec3(l)*vec3(.88,.96,1.12),uBg,.1)*.62;return mix(c,q,o);}',
  /* 바깥으로 갈수록 바탕색 안개 속으로 */
  'float fogAmt(vec3 w){float e=smoothstep(.78,.985,oval(vec2(w.x,-w.z)));float d=smoothstep(uFog.x,uFog.y,distance(w,uCam));return max(e,d*.92);}',
  ''].join('\n');

  /* ── 터 닦기 ──
     재료의 지형은 10m 격자라 경사지에 선 건물은 오르막 쪽 벽이 땅에 묻힌다. 건물(조각)마다 터 높이를 정해
     윤곽 안과 둘레를 평평하게 하고 바깥으로 부드럽게 잇는다. 터 높이는 윤곽 안 땅 높이의 가운데값이다.
     지붕 높이는 터 높이에 층수로 어림한 높이를 더한 값. 땅 그물은 컴퓨터 4m, 휴대폰 5m */
  var UPS=PHONE?2:2.5,STEP=TR.step/UPS,VX=Math.round((NX-1)*UPS)+1,VY=Math.round((NY-1)*UPS)+1,FLAT=STEP*1.5,PADS=[];
  function inRing(x,y,r){var c=false,n=r.length,i,j;for(i=0,j=n-1;i<n;j=i++){var a=r[i],b=r[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
  function dRing(x,y,r){var m=1e18,n=r.length,i,j;for(i=0,j=n-1;i<n;j=i++){var ax=r[j][0],ay=r[j][1],dx=r[i][0]-ax,dy=r[i][1]-ay,t=((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1);t=t<0?0:t>1?1:t;var ex=x-ax-dx*t,ey=y-ay-dy*t,dd=ex*ex+ey*ey;if(dd<m)m=dd}return Math.sqrt(m)}
  B.forEach(function(b){
    b.pads=b.d.parts.map(function(r){
      var xs=r.map(function(v){return v[0]}),ys=r.map(function(v){return v[1]}),x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs),y0=Math.min.apply(null,ys),y1=Math.max.apply(null,ys),hs=[],x,y;
      for(x=x0;x<=x1;x+=2)for(y=y0;y<=y1;y+=2)if(inRing(x,y,r))hs.push(hRaw(x,y));
      r.forEach(function(v){hs.push(hRaw(v[0],v[1]))});hs.sort(function(a,c){return a-c});
      var pad={r:r,h:hs[hs.length>>1],lo:hs[0],hi:hs[hs.length-1],x0:x0-FLAT-27,x1:x1+FLAT+27,y0:y0-FLAT-27,y1:y1+FLAT+27,area:Math.abs(r.reduce(function(s,v,k){var w=r[(k+1)%r.length];return s+v[0]*w[1]-w[0]*v[1]},0))/2};
      pad.n=b.d.name+'/'+PADS.length;PADS.push(pad);return pad});
  });
  /* 터에서 원래 땅으로 잇는 비탈은 1:1.8(29도)보다 가파르지 않게 한다. 정사영상을 위에서 입히므로 비탈이 가파르면 사진이 늘어난다.
     터마다 가장자리에서 멀어질수록 벌어지는 깔때기(위아래 한계)를 두고 원래 땅이 그 안에 있으면 그대로, 벗어나면 한계에 맞춘다.
     그래서 잇는 폭은 높이 차의 1.8배가 된다. 두 터의 깔때기가 어긋나는 곳(가까운데 높이 차가 큰 이웃)은 두 터를 거리로 가중해 잇는다 */
  var SLOPE=1/1.8,REACH=PHONE?70:80,EASE=REACH-15,EXT=REACH-27,ADJ=4,PAIRCAP=Math.tan(33*RAD);
  function gapOf(a,c){var g=1e9;a.r.forEach(function(v){var d=inRing(v[0],v[1],c.r)?0:dRing(v[0],v[1],c.r);if(d<g)g=d});c.r.forEach(function(v){var d=inRing(v[0],v[1],a.r)?0:dRing(v[0],v[1],a.r);if(d<g)g=d});return g}
  /* 가까이 선 두 터의 높이 차가 그 사이 거리로 감당이 안 되면(33도보다 가파르면) 두 터를 조금씩(각 4m까지) 서로 다가가게 한다.
     넓은 터는 덜 움직인다. 맞닿은 조각 사이의 단은 벽 밑에 놓이므로 그대로 둔다 */
  var PAIRS=[];
  (function(){
    var i,j,n,a,c,g;
    for(i=0;i<PADS.length;i++)for(j=i+1;j<PADS.length;j++){a=PADS[i];c=PADS[j];if(a.x1<c.x0-10||c.x1<a.x0-10||a.y1<c.y0-10||c.y1<a.y0-10)continue;g=gapOf(a,c);if(g>1&&g<70)PAIRS.push([a,c,g])}
    PADS.forEach(function(p){p.m=p.h});
    for(n=0;n<80;n++)PAIRS.forEach(function(q){var a=q[0],c=q[1],v=Math.abs(a.h-c.h)-PAIRCAP*q[2];if(v<=0)return;
      var wa=c.area/(a.area+c.area),s=a.h>c.h?-1:1;a.h+=s*v*wa*.5;c.h-=s*v*(1-wa)*.5;
      a.h=Math.max(a.m-ADJ,Math.min(a.m+ADJ,a.h));c.h=Math.max(c.m-ADJ,Math.min(c.m+ADJ,c.h))});
  })();
  var GH=new Float32Array(VX*VY),GE=new Float32Array(VX*VY),GF=new Uint8Array(VX*VY),i2,j2;
  function graded(x,y,o){
    var h0=hRaw(x,y),lo=-1e9,hi=1e9,pl=null,pu=null,dl=0,du=0,em=1e9,dm=1e9,k;
    for(k=0;k<PADS.length;k++){var p=PADS[k];if(x<p.x0-EXT||x>p.x1+EXT||y<p.y0-EXT||y>p.y1+EXT)continue;
      var d=inRing(x,y,p.r)?0:dRing(x,y,p.r),e=d>FLAT?d-FLAT:0;
      if(e>=REACH)continue;if(e<em)em=e;if(d<dm)dm=d;
      var t=e>EASE?(e-EASE)/(REACH-EASE):0,w=SLOPE*e+30*t*t;
      if(p.h-w>lo){lo=p.h-w;pl=p;dl=d}if(p.h+w<hi){hi=p.h+w;pu=p;du=d}}
    GE[o]=em;
    if(lo<=hi){if(em===0){GF[o]=1;return lo>h0?lo:hi<h0?hi:h0}if(h0<lo){GF[o]=2;return lo}if(h0>hi){GF[o]=2;return hi}return h0}
    /* 두 터의 한계가 어긋나는 곳: 두 윤곽까지의 거리로 가중해 잇는다(그 사이에서는 평평한 둘레를 양보한다) */
    var c=Math.min(1,(lo-hi)/4),mid=(lo+hi)/2,di=dl+du>0?(pl.h*du+pu.h*dl)/(dl+du):mid;c=Math.max(c*c*(3-2*c),1-dm/FLAT);
    GF[o]=dm===0?1:4;return mid+(di-mid)*c;
  }
  for(j2=0;j2<VY;j2++)for(i2=0;i2<VX;i2++)GH[j2*VX+i2]=graded(TR.x0+i2*STEP,TR.y0-j2*STEP,j2*VX+i2);
  /* 한계에 맞춘 곳과 그 둘레의 꺾인 자리를 둥글린다. 터 안은 그대로 둔다 */
  (function(){
    var M=new Uint8Array(VX*VY),T2=new Float32Array(VX*VY),i,j,o,n,a,c;
    for(j=2;j<VY-2;j++)for(i=2;i<VX-2;i++){o=j*VX+i;if(GF[o]<2)continue;for(a=-2;a<=2;a++)for(c=-2;c<=2;c++)if(GF[o+a*VX+c]!==1)M[o+a*VX+c]=1}
    for(n=0;n<2;n++){
      for(o=0;o<GH.length;o++)T2[o]=GH[o];
      for(j=1;j<VY-1;j++)for(i=1;i<VX-1;i++){o=j*VX+i;if(M[o])GH[o]=(T2[o]*4+(T2[o-1]+T2[o+1]+T2[o-VX]+T2[o+VX])*2+T2[o-VX-1]+T2[o-VX+1]+T2[o+VX-1]+T2[o+VX+1])/16}
    }
  })();
  /* 시험용: 터 둘레(터 가장자리에서 near m 안)에서 기울기가 deg도를 넘는 칸을 센다 */
  function slopeStat(deg,near){
    var lim=Math.tan((deg||35)*RAD),o,i,j,r={step:STEP,near:near||60,deg:deg||35,cells:0,over:0,overFit:0,overPair:0,overFlat:0,overRaw:0,max:0,where:[]},gx,gy,s,x,y,rs;
    for(j=1;j<VY-1;j++)for(i=1;i<VX-1;i++){o=j*VX+i;if(GE[o]>r.near)continue;r.cells++;
      gx=(GH[o+1]-GH[o-1])/(2*STEP);gy=(GH[o+VX]-GH[o-VX])/(2*STEP);s=Math.sqrt(gx*gx+gy*gy);
      x=TR.x0+i*STEP;y=TR.y0-j*STEP;gx=(hRaw(x+STEP,y)-hRaw(x-STEP,y))/(2*STEP);gy=(hRaw(x,y-STEP)-hRaw(x,y+STEP))/(2*STEP);rs=Math.sqrt(gx*gx+gy*gy);
      if(rs>lim)r.overRaw++;
      if(s>lim){r.over++;if(GF[o]===1||GE[o]<STEP)r.overFlat++;else if(GF[o]===4)r.overPair++;else if(GF[o]===2)r.overFit++;if(s>r.max)r.max=s;if(r.where.length<400)r.where.push([Math.round(x),Math.round(y),Math.round(Math.atan(s)/RAD),GF[o],Math.round(GE[o])])}}
    r.max=Math.round(Math.atan(r.max)/RAD);return r;
  }
  /* 터를 닦은 뒤의 땅 높이 */
  function hAt(x,y){
    var fx=(x-TR.x0)/STEP,fy=(TR.y0-y)/STEP;fx=fx<0?0:fx>VX-1.001?VX-1.001:fx;fy=fy<0?0:fy>VY-1.001?VY-1.001:fy;
    var ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy,o=iy*VX+ix;
    return (GH[o]*(1-tx)+GH[o+1]*tx)*(1-ty)+(GH[o+VX]*(1-tx)+GH[o+VX+1]*tx)*ty;
  }

  /* ── 캠퍼스 범위 ──
     재료의 캠퍼스 경계(OpenStreetMap의 대학 구역)에서 잰 거리를 작은 그림 한 장에 담는다. 안쪽이 +, 한 칸 10m. 경계에서 먼 바깥은 재지 않는다.
     순천향호는 그 경계 밖이지만 색을 남긴다: 호수 윤곽(재료의 물)을 25m 넓혀 경계와 둥글게 합친다.
     항공사진 바탕에서 이 범위 밖의 땅과 주변 건물을 흑백으로 가라앉혀 캠퍼스에 눈이 가게 한다 */
  (function(){
    var c=10,w=Math.round(1720/c),h=Math.round(1440/c),a=new Uint8Array(w*h),R=D.campus,LK=D.ground.water||[],x,y,ii,jj,d,bx0=1e9,bx1=-1e9,by0=1e9,by1=-1e9;
    [R].concat(LK).forEach(function(r){r.forEach(function(v){if(v[0]<bx0)bx0=v[0];if(v[0]>bx1)bx1=v[0];if(v[1]<by0)by0=v[1];if(v[1]>by1)by1=v[1]})});
    for(jj=0;jj<h;jj++)for(ii=0;ii<w;ii++){x=-860+(ii+.5)*c;y=-720+(jj+.5)*c;if(x<bx0-125||x>bx1+125||y<by0-125||y>by1+125)continue;
      d=dRing(x,y,R);if(!inRing(x,y,R))d=-d;
      LK.forEach(function(r){var e=dRing(x,y,r);if(!inRing(x,y,r))e=-e;e+=25;var t=Math.max(0,Math.min(1,.5+.5*(d-e)/40));d=e+(d-e)*t+40*t*(1-t)});
      a[jj*w+ii]=Math.max(0,Math.min(255,Math.round((d+96)*2)))}
    var t=new T.DataTexture(a,w,h,T.RedFormat,T.UnsignedByteType);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;SH.tM.value=t;
  })();

  /* ── 땅 ── */
  var pos=new Float32Array(VX*VY*3),uv=new Float32Array(VX*VY*2),idx=new Uint32Array((VX-1)*(VY-1)*6),j,p=0,q=0;
  for(j=0;j<VY;j++)for(i=0;i<VX;i++){var x=TR.x0+i*STEP,y=TR.y0-j*STEP;pos[p++]=x;pos[p++]=GH[j*VX+i];pos[p++]=-y;uv[q++]=(x+860)/1720;uv[q++]=(y+720)/1440}
  p=0;for(j=0;j<VY-1;j++)for(i=0;i<VX-1;i++){var a=j*VX+i,b=a+1,c=a+VX,e=c+1;idx[p++]=a;idx[p++]=c;idx[p++]=b;idx[p++]=b;idx[p++]=c;idx[p++]=e}
  var tg=new T.BufferGeometry();tg.setAttribute('position',new T.BufferAttribute(pos,3));tg.setAttribute('uv',new T.BufferAttribute(uv,2));tg.setIndex(new T.BufferAttribute(idx,1));tg.computeVertexNormals();
  var GW=Math.min(PHONE?2048:4096,MAXTEX),groundTex=new T.CanvasTexture(drawGround(GW));groundTex.anisotropy=ANISO;
  var FW=PHONE?512:1024,FH=Math.round(FW*1440/1720),footCv=document.createElement('canvas');footCv.width=FW;footCv.height=FH;
  var footCtx=footCv.getContext('2d'),footTex=new T.CanvasTexture(footCv);footTex.generateMipmaps=false;footTex.minFilter=T.LinearFilter;
  var fillCv=document.createElement('canvas');fillCv.width=FW>>1;fillCv.height=FH>>1;var fillTex=new T.CanvasTexture(fillCv);fillTex.generateMipmaps=false;fillTex.minFilter=T.LinearFilter;
  var terrainMat=new T.ShaderMaterial({uniforms:Object.assign({tG:{value:groundTex},tF:{value:footTex},tFill:{value:fillTex},uE0:{value:E0}},SH),
    vertexShader:'varying vec2 vUv;varying vec3 vW;varying vec3 vN;void main(){vUv=uv;vW=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:COMMON+[
    'uniform sampler2D tG,tF,tFill;uniform float uE0;varying vec2 vUv;varying vec3 vW;varying vec3 vN;',
    'void main(){',
    ' vec2 xy=vec2(vW.x,-vW.z);vec3 n=normalize(vN);vec3 lamp='+LAMP+';',
    /* 모형 땅: 도면 같은 땅에 비스듬한 빛과 등고선 */
    ' vec3 g=texture2D(tG,vUv).rgb;',
    ' float hs=clamp(dot(n,normalize(vec3(-.5,.62,.6))),0.,1.);',
    ' float sp=1.-smoothstep(260.,1000.,length(xy-uC));',
    ' g*=(.5+.95*hs)*mix(.62,1.08,sp);',
    ' float hm=vW.y+uE0;',
    ' float f5=hm/5.;float w5=fwidth(f5);float c5=(1.-smoothstep(0.,1.3,abs(fract(f5-.5)-.5)/max(w5,1e-5)))*(1.-smoothstep(.22,.55,w5));',
    ' float f25=hm/25.;float w25=fwidth(f25);float c25=(1.-smoothstep(0.,1.7,abs(fract(f25-.5)-.5)/max(w25,1e-5)))*(1.-smoothstep(.3,.7,w25));',
    ' float flat_=smoothstep(.0008,.004,w5);',                 /* 평평한 곳의 얼룩 같은 등고선은 옅게 */
    ' g+=lamp*(c5*.085+c25*.15)*flat_*mix(.75,1.,sp);',
    ' vec4 ft=texture2D(tF,vUv);',
    ' g+=lamp*ft.r*.30+vec3(1.,.80,.56)*ft.r*ft.r*.11;',       /* 건물 둘레에 고인 빛 */
    ' g*=mix(.74,1.,campusAt(xy));',                            /* 모형 바탕에서도 캠퍼스 밖은 한 단계 조용하게 */
    /* 항공사진 */
    ' vec3 ph=texture2D(tP,vUv).rgb;vec3 pb=texture2D(tP,vUv,3.2).rgb;vec3 pf=texture2D(tFill,vUv).rgb;',
    ' ph=mix(ph,mix(pb,pf,.6),ft.g*.94);',
    ' ph=mix(ph,texture2D(tP,vUv,4.6).rgb,smoothstep(.82,.72,n.y));',   /* 35도를 넘는 비탈은 사진이 늘어나 줄무늬가 되므로 그 자리만 흐리게 */                      /* 지붕이 비스듬히 겹쳐 찍힌 자리는 둘레 땅의 색으로 가라앉힌다 */
    ' ph*=1.-.42*mix(ft.b,smoothstep(.12,.7,ft.b),.7);',       /* 건물 밑동의 좁은 그늘 */
    ' ph=quiet(grade(ph)*(1.-.12*campusAt(xy)),xy);',           /* 교내 땅은 조금 어둡게 해서 지붕이 떠오르게 한다 */
    ' float pm=photoAt(xy);',
    ' vec3 col=mix(g,ph,pm);',
    ' col+=lamp*frontGlow(xy)*.10*step(.004,uReveal)*step(uReveal,.996);',
    ' col=mix(col,uBg,fogAmt(vW));',
    ' gl_FragColor=vec4(col,1.);',
    '}'].join('\n')});
  var terrain=new T.Mesh(tg,terrainMat);terrain.frustumCulled=false;scene.add(terrain);

  function drawGround(W){
    var k=W/1720,H=Math.round(1440*k),c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d'),G=D.ground;
    function path(r,close){g.beginPath();for(var i=0;i<r.length;i++){var x=(r[i][0]+860)*k,y=(720-r[i][1])*k;i?g.lineTo(x,y):g.moveTo(x,y)}if(close)g.closePath()}
    g.fillStyle='#0c1526';g.fillRect(0,0,W,H);g.lineJoin='round';g.lineCap='round';
    /* 숲: 잔점 */
    var pc=document.createElement('canvas');pc.width=pc.height=28;var pg=pc.getContext('2d');pg.fillStyle='#0a1a28';pg.fillRect(0,0,28,28);
    [[4,5,1.5],[17,3,1.1],[10,13,1.6],[23,15,1.2],[5,22,1.2],[16,23,1.5]].forEach(function(d){pg.fillStyle='rgba(58,112,132,.5)';pg.beginPath();pg.arc(d[0],d[1],d[2]*Math.max(1,k/2.4),0,7);pg.fill()});
    var pat=g.createPattern(pc,'repeat');
    G.wood.forEach(function(r){path(r,1);g.fillStyle=pat;g.fill()});
    G.park.forEach(function(r){path(r,1);g.fillStyle='rgba(40,90,110,.16)';g.fill()});
    /* 물 */
    G.water.forEach(function(r){path(r,1);g.fillStyle='#0d2342';g.fill();g.strokeStyle='rgba(111,163,245,.62)';g.lineWidth=1.1*k;g.stroke();
      g.save();g.clip();g.strokeStyle='rgba(111,163,245,.22)';g.lineWidth=.7*k;for(var o=1;o<4;o++){g.lineWidth=(7*o)*k*2;g.strokeStyle='rgba(111,163,245,.035)';path(r,1);g.stroke()}g.restore()});
    G.stream.forEach(function(r){path(r);g.strokeStyle='rgba(74,128,210,.6)';g.lineWidth=1.6*k;g.stroke()});
    /* 주차장, 운동장 */
    G.parking.forEach(function(r){path(r,1);g.fillStyle='rgba(111,163,245,.045)';g.fill();g.strokeStyle='rgba(111,163,245,.16)';g.lineWidth=.5*k;g.stroke()});
    G.pitch.forEach(function(o){path(o.r,1);g.fillStyle='rgba(111,163,245,.07)';g.fill();g.strokeStyle='rgba(111,163,245,.5)';g.lineWidth=.8*k;g.stroke()});
    /* 길: 양쪽 가는 선이 남는 도면 그리기 */
    var big={primary:1,trunk:1,secondary:1,tertiary:1,primary_link:1,trunk_link:1,secondary_link:1,tertiary_link:1};
    var roads=G.roads.slice().sort(function(a,b){return a.w-b.w});
    roads.forEach(function(r){path(r.p);g.strokeStyle=big[r.c]?'rgba(126,160,220,.62)':'rgba(104,136,196,.42)';g.lineWidth=(r.w+1.3)*k;g.stroke()});
    roads.forEach(function(r){path(r.p);g.strokeStyle=big[r.c]?'#152340':'#111d35';g.lineWidth=Math.max(.6,r.w-.3)*k;g.stroke()});
    G.paths.forEach(function(r){path(r.p);g.strokeStyle='rgba(120,152,210,.4)';g.lineWidth=.7*k;g.setLineDash(r.c==='steps'?[1.2*k,1.2*k]:[3*k,2.4*k]);g.stroke();g.setLineDash([])});
    /* 캠퍼스 경계 */
    path(D.campus,1);g.strokeStyle='rgba(111,163,245,.3)';g.lineWidth=.8*k;g.setLineDash([6*k,5*k]);g.stroke();g.setLineDash([]);
    return c;
  }

  /* ── 건물 ── */
  var PAR=.5,SKIRT=9;
  function ccw(r){var s=0,n=r.length;for(var i=0;i<n;i++){var a=r[i],b=r[(i+1)%n];s+=a[0]*b[1]-b[0]*a[1]}return s<0?r.slice().reverse():r}
  /* 조각마다 터 높이가 다를 수 있다(offs: 가장 낮은 터에서 잰 높이). shifts는 조각마다 지붕 사진을 미는 양, bay는 창 칸의 폭.
     I는 꼭짓점마다 넷: 벽을 따라 잰 길이(m), 벽 0 지붕 1, 그 조각의 터 높이, 창 칸 좌표(벽 한 면에 칸이 딱 떨어지게) */
  function shape(parts,H,skirt,offs,shifts,bay){
    var P=[],N=[],I=[],U=[],X=[],E=[],base=0,cellAt=0;bay=bay||3;
    parts.forEach(function(ring,pi){
      var r=ccw(ring),n=r.length,run=0,k,o=offs?offs[pi]:0,sh=shifts?shifts[pi]:[0,0];
      function puv(v){U.push((v[0]+sh[0]+860)/1720,(v[1]+sh[1]+720)/1440)}
      for(k=0;k<n;k++){
        var a=r[k],b=r[(k+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1e-6,nx=dy/L,nz=dx/L,top=o+H+PAR,nb=Math.round(L/bay),c0=nb?cellAt:cellAt+.04,c1=nb?cellAt+nb:cellAt+.04;
        P.push(a[0],o-skirt,-a[1], b[0],o-skirt,-b[1], b[0],top,-b[1], a[0],top,-a[1]);
        for(var m=0;m<4;m++)N.push(nx,0,nz);
        I.push(run,0,o,c0, run+L,0,o,c1, run+L,0,o,c1, run,0,o,c0);puv(a);puv(b);puv(b);puv(a);
        X.push(base,base+1,base+2,base,base+2,base+3);base+=4;run+=L;cellAt+=nb+3;
        E.push(a[0],top,-a[1],b[0],top,-b[1]);
        var pv=r[(k+n-1)%n],ux=a[0]-pv[0],uy=a[1]-pv[1],ul=Math.hypot(ux,uy)||1e-6,cs=(ux*dx+uy*dy)/(ul*L);
        if(cs<.88)E.push(a[0],o,-a[1],a[0],top,-a[1]);       /* 꺾이는 모서리에만 세로선 */
      }
      var tri=T.ShapeUtils.triangulateShape(r.map(function(v){return new T.Vector2(v[0],v[1])}),[]);
      r.forEach(function(v){P.push(v[0],o+H,-v[1]);N.push(0,1,0);I.push(0,1,o,0);puv(v)});
      tri.forEach(function(t){X.push(base+t[0],base+t[1],base+t[2])});base+=n;
    });
    return {P:P,N:N,I:I,U:U,X:X,E:E};
  }
  function geo(s){var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(s.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(s.N,3));g.setAttribute('aInfo',new T.Float32BufferAttribute(s.I,4));g.setAttribute('aPuv',new T.Float32BufferAttribute(s.U,2));g.setIndex(s.X);return g}
  var BVS=[
    'attribute vec4 aInfo;attribute vec2 aPuv;varying vec3 vW;varying vec3 vN;varying vec2 vWall;varying float vKind;varying float vCell;varying vec2 vPuv;',
    'void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;vWall=vec2(aInfo.x,position.y-aInfo.z);vKind=aInfo.y;vCell=aInfo.w;vPuv=aPuv;gl_Position=projectionMatrix*viewMatrix*w;}'].join('\n');
  var BFS=COMMON+[
    'uniform vec3 uWall;uniform float uH,uFH,uSeed,uNew,uSel;',
    'varying vec3 vW;varying vec3 vN;varying vec2 vWall;varying float vKind;varying float vCell;varying vec2 vPuv;',
    'void main(){',
    ' vec2 xy=vec2(vW.x,-vW.z);vec3 n=normalize(vN);float back=gl_FrontFacing?0.:1.;if(back>.5)n=-n;',
    ' float roof=step(.5,vKind);float y=vWall.y;vec3 lamp='+LAMP+';',
    /* 모형: 밤에 조명을 받은 건축 모형. 남색 덩어리에 따뜻한 창 */
    ' float upf=clamp(y/uH,0.,1.);float lam=clamp(dot(n,normalize(vec3(-.5,.62,.6))),0.,1.);',
    ' vec3 m=mix(vec3(.036,.062,.116),vec3(.070,.116,.206),upf*.5+.5*lam)+vec3(.020,.036,.070)*lam;',
    ' m=mix(m,vec3(.098,.156,.268)+vec3(.02,.035,.06)*lam,roof);',
    ' m*=mix(1.,.72,back);',
    ' float fl=y/uFH;vec2 cell=vec2(vWall.x/2.7,fl);vec2 ci=floor(cell);vec2 cf=fract(cell);',
    ' vec2 fw2=max(fwidth(cell),vec2(1e-4));float fw=max(fw2.x,fw2.y);float near=1.-smoothstep(.45,1.1,fw);',
    ' float win=(clamp((cf.x-.16)/fw2.x+.5,0.,1.)-clamp((cf.x-.84)/fw2.x+.5,0.,1.))*(clamp((cf.y-.34)/fw2.y+.5,0.,1.)-clamp((cf.y-.70)/fw2.y+.5,0.,1.));',
    ' win*=1.+1.1*smoothstep(.18,.6,fw);',
    ' float ratio=.3+.45*uNew;float lit=step(1.-ratio,hash21(ci+uSeed));float wr=.35+.65*hash21(ci*1.7+uSeed+3.1);',
    ' float wall=(1.-roof)*(1.-back)*step(.3,y)*step(y,uH-.3);',
    ' vec3 warm=mix(vec3(1.,.74,.44),vec3(1.,.86,.66),hash21(ci*.7+uSeed));',
    ' m+=warm*mix(ratio*.24,win*lit*wr*.84,near)*wall;',
    ' m+=vec3(.016,.028,.05)*win*(1.-lit)*near*wall;',
    ' m+=lamp*.03*(1.-smoothstep(0.,1.5,abs(fract(fl-.5)-.5)/max(fwidth(fl),1e-5)))*near*wall;',
    ' m+=lamp*(uNew*.085+uSel*.07);',
    /* 사진 바탕: 흐린 낮의 건축 모형. 지붕은 사진, 외벽은 사진에서 뽑은 색(uWall, 해 드는 면의 밝기).
       해 드는 면과 그늘 면은 사진 속 그림자와 같은 쪽이고 그늘 면은 0.55배 안팎. 아래로 갈수록 조금 어둡다 */
    ' vec3 pr=wbp(texture2D(tP,vPuv).rgb);',
    ' float sd=dot(n.xz,uSun.xz)/max(length(uSun.xz),1e-4);',
    ' float sh=mix(.55,1.,smoothstep(-.1,.6,sd))+.035*sd;',
    ' float dn=mix(.85,1.,smoothstep(0.,uH*.85,y))*mix(.80,1.,smoothstep(0.,2.4,y));',
    ' vec3 wc=uWall*sh*dn;',
    /* 창 칸: 대비가 낮은 세로 리듬. 칸 폭은 건물마다 조금씩 다르다(vCell) */
    ' vec2 pq=vec2(vCell,fl);vec2 pf=fract(pq);vec2 pw=max(fwidth(pq),vec2(1e-4));',
    ' float wx=clamp((pf.x-.2)/pw.x+.5,0.,1.)-clamp((pf.x-.8)/pw.x+.5,0.,1.);',
    ' float wy=clamp((pf.y-.3)/pw.y+.5,0.,1.)-clamp((pf.y-.74)/pw.y+.5,0.,1.);',
    ' float pnear=1.-smoothstep(.3,.8,max(pw.x,pw.y));',
    ' float body=step(.3,y)*step(y,uH-.25)*(1.-roof);',
    ' float pwin=mix(.264,wx*wy,pnear)*body;',
    ' wc=mix(wc,mix(wc*.76,vec3(.33,.39,.45)*sh,.3),pwin*.62);',
    ' wc*=1.-.05*(1.-smoothstep(0.,1.,min(pf.y,1.-pf.y)/pw.y))*pnear*body;',      /* 층 사이 가는 줄 */
    /* 지붕 끝 난간: 조금 밝은 띠와 그 아래 가는 그늘 선 */
    ' float fy=max(fwidth(y),1e-4);float cap=smoothstep(uH-fy*.5,uH+fy*.5,y)*(1.-roof);',
    ' wc=mix(wc,uWall*sh*1.05,cap);',
    ' wc*=1.-.3*(1.-smoothstep(.1,.1+fy,abs(y-uH+.14)))*clamp(.3/fy,0.,1.)*(1.-roof);',
    ' wc*=mix(1.,.9,back);',
    ' vec3 pc=mix(tone(wc),tone(pr)*1.065,roof);',
    ' pc+=uSel*vec3(.05,.075,.12);',
    ' float pm=photoAt(xy);',
    ' vec3 col=mix(m,pc,pm);',
    ' col+=lamp*frontGlow(xy)*.09*step(.004,uReveal)*step(uReveal,.996);',
    ' col=mix(col,uBg,fogAmt(vW));',
    ' gl_FragColor=vec4(col,1.);',
    '}'].join('\n');
  var LVS='varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  var LFS=COMMON+['uniform float uA,uNew,uSel;varying vec3 vW;',
    'void main(){vec2 xy=vec2(vW.x,-vW.z);float pm=photoAt(xy);float a=max((uA+uNew*.5)*(1.-pm),uSel*.95);',
    ' vec3 c=mix('+LAMP+',vec3(.87,.93,1.),clamp(uNew+uSel*.7,0.,1.));a*=1.-fogAmt(vW);if(a<.004)discard;gl_FragColor=vec4(c,a);}'].join('\n');
  /* 사진 바탕에서 건물을 가르는 테두리. 지붕 가장자리와 꺾이는 세로 모서리에 진한 선을 화면에서 같은 굵기로 긋고,
     지붕 가장자리 바깥쪽에는 가는 밝은 선을 한 겹 더 둔다(어두운 지붕이 어두운 땅과 만나는 곳에서 선이 묻히지 않게) */
  var RVS=['attribute vec3 aOther;attribute vec3 aRim;uniform vec2 uRes;uniform float uRW;uniform vec2 uHalo;varying vec3 vW;varying float vS;varying float vV;',
    'void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 p=projectionMatrix*viewMatrix*w;vec4 q=projectionMatrix*viewMatrix*modelMatrix*vec4(aOther,1.);',
    ' vec2 d=(q.xy/q.w-p.xy/p.w)*uRes*aRim.y;float L=length(d);d=L>1e-5?d/L:vec2(1.,0.);float hw=uRW*.5+1.+uHalo.x;',
    ' p.xy+=vec2(-d.y,d.x)*aRim.x*hw*2./uRes*p.w;vS=aRim.x*hw;vV=aRim.z;gl_Position=p;}'].join('\n');
  var RFS=COMMON+['uniform vec4 uRimC;uniform float uRimV,uRW,uSel,uRimK;uniform vec2 uHalo;varying vec3 vW;varying float vS;varying float vV;',
    'void main(){vec2 xy=vec2(vW.x,-vW.z);float a=1.-smoothstep(uRW*.5-.5,uRW*.5+.5,abs(vS));',
    ' float k=uRimK*photoAt(xy)*(1.-fogAmt(vW));a*=uRimC.a*k*mix(1.,uRimV,vV)*(1.+.5*uSel);',
    ' vec3 c=mix(uRimC.rgb,vec3(.87,.93,1.),uSel*.8);',
    /* 겹선: 진한 선의 바깥쪽(건물 밖)에 가는 밝은 선 한 겹. 지붕 가장자리에만 */
    ' float ho=-vS-uRW*.5;float h=smoothstep(-.5,.5,ho)*(1.-smoothstep(uHalo.x-.5,uHalo.x+.5,ho))*(1.-vV)*uHalo.y*k*step(.01,uHalo.x);',
    ' float o=a+h*(1.-a);if(o<.004)discard;gl_FragColor=vec4((c*a+vec3(.785,.863,.985)*h*(1.-a))/o,min(o,1.));}'].join('\n');
  function rimGeo(E){
    var P=[],O=[],R=[],X=[],n=0,k,j;
    for(k=0;k<E.length;k+=6){var up=E[k]===E[k+3]&&E[k+2]===E[k+5]?1:0;
      for(j=0;j<4;j++){var s=j<2?k:k+3,o=j<2?k+3:k;P.push(E[s],E[s+1],E[s+2]);O.push(E[o],E[o+1],E[o+2]);R.push(j%2?-1:1,j<2?1:-1,up)}
      X.push(n,n+1,n+2,n+2,n+1,n+3);n+=4}
    var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aOther',new T.Float32BufferAttribute(O,3));g.setAttribute('aRim',new T.Float32BufferAttribute(R,3));g.setIndex(X);return g;
  }
  var meshes=[];
  B.forEach(function(b){
    /* 터: 조각마다 정한 높이. 가장 낮은 터를 건물의 바닥으로 삼고 나머지는 그만큼 올려 세운다.
       아주 작은 시설(바닥 60㎡ 아래)은 기둥처럼 보여 낮은 판으로 놓는다. 카드의 층수는 재료 값 그대로다 */
    var d=b.d,lowest=Math.min.apply(null,b.pads.map(function(p){return p.h})),offs=b.pads.map(function(p){return p.h-lowest});
    b.area=b.pads.reduce(function(s,p){return s+p.area},0);b.hh=b.area<30?1.6:d.h;      /* 아주 작은 시설은 기둥처럼 서지 않게 낮은 판으로 */b.sh=d.parts.map(function(r,k){return d.pshift?d.pshift[k]:d.shift});
    var s=shape(d.parts,b.hh,SKIRT,offs,b.sh,2.6+((b.i*.37)%1)*1.3),g=new T.Group();
    b.u={uWall:{value:new T.Vector3(d.wall[0]/255,d.wall[1]/255,d.wall[2]/255)},uH:{value:b.hh},uFH:{value:b.hh/Math.max(1,b.area<60?1:d.floors)},uSeed:{value:(b.i*37.7)%91},uNew:{value:0},uSel:{value:0}};
    b.mesh=new T.Mesh(geo(s),new T.ShaderMaterial({uniforms:Object.assign({},b.u,SH),vertexShader:BVS,fragmentShader:BFS,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));
    b.mesh.userData.b=b;meshes.push(b.mesh);
    var lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(s.E,3));
    b.lu={uA:{value:.5},uNew:b.u.uNew,uSel:b.u.uSel};
    b.lines=new T.LineSegments(lg,new T.ShaderMaterial({uniforms:Object.assign({},b.lu,SH),vertexShader:LVS,fragmentShader:LFS,transparent:true,depthWrite:false}));
    g.add(b.mesh,b.lines);b.g=g;
    b.rim=new T.Mesh(rimGeo(s.E),new T.ShaderMaterial({uniforms:Object.assign({uSel:b.u.uSel,uRimC:{value:new T.Vector4().fromArray(RIM.c)},uRimV:{value:RIM.v},uRW:{value:RIM.w*DPR},uHalo:{value:new T.Vector2(RIM.h[0]*DPR,RIM.h[1])}},SH),
      vertexShader:RVS,fragmentShader:RFS,transparent:true,depthWrite:false,side:T.DoubleSide}));b.rim.frustumCulled=false;g.add(b.rim);b.baseY=lowest;b.top=Math.max.apply(null,offs)+b.hh+PAR;g.visible=false;scene.add(g);
    /* 화면에 들어왔는지 볼 때 쓰는 점: 윤곽을 감싼 네모의 바닥과 지붕, 이름표 자리 */
    b.key=[];b.pads.forEach(function(p,k){var o=offs[k];[[p.x0+FLAT+27,p.y0+FLAT+27],[p.x1-FLAT-27,p.y0+FLAT+27],[p.x1-FLAT-27,p.y1-FLAT-27],[p.x0+FLAT+27,p.y1-FLAT-27]].forEach(function(c){b.key.push([c[0],c[1],lowest+o,0],[c[0],c[1],lowest+o+b.hh,0])})});
    b.key.push([d.label[0],d.label[1],lowest+b.top+1.5,44]);
    /* 아직 들어서지 않은 자리: 땅을 따라 그린 옅은 윤곽 */
    var gp=[];d.parts.forEach(function(r){for(var k=0;k<r.length;k++){var a=r[k],c=r[(k+1)%r.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.ceil(L/8));
      for(var m=0;m<n;m++){var x0=a[0]+(c[0]-a[0])*m/n,y0=a[1]+(c[1]-a[1])*m/n,x1=a[0]+(c[0]-a[0])*(m+1)/n,y1=a[1]+(c[1]-a[1])*(m+1)/n;gp.push(x0,hAt(x0,y0)+.9,-y0,x1,hAt(x1,y1)+.9,-y1)}}});
    var gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(gp,3));
    b.ghost=new T.LineSegments(gg,new T.ShaderMaterial({uniforms:Object.assign({uA:{value:.42},uNew:{value:0},uSel:{value:0}},SH),vertexShader:LVS,fragmentShader:LFS,transparent:true,depthWrite:false}));
    scene.add(b.ghost);
    b.size=Math.max.apply(null,d.parts.map(function(r){var xs=r.map(function(v){return v[0]}),ys=r.map(function(v){return v[1]});return Math.hypot(Math.max.apply(null,xs)-Math.min.apply(null,xs),Math.max.apply(null,ys)-Math.min.apply(null,ys))}));
  });
  var BIG=B.slice().sort(function(a,b){return b.area-a.area});
  /* 주변 건물: 한 덩어리로. 모형에서는 어두운 덩어리, 사진에서는 지붕에 사진을 입힌다 */
  (function(){
    var P=[],N=[],I=[],X=[],C=[],base=0;
    D.context.forEach(function(c,ci){
      var s=shape([c.r],c.h,5),by=c.b-E0,n=s.P.length/3,cx=0,cy=0;c.r.forEach(function(v){cx+=v[0]/c.r.length;cy+=v[1]/c.r.length});
      for(var k=0;k<n;k++){P.push(s.P[k*3],s.P[k*3+1]+by,s.P[k*3+2]);N.push(s.N[k*3],s.N[k*3+1],s.N[k*3+2]);I.push(s.I[k*4],s.I[k*4+1]);C.push(cx,cy,s.P[k*3+1],c.h+ci*.01)}
      s.X.forEach(function(v){X.push(v+base)});base+=n;
    });
    var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('aInfo',new T.Float32BufferAttribute(I,2));g.setAttribute('aC',new T.Float32BufferAttribute(C,4));g.setIndex(X);
    var m=new T.Mesh(g,new T.ShaderMaterial({uniforms:Object.assign({},SH),side:T.DoubleSide,
      vertexShader:'attribute vec2 aInfo;attribute vec4 aC;varying vec3 vW;varying vec3 vN;varying vec2 vWall;varying float vKind;varying vec4 vC;void main(){vW=position;vN=normal;vWall=vec2(aInfo.x,aC.z);vKind=aInfo.y;vC=aC;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader:COMMON+['varying vec3 vW;varying vec3 vN;varying vec2 vWall;varying float vKind;varying vec4 vC;',
      'void main(){vec2 xy=vec2(vW.x,-vW.z);vec3 n=normalize(vN);float back=gl_FrontFacing?0.:1.;if(back>.5)n=-n;float roof=step(.5,vKind);float y=vWall.y;float H=floor(vC.w*10.)/10.;',
      ' float lam=clamp(dot(n,normalize(vec3(-.5,.62,.6))),0.,1.);',
      ' vec3 m=mix(vec3(.036,.058,.104),vec3(.052,.084,.150),roof*.8+.35*lam);',
      ' vec2 cell=vec2(vWall.x/3.6,y/3.3);vec2 ci=floor(cell);vec2 cf=fract(cell);float fw=max(fwidth(cell.x),fwidth(cell.y));float near=1.-smoothstep(.22,.7,fw);',
      ' float win=step(.25,cf.x)*step(cf.x,.75)*step(.32,cf.y)*step(cf.y,.72);float lit=step(.86,hash21(ci+vC.xy*.37));',
      ' m+=vec3(1.,.78,.5)*mix(.02,win*lit*.5,near)*(1.-roof)*(1.-back)*step(.3,y)*step(y,H-.3);',
      ' m*=mix(.76,1.,campusAt(xy));',
      ' vec2 uvr=(xy+vec2(860.,720.))/vec2(1720.,1440.);vec2 uvc=(vC.xy+vec2(860.,720.))/vec2(1720.,1440.);',
      ' vec3 pr=texture2D(tP,uvr).rgb;vec3 av=texture2D(tP,uvc,4.2).rgb;float l=dot(av,vec3(.299,.587,.114));',
      ' vec3 wc=mix(vec3(l),av,.6)*(.70+.34*clamp(dot(n,uSun),0.,1.))*mix(.72,1.,smoothstep(0.,5.,y))*mix(1.,.62,back);',
      ' vec3 pc=quiet(grade(mix(wc,pr,roof)),xy);',
      ' float pm=photoAt(xy);vec3 col=mix(m,pc,pm);col=mix(col,uBg,fogAmt(vW));gl_FragColor=vec4(col,1.);}'].join('\n')}));
    m.frustumCulled=false;scene.add(m);
  })();

  /* 건물 둘레의 빛(모형)과 접지 그늘, 겹쳐 찍힌 지붕 자리(사진)를 한 장에 그린다. R 빛, G 겹친 자리, B 그늘 */
  var footKey='';
  function drawFoot(){
    var key=B.map(function(b){return Math.round(b.rise*40)+'.'+Math.round(b.flash*10)+'.'+b.sel}).join(',');if(key===footKey)return;footKey=key;
    var g=footCtx,k=FW/1720,OFF=FW*3;
    g.globalCompositeOperation='source-over';g.shadowColor='transparent';g.fillStyle='#000';g.fillRect(0,0,FW,FH);g.globalCompositeOperation='lighter';
    function blob(parts,sh,col,blur,al){
      g.save();g.shadowColor=col;g.shadowBlur=blur*k;g.shadowOffsetX=OFF;g.shadowOffsetY=0;g.globalAlpha=al;g.fillStyle='#000';g.beginPath();
      parts.forEach(function(r,pi){var s=sh?sh[pi]:[0,0];r.forEach(function(v,i){var x=(v[0]+s[0]+860)*k-OFF,y=(720-v[1]-s[1])*k;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()});g.fill();g.restore();
    }
    B.forEach(function(b){
      var a=b.rise*b.rise;if(a<.004)return;var d=b.d;
      blob(d.parts,null,'#ff0000',20,Math.min(1,a*(.62+.38*Math.max(b.flash,b.sel))));
      blob(d.parts,null,'#ff0000',7,a*.5);
      if(b.sh.some(function(s){return Math.hypot(s[0],s[1])>.9}))blob(d.parts,b.sh,'#00ff00',1.3,a);     /* 사진 속 지붕이 겹쳐 찍힌 자리만, 좁게 */
      blob(d.parts,null,'#0000ff',3.2,a*.9);
    });
    footTex.needsUpdate=true;
  }
  /* 겹쳐 찍힌 자리를 가라앉힐 색: 건물마다 사진에서 잰 둘레 땅의 색(ring) */
  (function(){
    var g=fillCv.getContext('2d'),k=fillCv.width/1720,OFF=fillCv.width*3,n=0,c=[0,0,0];
    B.forEach(function(b){for(var m=0;m<3;m++)c[m]+=b.d.ring[m]});g.fillStyle='rgb('+c.map(function(v){return Math.round(v/B.length)}).join(',')+')';g.fillRect(0,0,fillCv.width,fillCv.height);
    for(n=0;n<2;n++)B.forEach(function(b){
      g.save();g.shadowColor='rgb('+b.d.ring.join(',')+')';g.shadowBlur=(n?3:9)*k;g.shadowOffsetX=OFF;g.fillStyle='#000';g.beginPath();
      b.d.parts.forEach(function(r,pi){var s=b.sh[pi];r.forEach(function(v,i){var x=(v[0]+s[0]+860)*k-OFF,y=(720-v[1]-s[1])*k;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()});g.fill();g.fill();g.restore();
    });
    fillTex.needsUpdate=true;
  })();

  /* ── 사진 ── */
  var photoReady=false,TEXM=.5;   /* TEXM: 화면에 실은 사진 한 칸의 크기(m). 줄여 실은 기기에서는 커진다 */
  (function(){
    var im=new Image();im.decoding='async';
    im.onload=function(){
      var srcI=im,w=im.naturalWidth,h=im.naturalHeight,lim=Math.min(PHONE?2048:4096,MAXTEX);
      if(w>lim){var c=document.createElement('canvas');c.width=lim;c.height=Math.round(h*lim/w);var g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);srcI=c}
      TEXM=1720/(srcI.width||w);
      var t=new T.Texture(srcI);t.anisotropy=ANISO;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;SH.tP.value=t;
      photoReady=true;TIME.photo=performance.now()-TIME.t0;sync({});
    };
    im.src=window.SCH_CAMPUS_ORTHO;
  })();

  /* ── 미니어처 흐림, 가장자리 어둡게, 입자 ── */
  var rt=null,postScene=null,postCam=null,postMat=null;
  if(POST){
    rt=new T.WebGLRenderTarget(4,4,{samples:4,depthBuffer:true});rt.texture.minFilter=rt.texture.magFilter=T.LinearFilter;rt.texture.generateMipmaps=false;
    postMat=new T.ShaderMaterial({uniforms:{tD:{value:rt.texture},uPx:{value:new T.Vector2()},uBlur:{value:0},uFocus:{value:.52},uVig:{value:.5},uGrain:{value:.02},uBg:SH.uBg},depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:['precision highp float;uniform sampler2D tD;uniform vec2 uPx;uniform float uBlur,uFocus,uVig,uGrain;uniform vec3 uBg;varying vec2 vUv;',
      'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
      'void main(){float a=abs(vUv.y-uFocus);float r=uBlur*smoothstep(.17,.5,a);vec3 c=texture2D(tD,vUv).rgb;',
      ' if(r>.35){vec3 s=c;for(int i=0;i<14;i++){float t=float(i);float an=t*2.39996;float rr=sqrt((t+.5)/14.)*r;s+=texture2D(tD,vUv+vec2(cos(an),sin(an))*rr*uPx).rgb;}c=s/15.;}',
      ' vec2 q=(vUv-vec2(.5,.52))*vec2(1.,.92);float v=smoothstep(.36,.82,length(q));c=mix(c,uBg,v*uVig);',
      ' c+=(h21(gl_FragCoord.xy)-.5)*uGrain;gl_FragColor=vec4(c,1.);}'].join('\n')});
    postScene=new T.Scene();postCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
    var qd=new T.Mesh(new T.PlaneGeometry(2,2),postMat);qd.frustumCulled=false;postScene.add(qd);
  }

  /* ── 카메라 ── */
  var W=1,H=1,cam={x:-70,y:10,az:0,el:42*RAD,d:1200},goal={},fly=null,EL0=35*RAD,EL1=62*RAD,userCam=false;
  function tanHalf(){return Math.max(Math.tan(14*RAD),Math.tan(12.5*RAD)/(W/H))}
  function homeD(){return (W<=760?690:930)/(2*tanHalf()*(W/H))}
  /* 가장 가까운 거리. 사진 바탕에서는 사진 한 칸이 기기 화면의 2픽셀을 넘지 않게 한다(화소비가 2인 화면은 그만큼 덜 당겨진다) */
  /* 사진 바탕의 가장 가까운 거리: 사진 한 칸이 화면 CSS 2픽셀을 넘지 않는 데까지(화소비와 상관없이 같은 거리) */
  function dMin(photo){var m=230;return photo?Math.max(m,TEXM/4*H/tanHalf()):m}
  function dMax(){return Math.max(homeD()*(W<=760?1.5:1.3),dMin(photoOn()&&photoReady)*1.12)}
  /* 처음 시점: 서쪽 정문 쪽에서 캠퍼스 안을 본다. 해가 드는 서쪽 벽이 보이고, 왼쪽 아래 글자 자리에 건물이 깔리지 않는다 */
  function homeView(){return {x:-62,y:6,az:-105*RAD,el:41*RAD,d:homeD()}}
  function clampView(v){
    v.el=Math.max(EL0,Math.min(EL1,v.el));v.d=Math.max(dMin(photoOn()&&photoReady),Math.min(dMax(),v.d));
    /* 멀리서 볼수록 옮길 수 있는 범위를 좁힌다. 모서리로 가서 빈 땅만 보게 되지 않게 */
    var t=Math.max(0,Math.min(1,(v.d-230)/Math.max(1,dMax()-230))),k=1-.5*t,sl=nar.on&&W>760&&W<=1100?200:0;   /* 태블릿 폭에서 이야기 판이 떠 있으면 남쪽 끝 건물도 판 왼쪽에 들도록 더 옮길 수 있게 한다 */
    v.x=Math.max(-62-498*k,Math.min(-62+422*k,v.x));v.y=Math.max(6-426*k-sl,Math.min(6+454*k,v.y));return v;
  }
  function copy(v){return {x:v.x,y:v.y,az:v.az,el:v.el,d:v.d}}
  function place(){
    var ty=hRaw(cam.x,cam.y)+8,ce=Math.cos(cam.el);
    camera.position.set(cam.x+cam.d*ce*Math.sin(cam.az),ty+cam.d*Math.sin(cam.el),-cam.y+cam.d*ce*Math.cos(cam.az));
    camera.lookAt(cam.x,ty,-cam.y);camera.updateMatrixWorld();
    SH.uFog.value.set(cam.d+900,cam.d+3200);
    var ppm=H/(2*cam.d*tanHalf()),rk=Math.max(0,Math.min(1,(ppm-.5)/.9));SH.uRimK.value=.5+.5*rk*rk*(3-2*rk);   /* 멀어서 건물이 작게 보일 때는 테두리를 옅게 */
  }
  function resize(){
    W=stage.clientWidth||1;H=stage.clientHeight||1;renderer.setSize(W,H,false);
    camera.aspect=W/H;camera.fov=2*Math.atan(tanHalf())/RAD;
    var oy=Math.round(H*(W<=760?.12:.07));camera.setViewOffset(W,H,0,oy,W,H);camera.updateProjectionMatrix();
    if(rt){rt.setSize(Math.round(W*DPR),Math.round(H*DPR));postMat.uniforms.uPx.value.set(1/(W*DPR),1/(H*DPR))}
    SH.uRes.value.set(W*DPR,H*DPR);
    zone=null;
    if(started&&!userCam&&!st.sel&&!st.poi&&!playing){goal=viewFor(st.year);cam=copy(goal);fly=null}
    clampView(goal);if(!fly)clampView(cam);invalidate();
  }
  function flyTo(v,ms){
    v=clampView(copy(v));var da=v.az-cam.az;da=((da+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;v.az=cam.az+da;
    goal=copy(v);if(CALM||!ms){cam=copy(v);fly=null}else fly={a:copy(cam),b:v,t:0,ms:ms};invalidate();
  }
  /* ── 화면에서 비어 있는 자리 ──
     위 조작부, 왼쪽 아래 큰 연도와 글, 아래 연도 자, 카드를 뺀 곳. 새 건물과 고른 건물은 이 안에 이름표와 함께 보여야 한다 */
  function rectOf(q){var el=typeof q==='string'?$(q,stage):q;if(!el||el.hidden)return null;var r=el.getBoundingClientRect(),s=stage.getBoundingClientRect(),c=getComputedStyle(el);
    return r.width&&r.height&&c.visibility!=='hidden'&&c.display!=='none'?[r.left-s.left,r.top-s.top,r.right-s.left,r.bottom-s.top]:null}
  function safe(){
    var top=0,a,ru=rectOf('.ruler'),bot=(ru?ru[1]:H)-10,info=null,blocked=[],wide=W>760;
    ['.cm-tools','.cm-head'].forEach(function(q){a=rectOf(q);if(a)top=Math.max(top,a[3])});
    a=rectOf('.cm-say')||rectOf('.cm-ask');if(a&&wide){top=Math.max(top,a[3]);blocked.push(a)}
    ['.cm-info .yr','.cm-fact','.cm-new'].forEach(function(q){a=rectOf(q);if(a&&a[2]-a[0]>4)info=info?[Math.min(info[0],a[0]),Math.min(info[1],a[1]),Math.max(info[2],a[2]),Math.max(info[3],a[3])]:a});
    var src=rectOf('.cm-src'),zm=rectOf('.cm-zoom'),cd=rectOf('.cm-card')||rectOf('.cm-narr'),pad=wide?24:14,x1=W-pad,y1=bot;top+=8;
    if(info)blocked.push(info);if(src)blocked.push(src);if(zm)blocked.push(zm);
    if(cd){blocked.push(cd);if(wide)x1=cd[0]-pad;else y1=cd[1]-12}
    /* 가장 넓은 빈 네모: 글 덩어리 위쪽 띠와 그 오른쪽 가운데 넓은 쪽 */
    var A=[pad,top,x1,info&&!(!wide&&cd)?Math.min(y1,info[1]-12):y1],Bx=info?[info[2]+24,top,x1-(zm?64:0),Math.min(y1,(src?src[1]:y1)-10)]:null;
    function ar(r){return Math.max(0,r[2]-r[0])*Math.max(0,r[3]-r[1])}
    return {R:Bx&&ar(Bx)>ar(A)?Bx:A,A:A,B:Bx,blocked:blocked,top:top,bot:y1,x0:pad,x1:x1};
  }
  /* v로 보았을 때의 값을 얻는다. 카메라는 그대로 둔다 */
  function withView(v,fn){var keep=cam;cam=v;place();var r=fn();cam=keep;place();return r}
  function box(S){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;S.forEach(function(b){b.key.forEach(function(k){var s=project(k[0],k[1],k[2]);if(!s)return;if(s[0]<x0)x0=s[0];if(s[0]>x1)x1=s[0];if(s[1]-k[3]<y0)y0=s[1]-k[3];if(s[1]>y1)y1=s[1]})});return [x0,y0,x1,y1]}
  /* 건물들이 v에서 빈 자리 안에 이름표와 함께 다 보이는가 */
  function seen(S,v,s){
    s=s||safe();
    return withView(v,function(){
      /* 이름표가 가까이 모이면 위로 쌓이므로 그만큼 자리를 더 본다 */
      var an=S.map(function(b){var k=b.key[b.key.length-1];return project(k[0],k[1],k[2])||[-9999,-9999]});
      return S.every(function(b,i){var bx=box([b]),n=0;an.forEach(function(q,j){if(j!==i&&Math.abs(q[0]-an[i][0])<150&&Math.abs(q[1]-an[i][1])<96)n++});bx[1]-=n*27;
      return bx[0]>=s.x0&&bx[2]<=s.x1&&bx[1]>=s.top-2&&bx[3]<=s.bot&&!s.blocked.some(function(r){return bx[0]<r[2]&&bx[2]>r[0]&&bx[1]<r[3]&&bx[3]>r[1]})})});
  }
  function panV(v,dx,dy){var mpp=2*v.d*tanHalf()/H,k=mpp/Math.sin(v.el);v.x-=Math.cos(v.az)*dx*mpp;v.y-=Math.sin(v.az)*dx*mpp;v.x+=-Math.sin(v.az)*dy*k;v.y+=Math.cos(v.az)*dy*k}
  /* 건물들이 네모 R 안에 들어오게 v를 고친다. 넘치면 물러나고, 벗어난 만큼만 옮긴다(center면 가운데로) */
  function frame(S,v,R,center){
    var rw=Math.max(40,R[2]-R[0]),rh=Math.max(40,R[3]-R[1]),it,far=dMax();
    for(it=0;it<9;it++){
      var bx=withView(v,function(){return box(S)}),k=Math.max((bx[2]-bx[0])/rw,(bx[3]-bx[1])/rh);
      if(k>1.001&&v.d<far-1){v.d=Math.min(far,v.d*k*1.04);continue}
      var dx=center||bx[2]-bx[0]>rw?(R[0]+R[2]-bx[0]-bx[2])/2:bx[0]<R[0]?R[0]-bx[0]:bx[2]>R[2]?R[2]-bx[2]:0,
          dy=center||bx[3]-bx[1]>rh?(R[1]+R[3]-bx[1]-bx[3])/2:bx[1]<R[1]?R[1]-bx[1]:bx[3]>R[3]?R[3]-bx[3]:0;
      if(Math.abs(dx)<1.5&&Math.abs(dy)<1.5)break;
      panV(v,dx,dy);
    }
    return v;
  }
  function near(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.d-b.d)<2&&Math.abs(a.az-b.az)<.01&&Math.abs(a.el-b.el)<.01}
  /* 건물들이 v0에서 빈 자리 밖에 있으면, 가장 덜 움직여서 저마다 빈 자리 안에 들어오게 한 시점을 돌려준다.
     먼저 옮겨 보고(화면의 4분의 1까지), 안 되면 조금 물러나서 다시 찾는다 */
  var PANS=[];
  (function(){var i,j;for(i=-14;i<=14;i++)for(j=-14;j<=14;j++)PANS.push([i*.03,j*.03,Math.hypot(i,j)*.03]);PANS.sort(function(a,b){return a[2]-b[2]})})();
  function nudge(S,v0){
    if(!S.length||seen(S,v0))return copy(v0);
    var s=safe(),d,n,v,far=dMax(),lim;
    for(lim=.25;lim<.5;lim+=.2)for(d=v0.d;d<=far*1.001;d*=1.06)for(n=0;n<PANS.length&&PANS[n][2]<=lim;n++){
      v=copy(v0);v.d=d;panV(v,PANS[n][0]*W,PANS[n][1]*H);clampView(v);if(seen(S,v,s))return v}
    return clampView(frame(S,copy(v0),s.R,true));
  }
  /* 건물이 몇 동뿐인 초기의 시점: 그 건물들 가까이에서 본다. 캠퍼스가 자라 처음 시점만큼 물러나야 하면 null */
  function closeFit(y){
    var h=homeView(),S=B.filter(function(b){return up(b,y)}),v=copy(h);
    if(y>=PHOTO||!S.length||S.length>B.length*.6)return null;
    v.d=Math.max(dMin(false),h.d*.5);v.x=0;v.y=0;S.forEach(function(b){v.x+=b.d.label[0]/S.length;v.y+=b.d.label[1]/S.length});
    clampView(frame(S,v,safe().R,true));
    var s=safe();return v.d<h.d*.93&&S.every(function(b){return seen([b],v,s)})&&seen(BY[y]||[],v,s)?v:null;
  }
  /* 그해에 처음 들어왔을 때의 시점 */
  function viewFor(y){return closeFit(y)||(y>=PHOTO?clampView(homeView()):nudge(BY[y]||[],clampView(homeView())))}
  var playHome=false,started=false;
  /* 연도가 바뀌었을 때. 손으로 시점을 옮겼거나 건물을 골라 둔 동안에는 건드리지 않는다.
     초기에는 건물들 가까이에서 보다가 캠퍼스가 자라는 만큼 물러난다. 그 뒤로는 그해 새 건물이 이미 빈 자리 안에 보이면
     움직이지 않고(해마다 흔들리지 않게), 안 보일 때만 가장 덜 움직여서 화면에 들인다. true를 돌려주면 시점을 옮긴 것 */
  function goYear(){
    if(userCam||st.sel||st.poi)return false;
    var y=st.year,nw=BY[y]||[],h=clampView(homeView()),v;
    if(y>=PHOTO)v=h;
    else if(playing&&(!nw.length||seen(nw,goal)))return false;
    else v=closeFit(y)||nudge(nw,goal.d>=h.d*.93?goal:h);
    if(near(v,goal))return false;
    flyTo(v,playing?(y>=PHOTO?1900:1300):850);return true;
  }
  function flyB(b){
    var d=b.d,dist=Math.max(dMin(photoOn()&&photoReady),Math.min(dMax(),b.size*4.2+b.hh*3)),s=safe(),R=s.R.slice();
    if(W<=760){R=[s.x0,s.top,s.x1,s.bot]}      /* 휴대폰: 카드가 뜨면 조작부를 접고, 남는 창 가운데에 건물을 둔다 */
    var v={x:d.label[0],y:d.label[1],az:goal.az,el:Math.min(goal.el,46*RAD),d:dist};
    frame([b],v,R,true);flyTo(v,1100);
  }

  /* ── 끌기, 휠, 두 손가락, 키보드 ── */
  var ptr={},np=0,down=null,pinch=null;
  function user(){fly=null;userCam=true}
  cv.addEventListener('pointerdown',function(e){
    cv.setPointerCapture(e.pointerId);ptr[e.pointerId]={x:e.clientX,y:e.clientY};np=Object.keys(ptr).length;
    if(np===1)down={x:e.clientX,y:e.clientY,t:performance.now(),moved:false,pan:e.button===2||e.shiftKey};
    if(np===2){var k=Object.keys(ptr),a=ptr[k[0]],b=ptr[k[1]];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,an:Math.atan2(b.y-a.y,b.x-a.x)};if(down)down.moved=true}
    cv.classList.add('drag');
  });
  cv.addEventListener('pointermove',function(e){
    var p=ptr[e.pointerId];
    if(!p){if(e.pointerType==='mouse')hoverAt(e);return}
    var dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(np===1&&down){
      if(!down.moved&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<5)return;
      if(!down.moved){down.moved=true;user();goal=copy(cam)}
      if(down.pan)pan(dx,dy);else{goal.az-=dx*.0052;goal.el+=dy*.0042}
      clampView(goal);invalidate();
    }else if(np===2&&pinch){
      var k=Object.keys(ptr),a=ptr[k[0]],b=ptr[k[1]],d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2,an=Math.atan2(b.y-a.y,b.x-a.x);
      user();goal.d*=pinch.d/Math.max(1,d);lim(goal.d);pan(cx-pinch.cx,cy-pinch.cy);
      var da=an-pinch.an;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;goal.az+=da;
      pinch.d=d;pinch.cx=cx;pinch.cy=cy;pinch.an=an;clampView(goal);invalidate();
    }
  });
  function endPtr(e){
    if(!ptr[e.pointerId])return;delete ptr[e.pointerId];np=Object.keys(ptr).length;
    if(np<2)pinch=null;
    if(np===0){cv.classList.remove('drag');
      if(down&&!down.moved&&e.type==='pointerup'&&e.button===0&&performance.now()-down.t<600){var b=pickPoi(e.clientX,e.clientY)||pick(e.clientX,e.clientY);stop();select(b||null,{force:false})}
      down=null}
    else if(np===1){var k=Object.keys(ptr)[0];down={x:ptr[k].x,y:ptr[k].y,t:0,moved:true,pan:false}}
  }
  cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
  cv.addEventListener('contextmenu',function(e){e.preventDefault()});
  cv.addEventListener('wheel',function(e){e.preventDefault();user();goal.d*=Math.exp(Math.max(-80,Math.min(80,e.deltaY))*(e.ctrlKey?.012:.0016));lim(goal.d);clampView(goal);invalidate()},{passive:false});
  cv.addEventListener('pointerleave',function(){setHover(null)});
  function pan(dx,dy){
    var mpp=2*goal.d*tanHalf()/H,rx=Math.cos(goal.az),ry=Math.sin(goal.az),fx=-Math.sin(goal.az),fy=Math.cos(goal.az),k=mpp/Math.sin(goal.el);
    goal.x-=rx*dx*mpp;goal.y-=ry*dx*mpp;goal.x+=fx*dy*k;goal.y+=fy*dy*k;
  }
  cv.addEventListener('keydown',function(e){
    var k=e.key,s=e.shiftKey,hit=true;if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(k==='ArrowLeft')s?pan(60,0):goal.az+=.14;else if(k==='ArrowRight')s?pan(-60,0):goal.az-=.14;
    else if(k==='ArrowUp')s?pan(0,60):goal.el+=.07;else if(k==='ArrowDown')s?pan(0,-60):goal.el-=.07;
    else if(k==='+'||k==='='){goal.d*=.8;lim(goal.d)}else if(k==='-'||k==='_')goal.d*=1.25;else if(k==='Home'||k==='0'){home();e.preventDefault();return}else hit=false;
    if(hit){e.preventDefault();user();clampView(goal);invalidate()}
  });
  function lim(want){if(photoOn()&&photoReady&&dMin(true)>231&&want<dMin(true)-2)brief('항공사진은 여기까지 확대됩니다. 더 가까이는 모형 바탕에서 봅니다.')}
  function home(){userCam=false;flyTo(st.sel||st.poi?homeView():viewFor(st.year),900)}
  function zoom(f){user();goal.d*=f;lim(goal.d);clampView(goal);invalidate()}

  /* ── 건물 고르기 ── */
  var ray=new T.Raycaster(),ndc=new T.Vector2();
  function pick(cx,cy){
    var r=cv.getBoundingClientRect();ndc.set((cx-r.left)/r.width*2-1,1-(cy-r.top)/r.height*2);ray.setFromCamera(ndc,camera);
    var h=ray.intersectObjects(meshes.filter(function(m){return m.userData.b.rise>.6}),false)[0];return h?h.object.userData.b:null;
  }
  /* 이야기가 있는 시설의 이름표. 이름표는 눌림을 받지 않는 층이라 자리로 가린다(끌기는 그대로). 손가락으로도 눌리게 44px까지 넓혀 본다 */
  function pickPoi(cx,cy){
    var r=cv.getBoundingClientRect(),x=cx-r.left,y=cy-r.top,i,l,px,py;
    for(i=0;i<P.length;i++){l=labs['poi'+i];if(!P[i].story||!l||!l.w||l.el.style.display==='none')continue;
      px=Math.max(0,44-l.w)/2+3;py=Math.max(0,44-l.h)/2;if(x>=l.x-px&&x<=l.x+l.w+px&&y>=l.y-py&&y<=l.y+l.h+py)return P[i]}
    return null;
  }
  P.forEach(function(q){var x=q.p.p[0],y=q.p.p[1],r=q.p.kind==='water'?90:q.p.kind==='field'?80:40,h=hAt(x,y);
    q.key=[[x-r,y-r,h,0],[x+r,y-r,h,0],[x+r,y+r,h,0],[x-r,y+r,h,0],[x,y,h+3,0]];q.size=r*2.4;q.hh=3;q.baseY=h;q.top=3;q.rise=1});
  var hov=null,hovQ=null;
  function hoverAt(e){if(hovQ){hovQ=e;return}hovQ=e;requestAnimationFrame(function(){var ev=hovQ;hovQ=null;if(np)return;setHover(pickPoi(ev.clientX,ev.clientY)||pick(ev.clientX,ev.clientY))})}
  function setHover(b){if(hov===b)return;hov=b;B.forEach(function(x){x.hov=x===b?1:0});cv.classList.toggle('hit',!!b);invalidate()}

  /* ── 이름표 ── */
  var labBox=$('#cm-labels'),labs={},v3=new T.Vector3();
  function lab(key,html,cls){var l=labs[key];if(!l){l=labs[key]={el:document.createElement('span'),w:0,h:0,html:''};labBox.appendChild(l.el)}
    if(l.html!==html){l.el.innerHTML=html;l.html=html;l.w=0}l.el.className='cm-l '+cls;return l}
  var zone=null;
  function zones(){
    if(zone)return zone;var s=stage.getBoundingClientRect();zone=[];
    ['.cm-info .yr','.cm-fact','.cm-new','.cm-tools','.cm-head','.cm-say','.cm-ask','.cm-card','.cm-narr','.cm-zoom','.cm-src'].forEach(function(q){var r=rectOf(q);if(r)zone.push([r[0]-6,r[1]-4,r[2]-r[0]+12,r[3]-r[1]+8])});
    return zone;
  }
  function project(x,y,h){v3.set(x,h,-y).project(camera);return v3.z>1?null:[(v3.x+1)/2*W,(1-v3.y)/2*H]}
  function layout(){
    var want=[],used={},placed=[],y=st.year,k;
    function add(b,cls){if(used[b.d.code]||b.rise<.5)return;used[b.d.code]=1;want.push({key:b.d.code,html:esc(b.d.name)+(b.year?'<i>'+b.year+'</i>':''),cls:cls,x:b.d.label[0],y:b.d.label[1],h:b.baseY+b.top+1.5,stem:14})}
    if(st.sel)add(st.sel,'sel');if(hov&&!hov.poi)add(hov,'hov');
    var tb=nowTold();if(tb)add(tb,'new tell');      /* 지금 이야기하는 건물 */
    (BY[y]||[]).forEach(function(b){add(b,'new')});
    P.forEach(function(q,i){var p=q.p;want.push({key:'poi'+i,html:esc(p.name),cls:'poi'+(q.story?' has':'')+(st.poi===q?' sel':hov===q?' hov':''),x:p.p[0],y:p.p[1],h:hAt(p.p[0],p.p[1])+3,stem:0,poi:1})});
    /* 가까이 당기면 화면 안 건물의 이름이 작게 뜬다. 큰 건물부터 놓고 겹치면 건너뛴다 */
    var nm=0,NM=W<=760?5:8;
    if(cam.d<homeD()*.72)BIG.forEach(function(b){if(used[b.d.code]||b.rise<.5)return;used[b.d.code]=1;
      want.push({key:b.d.code,html:esc(b.d.name),cls:'nm',x:b.d.label[0],y:b.d.label[1],h:b.baseY+b.top+.5,stem:0,nm:1})});
    var seen={};
    zones().forEach(function(z){placed.push(z)});
    want.forEach(function(w){
      var s=project(w.x,w.y,w.h),l=lab(w.key,w.html,w.cls);seen[w.key]=1;
      if(!s||s[0]<8||s[0]>W-8||s[1]<70||s[1]>H-90||(w.nm&&nm>=NM)){l.el.style.display='none';return}
      l.el.style.display='';if(!l.w){l.w=l.el.offsetWidth;l.h=l.el.offsetHeight}
      var x0=s[0]-l.w/2,x=0,stem=w.stem,ok=false,yy,t,j,side=w.stem?[0,-(l.w/2-12),l.w/2-12]:[0];
      for(t=0;t<7&&!ok;t++){yy=s[1]-stem-l.h-t*(l.h+4)+(w.nm?l.h/2:0);for(j=0;j<side.length&&!ok;j++){x=Math.max(6,Math.min(W-l.w-6,x0+side[j]));
        ok=!placed.some(function(r){return x<r[0]+r[2]+4&&x+l.w+4>r[0]&&yy<r[1]+r[3]+3&&yy+l.h+3>r[1]})&&yy>64}if((w.poi||w.nm)&&!ok)break}
      if(!ok){l.el.style.display='none';return}
      if(w.nm)nm++;
      placed.push([x,yy,l.w,l.h]);l.x=x;l.y=yy;l.el.style.transform='translate('+Math.round(x)+'px,'+Math.round(yy)+'px)';l.el.style.setProperty('--stem',(s[1]-yy-l.h)+'px');
      if(w.stem)l.el.style.setProperty('--sx',(s[0]-x)+'px');
    });
    for(k in labs)if(!seen[k])labs[k].el.style.display='none';
  }

  /* ── 그리기: 바뀔 때만 ── */
  var raf=0,last=0,frames=0,rv=0,rvGoal=0,og=0,playing=false,playT=0,first=true;
  function invalidate(){if(!raf)raf=requestAnimationFrame(tick)}
  function ease3(t){return 1-Math.pow(1-t,3)}
  function smooth(t){return t*t*t*(t*(6*t-15)+10)}
  function dwell(y){return (BY[y]||[]).length?1.5:y===PHOTO?4.6:y===MAX?1.2:.22}
  function tick(now){
    raf=0;var dt=Math.max(0,Math.min(.05,last?(now-last)/1000:.016)),busy=false,k;last=now;
    /* 재생 */
    if(playing){playT-=dt;
      /* 이야기가 끝날 때까지 다음 해로 가지 않는다. 그동안 움직이는 것이 없으면 그리지도 않고, 끝나면 go()가 깨운다 */
      if(!telling()){busy=true;if(playT<=0){if(st.year>=MAX){stop(true)}else{playT=dwell(st.year+1);setYear(st.year+1,{})}}}}
    /* 카메라 */
    if(fly){fly.t=Math.min(1,fly.t+dt*1000/fly.ms);var e=fly.t<.5?4*fly.t*fly.t*fly.t:1-Math.pow(-2*fly.t+2,3)/2;for(k in fly.a)cam[k]=fly.a[k]+(fly.b[k]-fly.a[k])*e;if(fly.t>=1)fly=null;busy=true}
    else{var s=CALM?1:1-Math.exp(-dt/.085),far=0;for(k in cam){var df=goal[k]-cam[k];cam[k]+=df*s;far=Math.max(far,Math.abs(df)*(k==='az'||k==='el'?400:1))}if(far>.05)busy=true;else for(k in cam)cam[k]=goal[k]}
    place();
    /* 건물이 솟는다 */
    B.forEach(function(b){
      if(b.rise!==b.goal){var sp=b.goal>b.rise?dt/.9:-dt/.4;b.rise=Math.max(0,Math.min(1,b.rise+sp));if(Math.abs(b.rise-b.goal)<.001)b.rise=b.goal;busy=true}
      if(b.flash>0&&b.goal<1)b.flash=0;          /* 내려가는 건물에 남은 반짝임이 그리기를 붙잡지 않게 */
      if(b.flash>0){if(b.rise>=1&&b.year!==st.year)b.flash=Math.max(0,b.flash-dt/1.6);else if(b.rise>=1)b.flash=Math.max(.55,b.flash-dt/2.5);if(b.flash>0&&!(b.flash===.55&&b.year===st.year))busy=true}
      var r=ease3(b.rise);b.g.visible=b.rise>.002;b.g.position.y=b.baseY-(1-r)*(b.top+1);
      b.u.uNew.value=Math.max(b.flash,b.year===st.year&&st.year<MAX?.55:0);b.u.uSel.value=Math.max(b.sel,b.hov*.55);
      b.lu.uA.value=.6;b.ghost.visible=b.rise<.5&&rv<.98;
    });
    /* 사진이 번진다 */
    /* 사진이 번진다. 화면에 보이는 구간이 2.5초 안팎이 되게 고른 빠르기로 */
    if(rv!==rvGoal){var sp2=CALM?1:dt/(rvGoal>rv?3.6:1.5);rv=rvGoal>rv?Math.min(rvGoal,rv+sp2):Math.max(rvGoal,rv-sp2);busy=true}
    /* 캠퍼스 안(반지름 750m)을 지나는 동안은 천천히, 그 바깥은 빠르게 */
    SH.uReveal.value=(rv<.78?rv/.78*1000:1000+(rv-.78)/.22*700)/1700;
    /* 캠퍼스 밖은 사진이 캠퍼스를 다 덮은 뒤에 1.4초에 걸쳐 흑백으로 가라앉는다. 사진이 걷힐 때는 다 걷힌 뒤에 푼다 */
    var ogGoal=rvGoal>0?(rv>=.62?1:og):(rv<=0?0:og);
    if(og!==ogGoal){og=CALM?ogGoal:og<ogGoal?Math.min(ogGoal,og+dt/1.4):ogGoal;busy=true}
    SH.uOut.value=smooth(og);
    drawFoot();
    if(POST){postMat.uniforms.uBlur.value=(1.6+1.1*SH.uReveal.value)*DPR;postMat.uniforms.uVig.value=.42;postMat.uniforms.uGrain.value=.012+.014*SH.uReveal.value;
      renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(postScene,postCam)}
    else renderer.render(scene,camera);
    layout();frames++;
    if(first){first=false;TIME.first=performance.now()-TIME.t0;root.classList.add('cm-ready')}
    if(busy)invalidate();else last=0;
  }
  function sync(o){
    var want=photoOn()&&photoReady?1:0;rvGoal=want;if(CALM||o.snap){rv=want;og=want}
    clampView(goal);invalidate();
  }
  function setPlay(on,from){
    playing=on;
    if(on&&!from)userCam=false;             /* 멈춘 자리에서 잇기: 시점은 다음 새 건물이 안 보일 때만 옮긴다 */
    else if(on){userCam=false;playHome=false;var v=viewFor(from);v.az=homeView().az;flyTo(v,1300);playT=dwell(from)+1.1;if(from<PHOTO){rv=0;rvGoal=0}}
    invalidate();
  }

  new ResizeObserver(resize).observe(stage);
  W=stage.clientWidth||1;H=stage.clientHeight||1;cam=clampView(homeView());goal=copy(cam);resize();
  cam=viewFor(st.year);goal=copy(cam);started=true;invalidate();
  return {sync:sync,fly:flyB,home:home,zoom:zoom,play:setPlay,
    go:function(){playT=Math.min(playT,.1);invalidate()},glow:function(b){if(!CALM){b.flash=1;invalidate()}},
    invalidate:invalidate,rezone:function(){zone=null;invalidate()},
    year:function(){var m=goYear();if(m&&playing)playT+=.9},atLimit:function(){return photoOn()&&photoReady&&goal.d<=dMin(true)+1&&dMin(true)>231},
    /* 시험용: 한 프레임을 그려 그림으로 돌려준다 */
    test:{shot:function(type){tick(performance.now());return cv.toDataURL(type||'image/jpeg',.93)},frames:function(){return frames},cam:function(v){if(v){for(var k in v)goal[k]=v[k];cam=copy(goal);fly=null;userCam=true;invalidate()}return copy(cam)},
      settle:function(){B.forEach(function(b){b.rise=b.goal;b.flash=0});rv=rvGoal;og=rvGoal;invalidate()},reveal:function(v){rv=rvGoal=v;og=v>=1?1:0;invalidate()},gray:function(v){if(v!=null){og=v;SH.uOut.value=smooth(og);invalidate()}return og},
      view:function(y){return viewFor(y)},safe:safe,slopes:slopeStat,padPairs:function(){return PAIRS.map(function(q){return [q[0].n,q[1].n,Math.round(q[0].h*10)/10,Math.round(q[1].h*10)/10,Math.round(q[2]*10)/10,Math.round((q[0].h-q[0].m)*10)/10,Math.round((q[1].h-q[1].m)*10)/10]})},pads:function(){return B.map(function(b){return [b.d.code,b.pads.map(function(p){return [Math.round(p.h*10)/10,Math.round(p.lo*10)/10,Math.round(p.hi*10)/10,Math.round(p.area)]})]})},
      /* 그해 새 건물이 빈 자리 안에 이름표와 함께 보이는지: [이름, 건물이 다 보임, 이름표가 뜸] */
      fresh:function(live){if(!live){zone=null;tick(performance.now())}var s=safe();return (BY[st.year]||[]).map(function(b){var l=labs[b.d.code],r=l&&l.el.style.display!=='none'?rectOf(l.el):null;
        return [b.d.name,seen([b],cam)?1:0,r&&r[0]>=0&&r[2]<=W&&r[1]>=s.top-50&&r[3]<=s.bot&&!s.blocked.some(function(q){return r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]})?1:0]})},
      covered:function(v){var k,o=[];for(k in v)goal[k]=v[k];cam=copy(goal);place();zone=null;var z=zones().slice(0,3);
        B.forEach(function(b){var hit=0;b.d.parts.forEach(function(r){r.forEach(function(p){[0,b.top].forEach(function(h){var s=project(p[0],p[1],b.baseY+h);if(s&&z.some(function(q){return s[0]>q[0]&&s[0]<q[0]+q[2]&&s[1]>q[1]&&s[1]<q[1]+q[3]}))hit=1})})});if(hit)o.push(b.d.name+(b.year||''))});return o},ready:function(){return photoReady},flying:function(){return !!fly},busy:function(){return !!raf},limits:function(){return {dMin:dMin(true),dMinModel:dMin(false),dMax:dMax(),home:homeD(),mpp:2*cam.d*tanHalf()/H,texm:TEXM,step:STEP}},post:POST,dpr:DPR}};
}

/* 처음 들어왔을 때 한 번, 연도 자 위에 쓰는 법을 띄운다 */
function hint(){
  var k='sch-campus-hint',el=$('#cm-hint');if(!el||!V)return;
  try{if(localStorage.getItem(k))return;localStorage.setItem(k,'1')}catch(e){}
  var pc=(st.year-MIN)/(MAX-MIN)*100;if(pc>50)el.style.right=(100-pc)+'%';else el.style.left=pc+'%';
  el.hidden=false;var done=false,off=function(){if(done)return;done=true;el.hidden=true};
  ruler.addEventListener('pointerdown',off,{once:true});ruler.addEventListener('keydown',off,{once:true});setTimeout(off,9000);
}

/* ══════════ 시작 ══════════ */
function fallback(){
  root.classList.add('cm-no3d');var im=$('#cm-still');im.src=im.dataset.src;im.hidden=false;
  say.textContent='이 기기에서는 3D 지도를 열 수 없어 미리 찍어 둔 그림을 보여 드립니다. 건물 정보는 「건물 33동 목록」에서 볼 수 있습니다.';
}
(function start(){
  var into=U.param('in'),y,b=find(U.param('b')),v=U.param('view');
  st.entry=entryYear(into);y=hashYear()||st.entry;
  st.year=y||MAX;if(v==='model')st.want=false;
  if(b&&!b.poi&&!y&&!up(b,st.year))st.year=b.year||MAX;       /* 주소에 연도가 있으면 그 연도가 먼저다(건물이 아직 없던 해라도) */
  B.forEach(function(x){x.goal=up(x,st.year)?1:0;x.rise=x.goal});
  paint();
  if(can3d()){try{V=make3d()}catch(e){V=null;if(window.console)console.warn('3D 지도를 열지 못했습니다',e)}}
  paint();
  if(!V)fallback();else V.sync({snap:false});
  if(b)select(b,{force:true,keep:true});
  if(into&&!st.entry){if(st.sel||st.poi)brief(ASK);else askOn(into.slice(0,4),ASK)}   /* 주소의 입학한 해가 범위 밖이면 안내 한 줄 */
  hint();
  window.__campus={state:st,time:TIME,test:V&&V.test,setYear:setYear,setView:setView,select:function(n){select(find(n),{force:true})},play:play,stop:stop,narr:nar};
})();
})();
