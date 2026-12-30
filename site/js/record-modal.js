/* 자료 상세 팝업. 모든 화면이 맨 뒤에 싣는다.
   - record.html?id=<id>로 가는 연결을 누르면 그 자리에서 연다. 새 창으로 여는 누름(가운데 단추, Ctrl, Cmd, Shift, Alt)은 그대로 둔다
   - 열면 지금 주소에 rec=<id>를 붙이고, 뒤로 가기를 누르면 닫힌다. 주소에 rec이 있으면 연 채로 시작한다(archive.html?rec=<id>)
   - 내용은 U.record, U.info, U.related, U.similar, U.cite가 준다 */
(function(){
'use strict';
var $=U.$,$$=U.$$,esc=U.esc,S=window.SCH,root=document.documentElement;
var dlg,box,cur,shown,opener,title0,base,pushed=false,back=false,next=null,nth=0,last='',ids=[];   /* ids: 이전·다음으로 넘기는 순서 */

/* ---------- 내용 ---------- */
function local(){return location.protocol==='file:'}   /* 내 컴퓨터에서 연 화면의 주소는 남에게 보내도 열리지 않는다 */
function addr(id){return new URL(U.to.rec(id),location.href).href}
/* 자료 설명과 사진 속 모습을 적은 글은 다른 것이다. 설명이 없으면 대체 글을 「사진에 보이는 것」이라는 이름으로 그대로 보인다 */
function told(r,p){return r.desc?'<p class="rm-d">'+esc(r.desc)+'</p>':p&&p.alt?'<div class="rm-see"><h3>사진에 보이는 것</h3><p>'+esc(p.alt)+'</p></div>':''}
/* 이용 조건이 정해진 사진은 사진이 보이는 자리마다 출처를 적는다 */
function credit(r,c){return r.license?'<span class="'+c+'"><span class="vh">사진 출처 </span>'+esc(U.credit(r)).replace(/CC [^,]+$/,'<span style="white-space:nowrap">$&</span>')+'</span>':''}
/* 그림 없는 문서와 간행물. 큰 카드에는 내용 줄을, 없으면 자료 정보에 있는 값을 적는다 */
function sheet(r,big){var c=r.card||[r.title],l=r.lines||[['시기',U.when(r)],['장소',r.place||r.places.join(', ')],['소장처',r.holder]].filter(function(x){return x[1]}).map(function(x){return x.join(' ')});
  return '<span class="rm-sheet"><b>'+esc(c[0])+'</b>'+(c[1]?'<span>'+esc(c[1])+'</span>':'')+(big?'<small>'+l.map(function(t){return '<i>'+esc(t)+'</i>'}).join('')+'</small>':'')+'</span>'}
function photo(r,p){
  if(!p)return '<div class="rm-p doc">'+sheet(r,true)+'<p class="cap">이미지가 없는 자료입니다.</p></div>';
  var big=!p.max,w=p.max||p.w,s='--r:'+(p.w/p.h).toFixed(4)+';--w:'+w+'px';
  var im='<img src="'+U.src(r.photo,'o')+'"'+(p.s&&big?' srcset="'+U.src(r.photo,'o',1)+' '+Math.round(p.w>=p.h?800:800*p.w/p.h)+'w, '+U.src(r.photo,'o')+' '+p.w+'w" sizes="(max-width:900px) 100vw, 640px"':'')+' width="'+p.w+'" height="'+p.h+'" alt="'+esc(r.desc?p.alt:r.title)+'" decoding="async">';
  return '<div class="rm-p" style="'+s+'">'+(big?'<button type="button" class="rm-ph" data-rm="big">'+im+'<span class="rm-z">크게 보기</span></button>':'<span class="rm-ph">'+im+'</span>'+(r.scan?'<p class="cap">책에서 옮긴 사진입니다.</p>':''))+credit(r,'rm-k')+'</div>';
}
function row(k,l){return l.length?'<dt>'+k+'</dt><dd>'+l.map(function(x){return '<a class="go" href="'+esc(x[0])+'"><span>'+x[1]+'</span></a>'}).join('')+'</dd>':''}
function count(o){return [o.to,esc(o.name)+(/^archive/.test(o.to)?' <small>자료 '+o.n+'건</small>':'')]}
function related(id){
  var o=U.related(id);if(!o.total)return '';
  return '<section aria-labelledby="rm-rh"><h3 id="rm-rh">관련 내용</h3><dl class="rm-i rm-r">'+
    row('이야기',o.stories.map(function(s){return [U.to.story(s.no),esc(s.title)]}))+
    row('연혁',o.events.map(function(e){return [U.to.year(e.year),'<time datetime="'+e.date.replace(/\./g,'-')+'">'+e.date+'</time> '+esc(e.title).replace(/([」’”])(?=[가-힣])/g,'$1\u2060')]}))+
    row('인물·조직',o.people.map(function(p){return [U.to.leader(p.id),esc(p.name)]}).concat(o.orgs.map(count)))+
    row('장소',o.places.map(count))+'</dl></section>';
}
function similar(id){
  var l=U.similar(id,4);if(!l.length)return '';
  return '<section aria-labelledby="rm-sh"><h3 id="rm-sh">비슷한 자료</h3><ul class="rm-s">'+l.map(function(x){var p=S.pics[x.photo],twin=S.records.filter(function(y){return y.title===x.title}).length>1;
    return '<li><a class="lit-card" href="'+U.to.record(x.id)+'">'+(p?'<span class="rm-t"><span class="lit"'+(p.max?' style="max-width:'+p.max+'px"':'')+'><img src="'+U.src(x.photo,'o',1)+'" alt="" loading="lazy" decoding="async" style="object-position:'+p.pos+'"></span></span>':'<span class="rm-t">'+sheet(x)+'</span>')+'<b>'+esc(x.title)+'</b><span class="yn">'+esc(U.when(x))+'</span>'+credit(x,'rm-k')+(twin&&p?'<span class="vh">'+esc(p.alt)+'</span>':'')+'</a></li>'}).join('')+'</ul></section>';
}
/* 캠퍼스 지도에 있는 건물이면 지도로 가는 연결 */
function maps(r){var l=r.places.map(U.onCampus).filter(Boolean);return l.map(function(b){return '&nbsp; <a class="rm-in rm-map" href="'+U.to.campus(b)+'">'+(l.length>1?esc(b)+' ':'')+'지도에서 보기</a>'}).join('')}
function html(r){
  var p=S.pics[r.photo],info=U.info(r).filter(function(x){return x[0]!=='이용 조건'}).concat(r.license?[['이용 조건',r.license]]:[]).map(function(x){return '<dt>'+x[0]+'</dt><dd>'+esc(x[1])+(x[0]==='장소'?maps(r):'')+'</dd>'}).join('');
  if(!r.license)info+='<dt>이용 조건</dt><dd>이용하려면 출처를 함께 적어 주세요. <a class="rm-in" href="guide.html#terms">이용 안내</a></dd>';
  return bar(r.type)+photo(r,p)+'<div class="rm-b"><h2 id="rm-h" tabindex="-1">'+esc(r.title)+'</h2>'+told(r,p)+
    '<section aria-label="자료 정보"><dl class="rm-i">'+info+'</dl></section>'+related(r.id)+similar(r.id)+
    '<div class="rm-m"><p><span>이 자료에 대해 아는 내용이 있으면 알려 주세요.</span><button type="button" data-rm="more" aria-expanded="false" aria-controls="rm-f">정보 보태기</button></p>'+
    '<form id="rm-f" novalidate hidden><p>날짜나 장소, 나오는 사람, 얽힌 일을 적어 주세요. 연락처는 받지 않습니다.</p><div class="field"><label for="rm-x">알고 계신 내용(필수)</label><textarea id="rm-x" rows="3" maxlength="1000" required aria-describedby="rm-e"></textarea></div><p class="rm-e" id="rm-e" role="alert"></p><div class="field"><label for="rm-n">이름(적지 않아도 됩니다)</label><input id="rm-n" type="text" maxlength="30" autocomplete="name"></div><button type="submit" class="btn on">보내기</button></form>'+
    '<p class="rm-ok" tabindex="-1" hidden><b>접수했습니다.</b> 알려 주신 내용은 확인을 거쳐 자료 정보에 보태겠습니다.</p></div></div>'+
    '<div class="rm-a">'+(r.download?'<button type="button" class="btn on" data-rm="down">내려받기</button>':'')+'<button type="button" class="btn" data-rm="cite">출처 복사</button><button type="button" class="btn" data-rm="share">공유하기</button><button type="button" class="rm-n" data-rm="next" hidden><span></span></button></div>';
}
function bar(t){return '<div class="rm-bar"><p>'+esc(t)+'</p><button type="button" class="rm-less" data-rm="big">작게 보기</button>'+turn()+'<button type="button" class="rm-c" data-close>닫기<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg></button></div>'}
/* 이전 자료, 다음 자료. 창을 연 목록의 순서이고 처음과 끝에서는 꺼진다 */
function turn(){
  var i=ids.indexOf(cur);if(ids.length<2||i<0)return '';
  function b(d,t){return '<button type="button" data-rm="'+(d<0?'prev':'next1')+'"'+(ids[i+d]?'':' disabled')+'>'+(d<0?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.5 2 4.5 8l6 6"/></svg>':'')+t+(d>0?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m5.5 2 6 6-6 6"/></svg>':'')+'</button>'}
  return '<div class="rm-nv" role="group" aria-label="자료 넘겨 보기">'+b(-1,'이전 자료')+'<span class="yn"><span class="vh">'+ids.length+'건 가운데 '+(i+1)+'번째</span><span aria-hidden="true">'+(i+1)+' / '+ids.length+'</span></span>'+b(1,'다음 자료')+'</div>';
}
/* 순서: 기록관과 검색은 결과의 순서(U.recordList), 다른 화면은 화면에 놓인 순서 */
function order(id){
  var l=U.recordList?U.recordList():[];
  if(l.indexOf(id)<0)l=$$('main a[href]').filter(function(a){return a.getClientRects().length}).map(idOf).filter(function(x,i,o){return x&&U.record(x)&&o.indexOf(x)===i});
  return l.indexOf(id)<0?[id]:l;
}
function step(d,b){
  var id=ids[ids.indexOf(cur)+d],z=dlg.classList.contains('zoom'),v;if(!id)return;
  put('replaceState',id,pushed);draw(id);
  if(z&&$('button.rm-ph',box))big();   /* 크게 보던 중이면 다음 사진도 크게 */
  if(b){var l=[$('[data-rm='+b+']',box)].concat($$('.rm-nv button',box)).filter(function(x){return x&&!x.disabled})[0];if(l)l.focus({preventScroll:true})}
  v=$('.live',dlg);if(v&&(b||z)){v.textContent='';setTimeout(function(){v.textContent=shown.title+', '+(ids.indexOf(cur)+1)+'번째 자료'},60)}
}
function none(){return bar('자료')+'<div class="rm-b"><h2 id="rm-h" tabindex="-1">자료를 찾지 못했습니다</h2><p class="rm-d">주소에 적힌 자료가 기록관에 없습니다. 기록관에서 낱말로 다시 찾아보세요.</p><p><a class="btn" href="archive.html">전체 자료 보기</a></p></div>'}

/* ---------- 열고 닫기 ---------- */
function make(){
  if(dlg)return;
  dlg=document.createElement('dialog');dlg.id='rm';dlg.className='rm';
  dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-labelledby','rm-h');
  dlg.innerHTML='<div class="rm-w"></div>';document.body.appendChild(dlg);box=dlg.firstChild;
  dlg.addEventListener('click',inside);dlg.addEventListener('submit',send);dlg.addEventListener('input',function(e){if(e.target.id==='rm-x'&&e.target.value.trim())miss(false)});
  dlg.addEventListener('scroll',edge,{capture:true,passive:true});addEventListener('resize',edge);document.fonts.ready.then(edge);dlg.addEventListener('keydown',keys);dlg.addEventListener('close',closed);
}
function draw(id){
  var r=U.record(id);
  if(ids.indexOf(id)<0)ids.splice(ids.indexOf(cur)+1,0,id);   /* 목록에 없는 비슷한 자료로 옮겨 가면 보던 자료 바로 뒤에 둔다. 「이전 자료」로 돌아온다 */
  shown=r;cur=id;
  dlg.classList.remove('zoom');dlg.classList.toggle('none',!r);box.innerHTML=r?html(r):none();
  box.scrollTop=0;document.title=(r?r.title:'자료를 찾지 못했습니다')+' | 순천향기록관 | 순천향대학교 50주년 디지털 역사관';
  $('#rm-h').focus({preventScroll:true});edge();
}
/* 아래에 글이 더 있으면 단추 줄 위를 흐리게 하고, 아직 다 보이지 않는 구획의 이름을 단추 줄에 적는다 */
function roll(){return matchMedia('(max-width:900px)').matches?box:$('.rm-b',box)}
function below(){var t=roll().getBoundingClientRect().top+(roll()===box?$('.rm-bar',box).offsetHeight:0)+40,z=$('.rm-a',box).getBoundingClientRect().top+2;
  return $$('.rm-b>section[aria-labelledby]',box).filter(function(s){var r=s.getBoundingClientRect();return r.top>t&&r.bottom>z})[0]}
function edge(){
  var a=dlg&&dlg.open&&box&&$('.rm-a',box);if(!a||dlg.classList.contains('zoom'))return;
  var s=roll(),n=$('.rm-n',a),x=below();a.classList.toggle('more',s.scrollHeight-s.clientHeight-s.scrollTop>6);
  if(x)n.firstChild.textContent=$('h3',x).textContent;else if(document.activeElement===n)$('.btn',a).focus();
  n.hidden=!x;
}
function next1(){var x=below(),h;if(!x)return;h=$('h3',x);h.tabIndex=-1;h.focus({preventScroll:true});x.scrollIntoView({block:'start',behavior:U.calm?'instant':'smooth'})}
function here(id){var u=new URL(location.href);id?u.searchParams.set('rec',id):u.searchParams.delete('rec');return u.pathname+u.search+u.hash}
function state(id,up){var o={},s=history.state;for(var k in s)o[k]=s[k];delete o.rec;delete o.up;if(id){o.rec=id;if(up)o.up=1}return Object.keys(o).length?o:null}
function put(how,id,up){var s=state(id,up);try{history[how](s,'',here(id));return true}catch(e){try{history[how](s,'');return true}catch(x){return false}}}
/* 주소가 가리키는 자료. 주소를 바꿀 수 없는 환경에서는 방문 기록에 적어 둔 값 */
function want(){return U.param('rec')||history.state&&history.state.rec||''}

function open(id,from,quiet){
  if(back){next=[id,from];return}   /* 바로 앞의 닫기가 주소를 되돌리는 중이면 그 뒤에 연다 */
  make();
  if(dlg.open){put('replaceState',id,pushed);draw(id);return}
  ids=order(id);cur=null;opener=from||null;nth=from?Math.max(0,same(id).indexOf(from)):0;title0=document.title;base=here('');
  if(!quiet)pushed=put('pushState',id,true);
  if(root.clientWidth<innerWidth)root.style.scrollbarGutter='stable';
  U.open('rm');draw(id);
  setTimeout(function(){if(dlg.open&&U.param('rec')!==cur)put('replaceState',cur,pushed)},1000);   /* 화면 스크립트가 늦게 주소를 고쳐 썼으면 다시 적는다 */
}
function closed(){
  root.style.scrollbarGutter='';document.title=title0;
  var id=cur;cur=null;
  if(!dlg.dataset.by){   /* 뒤로 가기로 닫힌 것이 아니면 주소도 되돌린다 */
    if(pushed){back=true;history.back();setTimeout(landed,600)}else put('replaceState','');
  }
  delete dlg.dataset.by;pushed=false;
  box.innerHTML='';last=id;home();
}
/* 누른 곳으로 초점을 돌려준다. 뒤로 가기에 화면이 다시 그려져 누른 연결이 사라졌으면 같은 자리의 연결을 찾는다 */
function same(id){return $$('main a[href]').filter(function(a){return idOf(a)===id&&a.getClientRects().length})}
function home(){
  var l,o=opener&&idOf(opener)!==last&&same(last)[0],t=o||(opener&&opener.isConnected&&opener.getClientRects().length?opener:(l=same(opener?idOf(opener):last),l[nth]||l[0]));   /* 넘겨 보다 닫았으면 마지막에 본 자료의 연결로 */
  if(o){l=o.getBoundingClientRect();if(l.bottom<90||l.top>innerHeight-40)o.scrollIntoView({block:'center',behavior:'instant'})}
  if(!t){t=$('main h1')||$('main');if(t&&!t.hasAttribute('tabindex'))t.setAttribute('tabindex','-1')}
  if(t)t.focus({preventScroll:true});
}
function landed(){if(!back)return;back=false;if(!next&&(!document.activeElement||document.activeElement===document.body))home();if(next){var n=next;next=null;open(n[0],n[1])}}
/* 뒤로·앞으로 가기. 자료 창만 여닫는 이동이면 화면 스크립트가 다시 그리지 않게 멈춘다.
   크롬은 먼저 등록한 화면 쪽이 먼저 받아 다시 그리기도 하므로, 그때는 home()이 새로 그린 연결로 초점을 돌려준다 */
addEventListener('popstate',function(e){
  if(back){e.stopImmediatePropagation();landed();return}
  var id=want(),was=dlg&&dlg.open;
  if(was&&here('')===base)e.stopImmediatePropagation();
  if(id){pushed=!!(history.state&&history.state.up);if(!was)open(id,null,true);else if(id!==cur)draw(id)}
  else if(was){dlg.dataset.by='nav';dlg.close()}
},true);

/* ---------- 누르기 ---------- */
function idOf(a){var h=a.getAttribute('href');if(!h||h.indexOf('record.html')<0)return '';try{var u=new URL(h,location.href);return /(^|\/)record\.html$/.test(u.pathname)&&u.searchParams.get('id')||''}catch(e){return ''}}
function plain(e){return !e.button&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey}
addEventListener('click',function(e){
  if(e.defaultPrevented||!plain(e)||!e.target.closest)return;
  var a=e.target.closest('a[href]'),id=a&&(!a.target||a.target==='_self')&&idOf(a);
  if(!id||!U.record(id))return;
  e.preventDefault();open(id,a);
});
function inside(e){
  var a=e.target.closest('a[href]'),b=e.target.closest('[data-rm]');
  if(b)return ({big:big,down:down,more:more,next:next1,prev:function(){step(-1,'prev')},next1:function(){step(1,'next1')},cite:function(){U.copy(U.cite(shown,local()?'':addr(cur)),'출처를 복사했습니다.')},share:function(){U.share(addr(cur))}})[b.dataset.rm]();
  if(!a)return;
  e.stopPropagation();   /* 다른 화면으로 가는 동안 창을 연 채로 둔다. 뒤로 가기를 누르면 이 자료로 돌아온다 */
  if(!plain(e))return;
  var id=idOf(a);if(id&&U.record(id)){e.preventDefault();open(id);return}
  var u=new URL(a.href);if(u.pathname+u.search+u.hash===base){e.preventDefault();dlg.close()}   /* 지금 보던 화면이면 창만 닫는다 */
}
function keys(e){
  if(e.key==='Escape'&&dlg.classList.contains('zoom')){e.preventDefault();big();return}
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);return}
  if(e.key!=='Tab')return;
  var l=$$('button,a[href],textarea,input',box).filter(function(x){return x.getClientRects().length&&!x.disabled}),f=l[0],z=l[l.length-1],on=document.activeElement;
  if(e.shiftKey&&on===f){e.preventDefault();z.focus()}else if(!e.shiftKey&&on===z){e.preventDefault();f.focus()}
}
function big(){var on=dlg.classList.toggle('zoom'),p=$('.rm-p',box),b=$('.rm-ph',box);$('.rm-z',b).textContent=on?'작게 보기':'크게 보기';
  if(on){p.scrollLeft=(p.scrollWidth-p.clientWidth)/2;p.scrollTop=(p.scrollHeight-p.clientHeight)/2}else box.scrollTop=0;b.focus({preventScroll:true});edge()}

/* 내려받기: 허락된 자료의 파일은 누를 때 읽는다 */
function down(){
  var r=shown;
  function save(){var f=U.own(window.SCH_FILE,r.id);if(!f)return U.toast('파일을 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요.');
    var s=atob(f.data),n=s.length,u=new Uint8Array(n);while(n--)u[n]=s.charCodeAt(n);
    var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u],{type:f.mime}));a.download=(r.title+'_'+r.when).replace(/[\s\/:*?"<>|]+/g,'_')+'.'+f.ext;dlg.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},60000);U.toast('내려받기를 시작했습니다.')}
  if(window.SCH_FILE)return save();
  var s=document.createElement('script');s.src='js/record-file.js';s.onload=s.onerror=save;document.body.appendChild(s);
}

/* 정보 보태기: 접수 문구만 보이고 어디로도 보내지 않는다 */
function more(){var f=$('#rm-f'),b=$('[data-rm=more]',box),on=f.hidden;f.hidden=!on;b.setAttribute('aria-expanded',on);$('.rm-ok',box).hidden=true;if(on){$('#rm-x').focus({preventScroll:true});f.scrollIntoView({block:'nearest',behavior:U.calm?'instant':'smooth'})}edge()}
function miss(on){$('#rm-e').textContent=on?'알고 계신 내용을 적어 주세요.':'';on?$('#rm-x').setAttribute('aria-invalid','true'):$('#rm-x').removeAttribute('aria-invalid')}
function send(e){e.preventDefault();var t=$('#rm-x');if(!t.value.trim()){miss(true);t.focus();return}
  e.target.reset();e.target.hidden=true;$('[data-rm=more]',box).setAttribute('aria-expanded','false');var o=$('.rm-ok',box);o.hidden=false;o.focus();edge()}

/* 주소에 자료가 적혀 있으면 연 채로 시작한다 */
function start(){var id=want();if(id&&!(dlg&&dlg.open)){pushed=!!(history.state&&history.state.up);open(id,null,true)}}
start();addEventListener('pageshow',function(e){if(e.persisted)start()});
})();
