/* 모든 화면이 함께 쓰는 틀과 도우미. 쓰는 법은 _제작/자료구조.md */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var S=window.SCH,U=window.U={$:$,$$:$$},root=document.documentElement;
root.classList.add('js');
U.esc=function(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
U.calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
U.param=function(n){try{return new URLSearchParams(location.search).get(n)||''}catch(e){return ''}};
/* 주소 값으로 자료를 찾을 때는 꼭 이것으로. constructor 같은 이름이 딸려 오지 않는다 */
U.own=function(o,k){return o&&Object.prototype.hasOwnProperty.call(o,k)?o[k]:undefined};
var enc=encodeURIComponent,own=U.own;
/* 연결 주소 */
U.to={
  story:function(no){return 'story.html?no='+no},
  leader:function(id){return 'leader.html?id='+id},
  record:function(id){return 'record.html?id='+id},
  year:function(y){return 'history.html#'+y},
  archive:function(q,type){var a=[];if(q)a.push('q='+enc(q));if(type)a.push('type='+enc(type));return 'archive.html'+(a.length?'?'+a.join('&'):'')},
  search:function(q){return 'search.html'+(q?'?q='+enc(q):'')},   /* 통합검색 */
  rec:function(id){return 'archive.html?rec='+enc(id)},   /* 기록관 위에 자료 팝업을 연 채로 */
  perf:function(v){return 'archive.html?perf='+enc(v)},
  place:function(v){return 'archive.html?place='+enc(v)},
  who:function(v){return 'archive.html?who='+enc(v)},
  org:function(y){return 'orgs.html#'+y}
};

/* ---------- 머리글, 전체 메뉴, 검색 창, 꼬리글 ---------- */
U.menu=[
 ['순천향 50년',[['건학이념과 설립','soon.html?m=founding'],['50개 이야기','stories.html'],['연혁','history.html'],['학과와 조직','orgs.html'],['교육·연구·봉사','soon.html?m=edu']]],
 ['순천향사람들',[['순천향을 이끈 사람들','leaders.html'],['순천향을 빛낸 사람들','soon.html?m=shine'],['학생생활','soon.html?m=life']]],
 ['캠퍼스 역사투어',[['캠퍼스 지도','soon.html?m=map'],['과거와 현재','soon.html?m=thennow']]],
 ['순천향기록관',[['통합검색','search.html'],['기록관 자료 전체','archive.html'],['사진',U.to.archive('','사진')],['영상·음성',U.to.archive('','영상·음성')],['간행물·문서',U.to.archive('','간행물,문서')],['사료 기증','home.html#give']]],
 ['50주년 기념',[['인사말·축사','soon.html?m=greeting'],['축하 메시지','home.html#message'],['기념사업과 비전','soon.html?m=vision'],['50년사 ebook','home.html#ebook']]]
];
/* 낭독용 알림 자리. 늘 놓여 있고 글만 바뀐다. 창이 열리면 창 밖은 읽히지 않으므로 창마다 하나씩 둔다 */
function live(p){return $$('.live',p).filter(function(x){return x.parentNode===p})[0]||p.appendChild(el('<p class="vh live" role="status"></p>'))}
function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstElementChild}
function frame(){
  var b=document.body,main=$('main'),here=location.pathname.split('/').pop()||'home.html',cur=b.dataset.menu||'';
  $$('.top,.foot,#menu,#search').forEach(function(x){x.remove()});
  function dec(u){try{return decodeURIComponent(u)}catch(e){return u}}
  var at=dec(here+location.search),hit=U.menu.some(function(g){return g[1].some(function(m){return dec(m[1])===at})});   /* 메뉴에 없는 주소 값이면 그 화면의 줄로(search.html?q=…는 「통합검색」) */
  function isCur(m){return cur?m[0]===cur:dec(m[1])===(hit?at:here)}
  if(!$('.skip'))b.insertBefore(el('<a class="skip" href="#main">본문으로 건너뛰기</a>'),b.firstChild);
  var top=el('<header class="top"><a class="brand" href="home.html"><span class="brand-l"><img src="img/logo_wordmark_blue.webp" width="1000" height="147" alt="순천향대학교"></span><span class="brand-t"><i>50주년</i> <i>디지털 역사관</i></span></a><div class="top-r"><button type="button" data-open="search" aria-haspopup="dialog">검색</button><button type="button" data-open="menu" aria-haspopup="dialog">메뉴</button></div></header>');
  $$('.skip').pop().after(top);
  var foot=el('<footer class="foot"><ul aria-label="이용 안내"><li><a href="guide.html#service">서비스 소개</a></li><li><a href="guide.html#terms">이용 조건</a></li><li><a href="guide.html#copyright">저작권</a></li><li><a href="guide.html#contact">문의</a></li><li><a href="guide.html#help">도움말·FAQ</a></li><li><a href="soon.html?m=privacy"><b>개인정보 처리방침</b></a></li></ul><address>순천향대학교, 충남 아산시 순천향로 22</address></footer>');
  main?main.after(foot):b.appendChild(foot);
  b.appendChild(el('<dialog class="menu" id="menu" aria-label="전체 메뉴"><div class="dlg-bar"><button type="button" data-close>닫기</button></div><nav aria-label="전체 메뉴"><ul class="menu-list">'+U.menu.map(function(g){return '<li><h2 class="menu-top">'+g[0]+'</h2><ul>'+g[1].map(function(m){return '<li><a href="'+m[1]+'"'+(isCur(m)?' aria-current="page"':'')+'>'+m[0]+'</a></li>'}).join('')+'</ul></li>'}).join('')+'</ul></nav></dialog>'));
  b.appendChild(el('<dialog class="search" id="search" aria-label="통합검색"><div class="dlg-bar"><button type="button" data-close>닫기</button></div><form class="search-f" role="search" action="search.html"><label for="q">이야기, 연혁, 인물, 기록관 자료에서 찾기</label><input id="q" name="q" type="search" autocomplete="off" placeholder="예: 도서관"><p class="search-n" role="status"></p><p class="search-go"><button type="submit" class="btn">찾기</button></p></form><div class="search-w"><p>이런 낱말로 찾아보세요</p><ul>'+['입학식','도서관','서석조','순천향병원','정문'].map(function(w){return '<li><a href="'+U.to.search(w)+'">'+w+'</a></li>'}).join('')+'</ul></div></dialog>'));
  b.appendChild(el('<p class="toast" aria-hidden="true" popover="manual"></p>'));live(b);
}

