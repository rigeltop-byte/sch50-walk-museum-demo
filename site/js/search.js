/* 검색 화면: 이야기, 연혁, 인물, 장소, 기록관 자료를 함께 찾아 종류별로 보여 준다. 주소는 search.html?q=낱말
   찾는 일은 U.searchAll이 하고, 여기서는 그리기와 찾은 낱말 표시, 더 보기를 맡는다 */
(function(){
'use strict';
var $=U.$,$$=U.$$,esc=U.esc,S=window.SCH,out=$('.se-out'),inp=$('#se-q'),say=$('.se-say'),x=$('.ar-x'),FIRST=6,q='',found,more={},typing=false,timer,wait;
/* [자료 이름, 화면 이름, 세는 말, 처음 보이는 수] */
var KIND=[['stories','이야기','편',5],['events','연혁','건',FIRST],['people','인물','명',FIRST],['places','장소','곳',FIRST],['records','기록관 자료','건',FIRST]];

/* ---------- 찾은 낱말 표시 ----------
   찾기와 같은 규칙으로 견준다: 띄어쓰기, 대소문자, 문장 부호를 가리지 않고, 다른 이름(S.alias)도 표시한다 */
var ALIAS=S.alias.map(function(g){return g.map(U.norm)}),keys=[];
function forms(k){var l=[k];ALIAS.forEach(function(g){if(g.indexOf(k)>-1)l=l.concat(g)});
  var n=k.replace(/(박사|교수|총장|이사장|학장|선생님|님)$/,'');if(n!==k&&S.peopleOrder.some(function(id){return S.people[id].name===n}))l.push(n);return l}
function setKeys(){var all=U.norm(q),l=q.split(/\s+/).map(U.norm).filter(Boolean);keys=[all?forms(all):[],l.length>1?l.reduce(function(a,k){return a.concat(forms(k))},[]):[]]}
function spans(t){
  var h='',at=[],r=[];for(var i=0;i<t.length;i++){var c=U.norm(t[i]);for(var j=0;j<c.length;j++){h+=c[j];at.push(i)}}
  keys.some(function(set){set.forEach(function(k){for(var i=k?h.indexOf(k):-1;i>-1;i=h.indexOf(k,i+1))if(!/^\d{1,2}(월|일)/.test(k)||!/\d/.test(h[i-1]||''))r.push([at[i],at[i+k.length-1]+1])});return r.length});   /* 통째로 맞은 것이 있으면 그것만 */
  r.sort(function(a,b){return a[0]-b[0]||b[1]-a[1]});
  return r.reduce(function(o,s){var z=o[o.length-1];if(z&&s[0]<=z[1])z[1]=Math.max(z[1],s[1]);else o.push(s.slice());return o},[]);
}
function mark(t){t=String(t||'').normalize('NFC');var o='',p=0;spans(t).forEach(function(s){o+=esc(t.slice(p,s[0]))+'<mark>'+esc(t.slice(s[0],s[1]))+'</mark>';p=s[1]});return (o+esc(t.slice(p))).replace(/([」’”])(?=[가-힣])/g,'$1\u2060')}   /* 묶음표와 조사 사이에서 줄이 나뉘지 않게 */
/* 줄에 보이는 글에 찾은 낱말이 없으면, 어디에서 맞았는지 한 줄로 알린다. more는 [이름, 글]의 배열 */
function why(seen,more){
  if(seen.some(function(t){return t&&spans(t).length}))return '';
  for(var i=0;i<more.length;i++){var t=more[i][1]&&more[i][1].normalize('NFC'),s=t&&spans(t)[0];if(!s)continue;
    var a=t.lastIndexOf(' ',Math.max(0,s[0]-22)),b=t.indexOf(' ',s[1]+26);a=s[0]<30||a<0?0:a+1;if(b<0||t.length-s[1]<34)b=t.length;
    return '<span class="se-w"><i>'+more[i][0]+'</i>'+(a?'…':'')+mark(t.slice(a,b))+(b<t.length?'…':'')+'</span>'}
  return '';
}

/* ---------- 줄 모양 ---------- */
function names(l){return l.map(function(id){return U.person(id).name}).join(', ')}
var ROW={
  stories:function(s){var b=S.storyBody[s.no],m=[];
    if(b){m.push(['본문',b.question],['본문',b.intro]);b.sections.forEach(function(z){m.push(['본문',z.title]);z.blocks.forEach(function(k){m.push(['본문',k.text],['사진',k.title],['본문',(k.lines||[]).join(', ')]);(k.items||[]).forEach(function(i){m.push(['사진',i.title])})})});b.refs.forEach(function(r){m.push(['참고 자료',r])})}
    m.push(['관련 인물',names(s.people)]);s.events.forEach(function(id){var e=U.event(id);m.push(['관련 연혁',e.title],['관련 연혁',e.desc])});m.push(['시대',U.era(s.era).name],['사진',s.cap?s.cap.title:'']);
    return '<a class="se-st" href="'+U.to.story(s.no)+'"><span class="yn">'+mark(s.when)+'</span><span class="se-m"><b>'+mark(s.title)+'</b><span>'+mark(s.line)+'</span>'+why([s.when,s.title,s.line],m)+'</span></a>'},
  events:function(e){
    return '<a class="se-ev" href="'+U.to.year(e.year)+'"><time datetime="'+e.date.replace(/\./g,'-')+'">'+mark(e.date)+'</time><span class="se-m"><b>'+mark(e.title)+'</b>'+why([e.date,e.title,e.cat],[['설명',e.desc],['원문',e.text],['관련 인물',names(e.people)],['시대',U.era(e.era).name]])+'</span><span class="se-c">'+mark(e.cat)+'</span></a>'},
  people:function(p){var t=p.terms.map(function(t){return (t.no+' '+t.role).trim()+' '+t.from+'~'+t.to}),b=(p.bio||[]).map(function(b){return ['약력',b.filter(Boolean).join(' ')]});
    return '<a class="se-pe lit-card" href="'+U.to.leader(p.id)+'">'+U.portrait(p.id,{alt:''})+'<span class="se-m"><b>'+mark(p.name)+'</b>'+t.map(function(v){return '<span>'+mark(v)+'</span>'}).join('')+why([p.name].concat(t),[['소개',p.title],['소개',p.line]].concat(b))+'</span></a>'},
  /* 장소: 건물 이름, 사용승인 연도, 한 줄. 누르면 지도의 그 건물. */
  places:function(b){
    return '<a class="se-st" href="'+U.to.campus(b.name)+'"><span class="yn">사용승인 '+b.year+'년</span><span class="se-m"><b>'+mark(b.name)+'</b>'+(b.one?'<span>'+mark(b.one)+'</span>':'')+why([b.name,b.one],[['다른 이름',b.names.slice(1).join(', ')]])+'<span class="vh">지도에서 보기</span></span></a>'},
  records:function(r){
    return '<a class="se-re lit-card" href="'+U.to.record(r.id)+'">'+U.arc.thumb(r,'160px')+'<span class="se-m"><b>'+mark(r.title)+'</b><span><span class="yn">'+mark(U.when(r))+'</span> <span>'+mark(r.type)+'</span></span>'+
      U.arc.credit(r)+why([r.title,U.when(r),r.type],[['설명',r.desc],['장소',r.place],['장소',r.places.join(', ')],['인물·조직',r.who.join(', ')],['주제어',r.terms.join(', ')],['성과',r.perf.join(', ')],['관련어',r.tags.join(', ')],['내용',(r.card||[]).concat(r.lines||[]).join(', ')],['출처',U.credit(r)],['만든 사람',r.creator],['소장처',r.holder]])+(U.arc.tag(r)?'<span class="vh">'+esc(U.arc.tag(r).slice(2))+'</span>':'')+'</span></a>'}
};

/* ---------- 결과 ---------- */
function section(k){
  var l=found[k[0]],n=l.length;if(!n)return '';
  var on=more[k[0]]||n<=k[3]+1;   /* 하나만 남으면 단추 대신 바로 보인다 */
  return '<section id="se-'+k[0]+'" aria-labelledby="h-'+k[0]+'"><div class="se-h"><h2 id="h-'+k[0]+'" tabindex="-1">'+k[1]+' <span class="yn">'+n+'</span><span class="vh">'+k[2]+'</span></h2>'+(k[0]==='records'?'<a class="go" href="'+U.to.archive(q)+'">기록관에서 좁혀 보기</a>':k[0]==='places'?'<a class="go" href="'+U.to.campus()+'">캠퍼스 지도 보기</a>':'')+'</div><ul class="se-l '+k[0]+'">'+l.map(function(o,i){return '<li'+(on||i<k[3]?'':' hidden')+'>'+ROW[k[0]](o)+'</li>'}).join('')+'</ul>'+
    (on?'':'<button type="button" class="btn se-more" data-k="'+k[0]+'">'+k[1]+' '+(n-k[3])+k[2]+' 더 보기</button>')+'</section>';
}
function result(){
  return '<div class="se-body"><div class="se-top"><p class="se-n"><b>‘'+esc(q)+'’</b> 검색 결과 <span class="yn">'+found.total+'</span>건</p><nav aria-label="종류별 결과"><ul>'+KIND.map(function(k){var n=found[k[0]].length,t=k[1]+' <i class="yn">'+n+'</i>';
    return '<li>'+(n?'<a href="#se-'+k[0]+'">'+t+'</a>':'<span>'+t+'</span>')+'</li>'}).join('')+'</ul></nav></div><div class="se-main">'+KIND.map(section).join('')+'</div></div>';
}
/* 검색어 없이 들어온 화면: 무엇을 찾을 수 있는지 */
function words(l){return '<ul class="se-try">'+l.map(function(w){return '<li><a class="btn" href="'+U.to.search(w)+'">'+esc(w)+'</a></li>'}).join('')+'</ul>'}
function first(){
  var l=[['이야기',S.stories.length+'편','대학의 50년을 제목과 요약, 본문에서 찾습니다.','stories.html','50개 이야기 보기'],['연혁',U.events().length+'건','날짜와 사건, 분류로 찾습니다. 1978년 3월처럼 넣어도 됩니다.','history.html','연혁 보기'],['인물',S.peopleOrder.length+'명','역대 학장과 총장, 이사장을 이름과 직위로 찾습니다.','leaders.html','이끈 사람들 보기'],['장소',S.buildings.length+'곳','캠퍼스의 건물을 이름'+(window.SCH_CAMPUS_STORY?'과 한 줄 소개로':'으로')+' 찾습니다.',U.to.campus(),'캠퍼스 지도 보기'],['기록관 자료',S.records.length+'건','사진과 문서, 간행물을 자료명과 장소, 주제어로 찾습니다.','archive.html','기록관 보기']];
  return '<div class="se-first"><section><h2 class="t-h3">이런 낱말로 찾아보세요</h2>'+words(['도서관','입학식','서석조','순천향병원','종합대학','1978년'])+'</section><section><h2 class="t-h3">함께 찾는 것</h2><dl>'+l.map(function(r){return '<div><dt>'+r[0]+' <span class="yn">'+r[1]+'</span></dt><dd><span>'+r[2]+'</span><a class="go" href="'+r[3]+'">'+r[4]+'</a></dd></div>'}).join('')+'</dl></section></div>';
}
/* 결과가 없을 때: 낱말을 나누거나 줄여서 결과가 나오는 것을 세 개까지 권한다 */
function near(){
  if(/[<>{}="]/.test(q))return [];
  var o=[],seen=[];function sum(w){return U.norm(w).length<2?0:U.searchAll(w).total}
  function add(w){var n=sum(w);if(n&&seen.indexOf(U.norm(w))<0&&o.length<3){seen.push(U.norm(w));o.push([w,n])}return n}
  var l=q.split(/\s+/).filter(Boolean).slice(0,8);if(l.length>1)l.forEach(add);
  l.forEach(function(w){if(w.length>20)w=w.slice(0,20);
    if(sum(w))return;   /* 낱말 하나만으로도 나오면 줄이지 않는다 */
    [function(i){return w.slice(0,w.length-i)},function(i){return w.slice(i)}].forEach(function(cut){   /* 뒤에서, 앞에서 한 글자씩 */
      for(var i=1;w.length-i>1;i++){var n=sum(cut(i));if(!n)continue;if(sum(cut(i+1))>=n*3)i++;add(cut(i));break}})});
  return o;
}
function empty(){
  var n=near();
  return '<div class="se-none"><h2 class="t-h2">‘'+esc(q)+'’에 맞는 내용이 없습니다</h2>'+
    (n.length?'<p>이렇게 넣으면 결과가 나옵니다.</p><ul class="se-try">'+n.map(function(w){return '<li><a class="btn" href="'+U.to.search(w[0])+'">'+esc(w[0])+' <i class="yn">'+w[1]+'</i></a></li>'}).join('')+'</ul>':'<p>낱말을 짧게 줄이거나 다른 이름으로 넣어 보세요. 옛 이름과 지금 이름은 어느 쪽으로 넣어도 됩니다.</p>'+words(['도서관','입학식','서석조','순천향병원']))+
    '<p class="se-go"><a class="go" href="archive.html">순천향기록관 둘러보기</a><a class="go" href="history.html">연혁에서 연도로 찾기</a></p></div>';
}
function draw(){
  found=U.searchAll(q);setKeys();x.hidden=!inp.value;
  out.innerHTML=!q?first():found.total?result():empty();
  document.title=(q?'‘'+q+'’ 검색 결과 | ':'')+'검색 | 순천향대학교 50주년 디지털 역사관';
}
U.recordList=function(){return found?found.records.map(function(r){return r.id}):[]};   /* 자료 창의 이전·다음 순서 */
function tell(){clearTimeout(wait);wait=setTimeout(function(){say.textContent=!q?'':found.total?'검색 결과 '+found.total+'건. '+KIND.filter(function(k){return found[k[0]].length}).map(function(k){return k[1]+' '+found[k[0]].length+k[2]}).join(', '):'맞는 내용이 없습니다.'},400)}

/* ---------- 주소 ---------- */
function read(){q=U.param('q').trim().slice(0,60);more=history.state&&history.state.more||{}}
function go(how){try{history[how](null,'',U.to.search(q))}catch(e){if(how==='pushState'){location.href=U.to.search(q);return}}more={};draw();tell()}
function look(){clearTimeout(timer);var v=inp.value.trim();x.hidden=!inp.value;if(v===q)return;q=v;go(typing?'replaceState':'pushState');typing=true}
inp.addEventListener('input',function(e){clearTimeout(timer);x.hidden=!inp.value;timer=setTimeout(function(){var v=inp.value.trim();if(e.isComposing&&v&&!U.searchAll(v).total)return;look()},300)});   /* 글자를 짜 맞추는 중간에는 '없음'을 보이지 않는다 */
inp.addEventListener('change',function(){look();typing=false});
$('.ar-find').addEventListener('submit',function(e){e.preventDefault();look();typing=false;if(matchMedia('(hover:none)').matches)inp.blur()});
x.addEventListener('click',function(){inp.value='';typing=false;look();typing=false;inp.focus()});
addEventListener('popstate',function(){var was=q,m=more;read();if(q===was&&JSON.stringify(m)===JSON.stringify(more))return;   /* 자료 창만 여닫은 이동이면 그대로 둔다 */
  inp.value=q;typing=false;draw();if(q!==was)tell()});

out.addEventListener('click',function(e){
  var b=e.target.closest('.se-more'),a=e.target.closest('nav a');
  if(b){var k=b.dataset.k,s=b.parentNode,l=$$('li[hidden]',s);l.forEach(function(i){i.hidden=false});b.remove();$('a',l[0]).focus({preventScroll:true});more[k]=1;
    var o={},h=history.state;for(var n in h)o[n]=h[n];o.more=more;try{history.replaceState(o,'')}catch(x){}return}   /* 다른 화면에 다녀와도 펼친 채로 */
  if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();var t=$('h2',$(a.hash));t.parentNode.scrollIntoView({behavior:U.calm?'instant':'smooth',block:'start'});t.focus({preventScroll:true})}
});
read();inp.value=q;draw();if(q)tell();
})();
