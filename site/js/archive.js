/* 순천향기록관(메뉴의 「통합검색」): 찾는 조건을 주소에서 읽고 쓰기, 자료 카드 그리기(search.html도 함께 씀), 검색 결과 화면. 자료 상세(rec)는 record-modal.js가 연다 */
(function(){
'use strict';
var $=U.$,$$=U.$$,esc=U.esc,S=window.SCH;
var F=[['decade','연대'],['place','장소'],['topic','주제어'],['perf','성과'],['who','인물·조직']],SORTS=[['','관련도 순'],['old','오래된 순'],['new','최근 순'],['name','이름 순']];

/* ---------- 조건과 주소 ---------- */
var A=U.arc={};
A.read=function(){var o={q:U.param('q').trim(),type:cut('type').filter(function(t){return S.types.indexOf(t)>-1}),sort:U.param('sort'),view:U.param('view')==='list'?'list':''};
  if(!SORTS.some(function(s){return s[0]===o.sort}))o.sort='';
  F.forEach(function(f){o[f[0]]=cut(f[0])});['who','place'].forEach(function(k){o[k]=o[k].map(function(v){return U.nameIn(k==='who'?k:'places',v)}).filter(function(v,i,l){return l.indexOf(v)===i})});return o};
function cut(k){return U.param(k).split(',').map(function(v){return v.trim()}).filter(Boolean)}
/* 'q=도서관&type=사진' 모양. 비면 빈 글자 */
A.query=function(o){var a=[];function p(k,v){if(v&&v.length)a.push(k+'='+[].concat(v).map(encodeURIComponent).join(','))}
  p('q',o.q);p('type',o.type);F.forEach(function(f){p(f[0],o[f[0]])});p('sort',o.sort);p('view',o.view);return a.join('&')};
A.url=function(o){var q=A.query(o);return 'archive.html'+(q?'?'+q:'')};
A.list=function(o){var l=U.records(o);if(!o.sort)return l;
  return l.map(function(r,i){return {r:r,i:i}}).sort(function(a,b){var x=a.r,y=b.r;
    if(o.sort==='name')return x.title.localeCompare(y.title,'ko')||a.i-b.i;
    if(!x.date||!y.date)return !x.date&&!y.date?a.i-b.i:x.date?-1:1;   /* 시기를 모르는 자료는 언제나 뒤에 */
    return (x.date<y.date?-1:x.date>y.date?1:0)*(o.sort==='new'?-1:1)||a.i-b.i}).map(function(x){return x.r})};

/* ---------- 카드 ---------- */
/* 그림 없는 자료는 글자 카드. 연대나 호수가 있으면 크게 */
A.sheet=function(r){var c=r.card||[r.title],y=/^(\d{4})(년대)$/.exec(c[1]||'');
  return '<span class="sheet"><b>'+esc(c[0])+'</b>'+(y?'<span class="sheet-y"><i>'+y[1]+'</i>'+y[2]+'</span>':c[1]?'<span class="sheet-s">'+esc(c[1])+'</span>':'')+(r.lines?'<span class="sheet-l">'+r.lines.map(function(t){return '<span>'+esc(t)+'</span>'}).join('')+'</span>':'')+'</span>'};
/* 이름과 시기, 유형이 모두 같은 자료는 낭독용 이름에 사진 설명을(없으면 순번을) 붙여 구별한다 */
A.tag=function(r){function k(x){return x.title+'|'+U.when(x)+'|'+x.type}
  var l=S.records.filter(function(x){return k(x)===k(r)}),p=S.pics[r.photo];
  return l.length<2?'':', '+(p&&p.alt||l.length+'건 가운데 '+(l.indexOf(r)+1)+'번째')};
function tag(r){var t=A.tag(r);return t&&'<span class="vh">'+esc(t.slice(2))+'</span>'}
/* 이용 조건이 정해진 사진은 사진이 보이는 자리마다 출처를 적는다 */
A.credit=function(r){return r.license?'<span class="rc-c"><span class="vh">사진 출처 </span>'+esc(U.credit(r)).replace(/CC [^,]+$/,'<span style="white-space:nowrap">$&</span>')+'</span>':''};
/* 작은 사진은 제 크기까지만 키우고 남는 자리는 어둡게 둔다 */
A.thumb=function(r,sizes){var p=S.pics[r.photo];return '<span class="thumb"'+(p?'':' aria-hidden="true"')+'>'+(p?'<span class="mat"'+(p.max?' style="max-width:'+p.max+'px"':'')+'>'+U.photo(r.photo,{set:'o',lit:true,alt:'',ratio:'auto',sizes:sizes})+'</span>':A.sheet(r))+'</span>'};
A.card=function(r,sizes){return '<a class="lit-card rc" href="'+U.to.record(r.id)+'">'+A.thumb(r,sizes)+'<span class="rc-t">'+esc(r.title)+'</span><span class="rc-m"><span class="yn">'+esc(U.when(r))+'</span><span>'+esc(r.type)+'</span></span>'+A.credit(r)+tag(r)+'</a>'};

var box=$('.ar-list');if(!box)return;

/* ---------- 검색 결과 화면 ---------- */
var st=A.read(),inp=$('#ar-q'),form=$('.ar-find'),ff=$('.ar-f'),sel=$('.ar-sort select'),chips=$('.ar-chips'),say=$('.ar-say'),typing=false,more={},timer;
function but(o,k){var x={};for(var n in o)x[n]=o[n];x[k]=k==='q'?'':[];return x}
function picked(){return F.reduce(function(n,f){return n+st[f[0]].length},0)}

/* 필터 항목은 한 번만 만들고 건수와 켜짐만 바꾼다(초점이 사라지지 않게) */
var opts={},FULL=['decade','topic'];   /* FULL: 0건인 값도 흐리게 다 보이는 필터 */
function vals(r,k){return k==='decade'?[U.decade(r)]:k==='place'?r.places:k==='topic'?r.terms:k==='perf'?r.perf:r.who}
F.forEach(function(f){var k=f[0],c={};S.records.forEach(function(r){vals(r,k).forEach(function(v){c[v]=(c[v]||0)+1})});
  opts[k]=k==='perf'?S.perfs.slice():k==='topic'?S.terms.slice():Object.keys(c).sort(k==='decade'?function(a,b){return (a==='시기 미상')-(b==='시기 미상')||(a<b?-1:1)}:function(a,b){return c[b]-c[a]||a.localeCompare(b,'ko')})});   /* 성과와 주제어는 정해진 순서로. 0건인 성과는 보이지 않는다 */
ff.innerHTML=F.map(function(f){var k=f[0];return '<fieldset data-k="'+k+'"><legend>'+f[1]+'</legend><ul>'+opts[k].map(function(v){
  var m=/^(\d{4})(.*)$/.exec(v);
  return '<li><label><input type="checkbox" value="'+esc(v)+'"><span>'+(m?'<i class="yn">'+m[1]+'</i>'+m[2]:esc(v))+'</span>'+'<em></em></label></li>'}).join('')+'</ul>'+(FULL.indexOf(k)>-1?'':'<button type="button" class="ar-more" aria-expanded="false"></button>')+'</fieldset>'}).join('')+'<button type="button" class="ar-clear go">필터 모두 지우기</button>';
sel.innerHTML=SORTS.map(function(s){return '<option value="'+s[0]+'">'+s[1]+'</option>'}).join('');

function tabs(){
  var all=U.records(but(st,'type')),n={};all.forEach(function(r){n[r.type]=(n[r.type]||0)+1});
  var h=$('.ar-tabs');
  if(!h.firstChild)h.innerHTML=[''].concat(S.types).map(function(t){return '<button type="button" data-t="'+t+'">'+(t||'전체')+' <i></i></button>'}).join('');
  $$('button',h).forEach(function(b){var t=b.dataset.t;b.setAttribute('aria-pressed',t?st.type.indexOf(t)>-1:!st.type.length);$('i',b).textContent=t?n[t]||0:all.length});
}
function filters(){
  var bare=true;
  F.forEach(function(f){var k=f[0],fs=$('[data-k='+k+']',ff),l=U.records(but(st,k)),n={},left=0,shown=0,any=st[k].length>0;
    l.forEach(function(r){vals(r,k).forEach(function(v){n[v]=(n[v]||0)+1})});
    $$('li',fs).forEach(function(li){var i=$('input',li),on=st[k].indexOf(i.value)>-1,c=n[i.value]||0;
      i.checked=on;i.disabled=!c&&!on;var m=$('em',li);m.textContent=c;if(k==='decade')m.style.setProperty('--n',c);if(c)any=true;
      var hide=FULL.indexOf(k)<0&&!on&&(!c||!more[k]&&shown>=4);if(hide&&c)left++;if(!hide)shown++;li.hidden=hide});
    var b=$('.ar-more',fs);if(b){b.hidden=!left&&!more[k];b.textContent=more[k]?'접기':left+'개 더 보기';b.setAttribute('aria-expanded',!!more[k])}
    fs.hidden=!any;if(any)bare=false});
  $('.ar-body').classList.toggle('bare',bare);   /* 고를 필터가 하나도 없으면 왼쪽 칸을 접는다 */
  $('.ar-clear',ff).hidden=!picked();
}
/* 고른 장소가 캠퍼스 지도에 있으면 결과 머리에 한 줄 */
var maps=document.createElement('p');maps.className='ar-map';chips.after(maps);
function onMap(){var l=st.place.map(U.onCampus).filter(Boolean);maps.hidden=!l.length;maps.innerHTML=l.map(function(b){return '<a class="go" href="'+U.to.campus(b)+'">'+esc(b)+', 지도에서 보기</a>'}).join('')}
function draw(){
  var l=A.list(st),n=picked();
  tabs();filters();onMap();
  $('.ar-x').hidden=!st.q;$('.ar-all').href=U.to.search(st.q);
  $('#ar-n').innerHTML='자료 <b class="yn">'+l.length+'</b>건';
  $('.ar-fb b').textContent=n||'';$('.ar-done button').textContent='자료 '+l.length+'건 보기';
  sel.value=st.sort;$$('.ar-view button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.v===st.view)});
  chips.hidden=!n;
  chips.innerHTML=n?F.map(function(f){return st[f[0]].map(function(v){return '<button type="button" data-k="'+f[0]+'" data-v="'+esc(v)+'" aria-label="'+f[1]+' '+esc(v)+' 필터 지우기">'+esc(v)+'<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8"/></svg></button>'}).join('')}).join('')+'<button type="button" class="ar-clear">필터 모두 지우기</button>':'';
  $('.ar-bar').classList.toggle('none',!l.length);
  box.innerHTML=!l.length?empty():st.view?table(l):'<ul class="grid">'+l.map(function(r){return '<li id="r-'+r.id+'">'+A.card(r,'(max-width:900px) 50vw, 26vw')+'</li>'}).join('')+'</ul>';
  document.title=(st.q?'‘'+st.q+'’ 찾기 | ':'')+'순천향기록관 | 순천향대학교 50주년 디지털 역사관';
  return l.length;
}
function table(l){return '<table class="rows"><caption class="vh">자료 목록</caption><thead><tr><th scope="col">자료명</th><th scope="col">시기</th><th scope="col">유형</th><th scope="col">장소</th></tr></thead><tbody>'+l.map(function(r){
  return '<tr class="lit-card" id="r-'+r.id+'"><td><a href="'+U.to.record(r.id)+'">'+(r.photo?A.thumb(r,'120px'):'<span class="thumb" aria-hidden="true"><span class="sheet mini"><b>'+esc(r.type)+'</b></span></span>')+'<span><span class="rc-t">'+esc(r.title)+'</span>'+A.credit(r)+'</span>'+tag(r)+'</a></td><td class="yn">'+esc(U.when(r))+'</td><td>'+esc(r.type)+'</td><td>'+esc(r.place||r.places.join(', '))+'</td></tr>'}).join('')+'</tbody></table>'}
/* 아직 한 건도 없는 유형만 골랐을 때 */
function soon(){return st.type.length>0&&!U.records({type:st.type}).length}
/* 결과가 없을 때: 무엇을 풀면 자료가 나오는지 함께 알린다 */
function empty(){
  var n=picked(),bare={q:st.q},c=(n||st.type.length)&&st.q?U.records(bare).length:0,h;
  if(st.q&&!U.records(bare).length)h='‘'+esc(st.q)+'’에 맞는 자료가 없습니다';
  else if(soon())h=esc(st.type.join(', '))+' 자료는 준비 중입니다';
  else h='고른 조건에 모두 맞는 자료가 없습니다';
  return '<div class="ar-none"><p class="t-h2">'+h+'</p>'+(c?'<p>유형과 필터를 지우면 ‘'+esc(st.q)+'’ 자료 '+c+'건이 나옵니다.</p>':st.q?'<p>낱말을 짧게 줄이거나 다른 낱말로 찾아보세요.</p>':soon()?'<p>사진과 문서, 간행물을 먼저 보실 수 있습니다.</p>':'')+
    '<p class="ar-acts">'+(soon()&&!st.q?S.types.map(function(t){var k=U.records({type:t}).length;return k?'<a class="btn" href="'+U.to.archive('',t)+'">'+t+' <i class="yn">'+k+'</i></a>':''}).join(''):'')+(n||c?'<button type="button" class="btn" data-do="free">'+(st.type.length?'유형과 필터 지우기':'필터 지우기')+'</button>':'')+(st.q&&U.searchAll(st.q).total?'<a class="btn" href="'+U.to.search(st.q)+'">전체에서 찾기 <i class="yn">'+U.searchAll(st.q).total+'</i></a>':'')+(st.q?'<button type="button" class="btn" data-do="again">낱말 다시 넣기</button>':'')+(!n&&!st.q||!c&&!n?'<button type="button" class="btn" data-do="all">전체 자료 보기</button>':'')+'</p>'+
    '<div class="ar-try"><p>이런 낱말로 찾아보세요</p><ul>'+['입학식','도서관','서석조','순천향병원','정문'].map(function(w){return '<li><a href="'+U.to.archive(w)+'">'+w+'</a></li>'}).join('')+'</ul></div></div>';
}

/* 조건을 바꾸면: 주소에 남기고 다시 그린다. how: push(뒤로 가기에 남김), swap(지금 주소만 바꿈) */
function go(how,top){
  if(A.url(st)!==A.url(A.read()))try{history[how==='swap'?'replaceState':'pushState'](null,'',A.url(st))}catch(e){if(how!=='swap'){location.href=A.url(st);return}}
  var n=draw();clearTimeout(go.t);go.t=setTimeout(function(){say.textContent=n?'자료 '+n+'건을 찾았습니다.':soon()&&!st.q?st.type.join(', ')+' 자료는 준비 중입니다.':'맞는 자료가 없습니다.'},300);
  if(top!==false&&!$('dialog[open]')){var y=$('.ar-body').getBoundingClientRect().top;if(y<0)scrollBy({top:y-90,behavior:'instant'})}
}
addEventListener('popstate',function(){var n=A.read();if(A.url(n)===A.url(st))return;st=n;   /* 자료 창만 여닫은 이동이면 그대로 둔다 */
  inp.value=st.q;typing=false;draw()});

/* 낱말 */
function look(){clearTimeout(timer);var q=inp.value.trim();if(q===st.q)return;st.q=q;go(typing?'swap':'push',false);typing=true}
inp.addEventListener('input',function(e){clearTimeout(timer);$('.ar-x').hidden=!inp.value;
  timer=setTimeout(function(){var q=inp.value.trim();if(e.isComposing&&q&&!U.records({q:q}).length)return;look()},250)});   /* 글자를 짜 맞추는 중간에는 '없음'을 보이지 않는다 */
inp.addEventListener('change',function(){look();typing=false});
form.addEventListener('submit',function(e){e.preventDefault();look();typing=false;if(matchMedia('(hover:none)').matches)inp.blur()});
$('.ar-x').addEventListener('click',function(){inp.value='';typing=false;look();typing=false;inp.focus()});

/* 유형, 필터, 정렬, 보기 */
$('.ar-tabs').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;st.type=b.dataset.t?[b.dataset.t]:[];go('push')});
ff.addEventListener('submit',function(e){e.preventDefault()});
ff.addEventListener('change',function(e){var i=e.target,k=i.closest('fieldset').dataset.k,l=st[k];if(i.checked)l.push(i.value);else l.splice(l.indexOf(i.value),1);
  l.sort(function(a,b){return opts[k].indexOf(a)-opts[k].indexOf(b)});go('push')});
ff.addEventListener('click',function(e){var b=e.target.closest('.ar-more');if(!b)return;var k=b.closest('fieldset').dataset.k;more[k]=!more[k];filters();if(!b.offsetParent)$('input',b.closest('fieldset')).focus()});
function clear(){F.forEach(function(f){st[f[0]]=[]})}
document.addEventListener('click',function(e){if(e.target.closest('.ar-clear')){var d=$('dialog[open]');clear();go('push');(d?$('[data-close]',d):$('#ar-n')).focus({preventScroll:true})}});
chips.addEventListener('click',function(e){var b=e.target.closest('[data-k]');if(!b)return;var i=$$('[data-k]',chips).indexOf(b),l=st[b.dataset.k];l.splice(l.indexOf(b.dataset.v),1);go('push');var c=$$('[data-k]',chips);(c[Math.min(i,c.length-1)]||$('#ar-n')).focus({preventScroll:true})});
sel.addEventListener('change',function(){st.sort=sel.value;go('push')});
$('.ar-view').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;st.view=b.dataset.v;go('push')});
/* 목록 보기: 줄 어디를 눌러도 그 줄의 자료명 연결을 연다. 키보드와 화면 낭독기에는 자료명 연결 하나만 있다 */
function row(e){var tr=e.target.closest('.rows tbody tr');if(!tr||e.target.closest('a')||String(getSelection()))return;
  var a=$('a',tr);if(e.button===1||e.metaKey||e.ctrlKey||e.shiftKey)window.open(a.href,'_blank');else if(!e.button)a.click()}
box.addEventListener('auxclick',function(e){if(e.button===1)row(e)});
box.addEventListener('click',function(e){var b=e.target.closest('[data-do]');if(!b)return row(e);
  if(b.dataset.do==='again'){inp.focus();inp.select();return}
  clear();st.type=[];if(b.dataset.do==='all'){st.q='';inp.value=''}
  go('push');$('#ar-n').focus({preventScroll:true})});

/* 좁은 화면에서는 필터를 서랍으로 옮긴다 */
var mq=matchMedia('(max-width:900px)'),dr=$('#ar-drawer');
function place(){(mq.matches?$('.ar-slot'):$('.ar-side')).appendChild(ff);if(!mq.matches&&dr.open)dr.close()}
mq.addEventListener('change',place);place();

U.recordList=function(){return A.list(st).map(function(r){return r.id})};   /* 자료 창의 이전·다음 순서: 지금 보이는 결과의 순서 */
inp.value=st.q;draw();
})();