/* 창 열고 닫기: 누르는 것에 data-open="창 id", 닫는 단추에 data-close. 창 바깥을 누르면 닫히고, 창 안쪽 여백은 닫지 않는다 */
U.open=function(id){var d=document.getElementById(id);if(!d||d.open)return;$$('dialog[open]').forEach(function(o){o.close()});live(d);d.showModal();root.style.overflow='hidden';return d};
document.addEventListener('close',function(){if(!$('dialog[open]'))root.style.overflow=''},true);
function outside(d,e){var r=d.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom}
var downOut=false;   /* 창 안에서 끌다가 바깥에서 놓은 것은 누른 것으로 치지 않는다 */
document.addEventListener('pointerdown',function(e){downOut=e.target.nodeName==='DIALOG'&&outside(e.target,e)},true);
document.addEventListener('click',function(e){
  var t=e.target,d=t.closest('dialog');
  if(d&&(t.closest('[data-close]')||t===d&&downOut&&outside(d,e))){d.close();return}
  var o=t.closest('[data-open]');
  if(o){U.open(o.dataset.open);if(o.dataset.open==='search'){$('#q').focus();$('#q').select();tell()}return}
  var s=t.closest('[data-share]');if(s){U.share();return}
  var a=t.closest('dialog a[href]');if(a&&a.target!=='_blank')a.closest('dialog').close();
});
/* 머리글 검색 창: 적는 동안 종류별 건수를 알린다 */
function tell(){var k=$('#q').value.trim(),f=k&&U.searchAll(k);$('.search-n').textContent=!k?'이야기, 연혁, 인물, 기록관 자료를 함께 찾습니다.':f.total?'‘'+k+'’ '+[['이야기',f.stories,'편'],['연혁',f.events,'건'],['인물',f.people,'명'],['자료',f.records,'건']].filter(function(x){return x[1].length}).map(function(x){return x[0]+' '+x[1].length+x[2]}).join(', '):'‘'+k+'’에 맞는 내용이 없습니다. 다른 낱말을 넣어 보세요.'}

/* 알림, 복사, 공유 */
var tt;
U.toast=function(m){var t=$('.toast'),v=live($('dialog[open]')||document.body);v.textContent='';setTimeout(function(){v.textContent=m},60);if(t.showPopover){try{t.hidePopover()}catch(e){}try{t.showPopover()}catch(e){}}t.textContent=m;requestAnimationFrame(function(){t.classList.add('on')});clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on');setTimeout(function(){try{t.hidePopover()}catch(e){}},300)},2600)};
U.copy=function(text,msg){
  function old(){var a=document.createElement('textarea');a.value=text;a.style.cssText='position:fixed;opacity:0';(document.querySelector('dialog[open]')||document.body).appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();U.toast(ok?msg:'복사하지 못했습니다. 필요한 글이나 주소를 직접 선택해 복사해 주세요.')}
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(function(){U.toast(msg)},old);else old();
};
/* 내 컴퓨터에서 연 화면(file:)의 주소는 남에게 보내도 열리지 않으므로 복사하지 않는다 */
U.share=function(url){if(location.protocol==='file:')U.toast('웹에 올린 뒤 주소를 복사할 수 있습니다.');else U.copy(url||location.href,'주소를 복사했습니다.')};

/* ---------- 자료 찾기 ---------- */
U.by={};S.events.forEach(function(e){var y=+e[1].slice(0,4);(U.by[y]=U.by[y]||[]).push(e)});
U.md=function(d){return d.split('.').slice(1).join('.')};
U.eraOf=function(y){for(var i=S.eras.length-1;i>0;i--)if(+y>=S.eras[i][1])return i;return 0};
U.era=function(i){var e=S.eras[i],x=S.eraInfo[i];return e&&{i:+i,name:e[0],from:e[1],to:e[2],range:x.range,line:x.line,photo:x.photo}};
var evs=S.events.map(function(e){var x=S.eventInfo[e[0]]||{},y=+e[1].slice(0,4);return {id:e[0],date:e[1],year:y,md:U.md(e[1]),era:U.eraOf(y),title:x.title||e[2],text:e[2],cat:e[3],major:!!e[4],desc:x.desc||'',photo:x.photo||'',stories:x.stories||[],people:x.people||[],dept:x.dept||''}}),evBy={};
evs.forEach(function(e){evBy[e.id]=e});
U.event=function(id){return own(evBy,id)};
U.events=function(o){o=o||{};return evs.filter(function(e){return (o.era==null||e.era===+o.era)&&(!o.year||e.year===+o.year)&&(!o.cat||e.cat===o.cat)&&(!o.major||e.major)&&(!o.dept||e.dept)&&(!o.person||e.people.indexOf(o.person)>-1)})};
var stBy={};S.stories.forEach(function(s){stBy[s.no]=s});
U.story=function(no){return own(stBy,no)};
/* 놓는 순서대로. 시대를 고르면 사진 없는 이야기를 뒤로 보낸다 */
U.stories=function(o){o=o||{};var l=S.stories.filter(function(s){return o.era==null||s.era===+o.era}).sort(function(a,b){return a.order-b.order});return o.era==null?l:l.filter(function(s){return s.photo}).concat(l.filter(function(s){return !s.photo}))};
U.person=function(id){return own(S.people,id)};
U.leaders=function(role){return S.leaders[role].map(function(id){var p=S.people[id];return {id:id,name:p.name,photo:p.photo,terms:p.terms.filter(function(t){return t.role===role})}})};
/* 재임 기간의 연혁. 주요 사건, 이야기가 딸린 사건, 본인 취임을 고른다 */
U.tenureEvents=function(id,n){
  var p=U.person(id);if(!p)return [];
  if(p.during)return p.during.map(function(d){return {date:d[0],title:d[1],year:+d[0].slice(0,4),id:d[2]}});
  function near(d){var y=+d.slice(0,4),m=+d.slice(5)-1;return m?y+'.'+(m<10?'0':'')+m:(y-1)+'.12'}   /* 취임식이 재임 시작 바로 앞 달에 있는 경우 */
  var l=evs.filter(function(e){var m=e.date.slice(0,7),me=e.people.indexOf(id)>-1;return (me||e.major||e.stories.length)&&p.terms.some(function(t){return m>=(me?near(t.from):t.from)&&(t.to==='현재'||m<=t.to)})});
  n=n||8;if(l.length>n){var k=l.slice().sort(function(a,b){return w(b)-w(a)}).slice(0,n);l=l.filter(function(e){return k.indexOf(e)>-1})}
  function w(e){return (e.people.indexOf(id)>-1?4:0)+(e.major?2:0)+(e.stories.length?1:0)}
  return l;
};
var reBy={};S.records.forEach(function(r){['source','creator','license'].forEach(function(k){r[k]=r[k]||''});['terms','perf','stories','events'].forEach(function(k){r[k]=r[k]||[]});reBy[r.id]=r});
U.record=function(id){return own(reBy,id)};
U.when=function(r){return r.when||'시기 미상'};
U.decade=function(r){return r.decade?r.decade+'년대':'시기 미상'};
function has(l,v){return !v||!v.length||[].concat(v).some(function(x){return l.indexOf(x)>-1})}
/* ---------- 낱말 찾기 ----------
   띄어쓰기, 대소문자, 따옴표와 점을 가리지 않는다. 낱말을 띄어 쓰면 모두 들어 있는 것만 나온다.
   S.alias에서 한 묶음인 이름은 어느 이름으로 찾아도 함께 나온다(적은 그대로 맞은 것이 앞에 온다) */
var norm=U.norm=function(s){s=String(s==null?'':s);if(s.normalize)s=s.normalize('NFC');return s.toLowerCase().replace(/[\s‘’“”'"「」『』《》〈〉()\[\]·,.…~\-\/:&]+/g,'')};
var ALIAS=S.alias.map(function(g){return g.map(norm)}),NAMES=Object.keys(S.people).map(function(k){return S.people[k].name});
function forms(k){
  var o=[];ALIAS.forEach(function(g){if(g.indexOf(k)>-1)g.forEach(function(x){if(x!==k&&o.indexOf(x)<0)o.push(x)})});
  var n=k.replace(/(박사|교수|총장|이사장|학장|선생님|님)$/,'');if(n!==k&&NAMES.indexOf(n)>-1)o.push(n);   /* '서석조박사' */
  return o;
}
/* '1월'이 '11월'에 걸리지 않게, 숫자와 월·일로 된 낱말은 앞에 숫자가 없을 때만 */
function inc(h,k){var i=h.indexOf(k);if(!/^\d{1,2}(월|일)/.test(k))return i;while(i>0&&/\d/.test(h[i-1]))i=h.indexOf(k,i+1);return i}
/* 찾을 글 한 벌. t 제목, a 나머지 글, b 적은 그대로일 때만 견주는 글(소장처, 출처) */
function doc(o,t,a,b){return {o:o,t:norm(t),a:a.map(norm).join('|'),b:(b||[]).map(norm).join('|')}}
function hit(d,k){
  function at(x,w){var i=inc(d.t,x);return i===0?3*w:i>0?2*w:inc(d.a,x)>-1?w:0}
  var n=at(k,2);if(!n&&d.b&&ALIAS[0].indexOf(k)<0&&inc(d.b,k)>-1)n=1;   /* 대학 이름으로 찾을 때 소장처는 보지 않는다. 거의 모든 자료가 걸리고 옛 이름과 결과가 달라진다 */
  if(!n)forms(k).forEach(function(x){n=Math.max(n,at(x,.5))});
  return n;
}
function find(l,q){
  var ks=String(q||'').split(/\s+/).map(norm).filter(Boolean),all=norm(q);
  if(!ks.length)return /\S/.test(q||'')?[]:l.map(function(d){return d.o});
  return l.map(function(d,i){
    var n=hit(d,all);   /* 붙여 쓴 한 낱말로 먼저 */
    if(!n&&ks.length>1){var s=0;if(ks.every(function(k){var v=hit(d,k)||S.people[d.o.id]===d.o&&/^(박사|교수)$/.test(k)&&.1;s+=v;return v}))n=s/ks.length}
    return {o:d.o,n:n,i:i}}).filter(function(x){return x.n}).sort(function(a,b){return b.n-a.n||a.i-b.i}).map(function(x){return x.o});
}
function days(d){var p=d.split('.'),y=p[0]+'년';return [d,y+(p[1]?+p[1]+'월':'')+(p[2]?+p[2]+'일':''),p[1]?+p[1]+'월'+(p[2]?+p[2]+'일':''):'',tens(+p[0])]}
function tens(y){return y?Math.floor(y/10)*10+'년대':''}
function names(l){return l.map(function(id){return S.people[id]?S.people[id].name:''})}
var docs;
function index(){return docs||(docs={
  stories:U.stories().map(function(s){var b=S.storyBody[s.no],t=[];
    if(b){t.push(b.question,b.intro);t=t.concat(b.refs);b.sections.forEach(function(x){t.push(x.title);x.blocks.forEach(function(k){t.push(k.text,k.title,(k.lines||[]).join(' '));(k.items||[]).forEach(function(m){t.push(m.title)})})})}
    return doc(s,s.title,[s.line,s.when,s.year+'년',tens(s.year),U.era(s.era).name,s.cap?s.cap.title:''].concat(names(s.people),t,s.events.map(function(id){var e=evBy[id];return e.title+' '+e.desc})))}),
  events:evs.map(function(e){return doc(e,e.title,[e.text,e.desc,e.cat,U.era(e.era).name].concat(days(e.date),names(e.people)))}),
  people:S.peopleOrder.map(function(id){var p=S.people[id];return doc(p,p.name,[p.title,p.line].concat(p.terms.map(function(t){return t.no+t.role}),(p.bio||[]).map(function(b){return b[1]})))}),
  records:S.records.map(function(r){var y=/^\d{4}/.exec(r.date);return doc(r,r.title,[r.when,y&&!/개교|개원/.test(r.when)?y[0]+'년':'',r.decade?r.decade+'년대':'',r.type,r.kind,r.place,r.desc].concat(r.places,r.terms,r.perf,r.who,r.tags,r.card||[],r.lines||[]),[r.holder,r.source,r.creator])})
})}
/* 통합검색. {q, stories, events, people, records, total}. 자료는 기록관 검색(U.records)과 늘 같은 건수. 빈 낱말이면 모두 0건 */
U.searchAll=function(q){q=String(q||'').trim();var x=index(),o={q:q,total:0};['stories','events','people','records'].forEach(function(k){o[k]=norm(q)?find(x[k],q):[];o.total+=o[k].length});return o};
/* 기록관 자료 찾기: {q,type,decade,place,topic,perf,who}. 값은 하나 또는 배열 */
U.records=function(o){o=o||{};
  return find(index().records,o.q).filter(function(r){return has([r.type],o.type)&&has([U.decade(r)],o.decade)&&has(r.places,o.place)&&has(r.terms,o.topic)&&has(r.perf,o.perf)&&has(r.who,o.who)});
};

/* ---------- 자료 한 건에서 이어지는 곳 ----------
   이야기·연혁·인물이 이미 쓰고 있는 사진과 자료 값(who, places)에서 셈하고, 모자란 것만 자료의 stories, events로 더한다 */
var ORG={'순천향의과대학':'순천향의과대학','순천향병원':'순천향병원','부천병원':'순천향대학교 부천병원','천안 새병원':'순천향대학교 천안 새병원'};   /* 자료의 이름 → 「학과와 조직」의 이름 */
function recOf(k){var p=own(S.pics,k);return p&&p.rec||k}
function usedIn(no,id){var b=S.storyBody[no];return !!b&&(recOf(b.hero)===id||b.sections.some(function(x){return x.blocks.some(function(k){return k.rec===id||k.photo&&recOf(k.photo)===id||(k.items||[]).some(function(m){return recOf(m.photo)===id})})}))}
U.related=function(id){
  var r=U.record(id),o={stories:[],events:[],people:[],orgs:[],places:[],total:0};if(!r)return o;
  o.stories=U.stories().filter(function(s){return s.photo&&recOf(s.photo)===id||r.stories.indexOf(s.no)>-1||usedIn(s.no,id)});
  o.events=evs.filter(function(e){return e.photo&&recOf(e.photo)===id||r.events.indexOf(e.id)>-1});
  o.people=S.peopleOrder.map(U.person).filter(function(p){return r.who.indexOf(p.name)>-1||p.records.indexOf(id)>-1||p.portrait===id});
  /* 조직은 「학과와 조직」에 있으면 그해 줄로, 없으면 같은 이름의 다른 자료로. 갈 곳이 없으면 뺀다 */
  o.orgs=r.who.filter(function(w){return NAMES.indexOf(w)<0}).map(function(w){var g=S.orgs.filter(function(x){return x.name===ORG[w]})[0],n=U.records({who:w}).length;return g?{name:w,to:U.to.org(g.start),n:n}:n>1&&{name:w,to:U.to.who(w),n:n}}).filter(Boolean);
  o.places=r.places.map(function(w){var n=U.records({place:w}).length;return n>1&&{name:w,to:U.to.place(w),n:n}}).filter(Boolean);
  ['stories','events','people','orgs','places'].forEach(function(k){o.total+=o[k].length});
  return o;
};
/* 자료 정보 표에 놓을 줄. [이름, 값]의 배열이고 빈 값은 빠져 있다 */
U.info=function(r){return [['시기',U.when(r)],['유형',r.kind],['장소',r.place||r.places.join(', ')],['만든 사람',r.creator],['소장처',r.holder],['출처',r.source],['이용 조건',r.license]].filter(function(x){return x[1]})};
/* 출처 복사에 쓰는 한 줄 */
U.cite=function(r,url){return [/「/.test(r.title)?r.title:'「'+r.title+'」',r.when,r.holder,r.source,'순천향대학교 50주년 디지털 역사관',url].filter(Boolean).join(', ')};
/* 이야기 대표 사진의 이름과 날짜. show가 true면 카드와 상세에 text를 꼭 보인다. credit이 있으면 함께 보인다(CC BY-SA). 사진이 없으면 null */
U.caption=function(s){
  if(!s||!s.photo)return null;
  var r=U.record(recOf(s.photo)),c=s.cap||{},t=c.title||r.title,w=c.when||r.when;
  return {title:t,when:w,text:[t,w].filter(Boolean).join(', '),credit:c.credit||'',show:!!s.cap,record:r.id};
};
U.similar=function(id,n){var r=U.record(id);if(!r)return [];n=n||4;var first=(r.similar||[]).map(U.record);
  return first.concat(S.records.map(function(x,i){var c=function(a,b){return a.filter(function(v){return b.indexOf(v)>-1}).length};return {r:x,i:i,n:x===r||first.indexOf(x)>-1?0:c(x.places,r.places)*3+c(x.who,r.who)*3+c(x.tags,r.tags)*2+c(x.terms,r.terms)+(r.decade&&x.decade===r.decade?1:0)}}).filter(function(x){return x.n>0}).sort(function(a,b){return b.n-a.n||a.i-b.i}).map(function(x){return x.r})).slice(0,n)};

/* ---------- 사진 그리기 ---------- */
U.src=function(k,set,small){var p=own(S.pics,k);return 'img/'+(set||'m')+'/'+k+(small&&p&&p.s?'-s':'')+'.webp'};
/* o: set 'm'|'o', lit 불 켜기, color 올리면 원본 색, link 자료 상세로(또는 주소), ratio '3/2'처럼 자를 비율, sizes, alt, cls, eager */
U.photo=function(k,o){var p=own(S.pics,k);o=o||{};if(!p)return '';
  var set=o.set||'m',alt=o.alt==null?p.alt:o.alt,href=o.link===true?U.to.record(p.rec||k):o.link,r=href&&U.record(p.rec||k),st=(o.ratio?'aspect-ratio:'+o.ratio:'')+(!o.ratio&&p.max?'max-width:'+p.max+'px':'');
  var im='<img src="'+U.src(k,set)+'"'+(p.s?' srcset="'+U.src(k,set,1)+' '+Math.round(p.w>=p.h?800:800*p.w/p.h)+'w, '+U.src(k,set)+' '+p.w+'w" sizes="'+(o.sizes||'(max-width:760px) 100vw, 50vw')+'"':'')+' width="'+p.w+'" height="'+p.h+'" alt="'+U.esc(alt)+'"'+(o.eager?' fetchpriority="high"':' loading="lazy"')+' decoding="async"'+(o.ratio?' style="object-position:'+p.pos+'"':'')+'>';
  if(o.color&&set==='m')im+='<img class="ph-o" data-src="'+U.src(k,'o',1)+'" alt="" style="object-position:'+p.pos+'">';
  var c='ph'+(o.ratio?' cut':'')+(o.lit||o.color?' lit':'')+(o.cls?' '+o.cls:'');
  return href?'<a class="'+c+'" href="'+href+'"'+(r?' aria-label="'+U.esc(r.title)+', 자료 보기"':'')+(st?' style="'+st+'"':'')+'>'+im+'</a>':'<span class="'+c+'"'+(st?' style="'+st+'"':'')+'>'+im+'</span>';
};
U.portrait=function(id,o){var p=U.person(id);o=o||{};return p&&p.photo?'<span class="face lit'+(o.cls?' '+o.cls:'')+'"><img src="img/p/'+id+'.webp" alt="'+U.esc(o.alt==null?p.name:o.alt)+'" loading="lazy" decoding="async"></span>':'<span class="face none'+(o.cls?' '+o.cls:'')+'" role="img" aria-label="'+U.esc(p?p.name:'')+', 사진 없음"></span>'};
/* 원본 색은 처음 올렸을 때 불러온다 */
U.warm=function(c){$$('.ph-o[data-src]',c).forEach(function(i){i.onload=function(){i.classList.add('ok')};i.src=i.dataset.src;i.removeAttribute('data-src')})};
function warm(e){var c=e.target.closest&&e.target.closest('.lit-card,.lit');if(c)U.warm(c)}
document.addEventListener('pointerover',warm);document.addEventListener('focusin',warm);

frame();
$('#q').addEventListener('input',tell);
$('.search-f').addEventListener('submit',function(e){e.preventDefault();location.href=U.to.search($('#q').value.trim())});
/* 머리글: 맨 위와 걷는 무대 안에서만 비친다 */
var walk=$('#walk');
function head(){root.classList.toggle('clear',scrollY<12||!!walk&&root.classList.contains('walking')&&walk.getBoundingClientRect().bottom>=innerHeight-2)}
addEventListener('scroll',head,{passive:true});addEventListener('resize',head);addEventListener('load',head);head();
/* 연도 자: 눌러서, 끌어서, 화살표 키로 */
U.ruler=function(el,o){
  var t=$('.r-t',el),n=$('.r-in',el),h='',y;
  for(y=o.min;y<=o.max;y++)h+='<u data-y="'+y+'" class="'+(o.deca(y)?'d':'')+'" style="left:'+(y-o.min)/(o.max-o.min)*100+'%"></u>'+(o.deca(y)?'<s'+(o.mid&&o.mid(y)?' class="mid"':'')+' style="left:'+(y-o.min)/(o.max-o.min)*100+'%">'+y+'</s>':'');
  (o.eras||[]).forEach(function(e,i){h+='<em data-i="'+i+'" style="left:'+(e[1]-o.min)/(o.max-o.min)*100+'%">'+e[0]+'</em>'});
  n.innerHTML=h+'<q><b></b></q>';el.hidden=false;
  var m=$('q',n),mb=$('b',m),ss=$$('s',n),us=$$('u',n),em=$$('em',n),cur;
  function at(x){var r=n.getBoundingClientRect();return Math.max(o.min,Math.min(o.max,Math.round(o.min+(x-r.left)/r.width*(o.max-o.min))))}
  var down=false,moved=false;
  t.addEventListener('pointerdown',function(e){if(e.button)return;down=true;moved=false;t.setPointerCapture(e.pointerId);el.classList.add('drag')});
  t.addEventListener('pointermove',function(e){if(!down)return;moved=true;o.go(at(e.clientX),true)});
  t.addEventListener('pointerup',function(e){if(!down)return;down=false;el.classList.remove('drag');o.go(at(e.clientX),moved)});
  t.addEventListener('pointercancel',function(){down=false;el.classList.remove('drag')});
  t.addEventListener('keydown',function(e){var k=e.key,v=k==='ArrowRight'||k==='ArrowUp'?o.next(cur,1):k==='ArrowLeft'||k==='ArrowDown'?o.next(cur,-1):k==='PageUp'?cur+10:k==='PageDown'?cur-10:k==='Home'?o.min:k==='End'?o.max:null;
    if(v===null)return;e.preventDefault();e.stopPropagation();o.go(Math.max(o.min,Math.min(o.max,v)),true)});
  $$('[data-step]',el).forEach(function(b){b.addEventListener('click',function(){o.go(o.next(cur,+b.dataset.step),true)})});
  var last;addEventListener('resize',function(){if(last)set.apply(null,last)});   /* 폭이 바뀌면 숨길 눈금 숫자를 다시 계산한다 */
  return set;function set(y,era,txt){last=[y,era,txt];cur=y;var gap=46/((n.clientWidth||600)/(o.max-o.min));   /* 켜진 연도에 덮이는 눈금 숫자는 숨긴다 */
    m.style.left=(y-o.min)/(o.max-o.min)*100+'%';mb.textContent=y;
    ss.forEach(function(s){s.classList.toggle('gone',Math.abs(s.textContent-y)<gap&&+s.textContent!==y||+s.textContent===y)});us.forEach(function(u){u.classList.toggle('past',+u.dataset.y<y)});em.forEach(function(e,i){e.classList.toggle('on',i===era)});
    t.setAttribute('aria-valuenow',y);t.setAttribute('aria-valuetext',txt)}
};
U.typing=function(e){return e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]')||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||(e.target.closest&&e.target.closest('[role=slider],.strip,.yrs'))};
})();
