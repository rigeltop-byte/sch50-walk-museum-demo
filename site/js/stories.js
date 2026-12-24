/* 50개 이야기 목록. 주소: stories.html?era=0~4 (U.era의 번호), 더 보기를 누른 상태는 ?more=1 */
(function(){
'use strict';
var FIRST=12,list=U.$('#list'),more=U.$('#more'),btn=U.$('button',more),now=U.$('#now'),tabs=U.$('#tabs'),say=U.$('#say'),era,all,count,wait;

/* 사진이 없으면 연도로 채운다 */
function yearBox(s){
  return '<span class="yb num" aria-hidden="true">'+s.year+(/^\d{4}년대/.test(s.when)?'<small>년대</small>':'')+'</span>';
}
/* 썸네일은 처음부터 원본 색. 사진이 그때의 장면이 아닌 이야기는 사진 이름을, 이용 조건이 있는 사진은 그것까지 사진 위에 적는다 */
function photo(s,i){
  var c=U.caption(s);
  return '<span class="st-ph">'+U.photo(s.photo,{ratio:'3/2',set:'o',lit:true,alt:'',eager:i<3,sizes:'(max-width:520px) 100vw, (max-width:900px) 50vw, 33vw'})+
    (c.show||c.credit?'<span class="st-cap"><span class="vh">사진 </span>'+U.esc(c.text)+(c.credit?'<small>'+U.esc(c.credit)+'</small>':'')+'</span>':'')+'</span>';
}
function card(s,i){
  return '<li><a class="lit-card st-card" href="'+U.to.story(s.no)+'">'+
    (s.photo?photo(s,i):yearBox(s))+
    '<span class="yn st-when">'+U.esc(s.when)+'</span><h2>'+U.esc(s.title)+'</h2>'+(s.line?'<p>'+U.esc(s.line)+'</p>':'')+'</a></li>';
}
function read(){var e=U.param('era');era=/^[0-4]$/.test(e)?+e:null;all=U.param('more')==='1'}
function url(e,m){var a=[];if(e!=null)a.push('era='+e);if(m)a.push('more=1');return 'stories.html'+(a.length?'?'+a.join('&'):'')}
/* 주소만 바꾼다. 못 바꾸는 환경이면 그 주소로 간다 */
function put(u,push){try{history[push?'pushState':'replaceState'](null,'',u);return true}catch(e){return false}}

function draw(){
  var l=era==null?U.stories():U.stories({era:era}),n=era==null&&!all?FIRST:l.length;
  tabs.innerHTML='<a href="stories.html"'+(era==null?' aria-current="true"':'')+'>전체 <i>'+SCH.stories.length+'</i></a>'+SCH.eras.map(function(e,i){return '<a href="'+url(i)+'" data-era="'+i+'"'+(era===i?' aria-current="true"':'')+'>'+e[0]+' <i>'+U.stories({era:i}).length+'</i></a>'}).join('');
  list.innerHTML=l.slice(0,n).map(card).join('');
  more.hidden=n>=l.length;U.$('i',btn).textContent=(l.length-n)+'편';
  var e=era==null?null:U.era(era);
  now.innerHTML=e?'<b class="yn">'+e.range+'</b> '+U.esc(e.line):'';
  count=(e?e.name:'전체')+', '+l.length+'편'+(n<l.length?' 가운데 '+n+'편':'');
  watch();
  document.title=(e?e.name+', ':'')+'50개 이야기 | 순천향대학교 50주년 디지털 역사관';
}
/* 마우스가 없는 기기에서는 화면 가운데에 온 줄의 사진이 밝아진다 */
var io=matchMedia('(hover:none)').matches&&window.IntersectionObserver&&new IntersectionObserver(function(es){es.forEach(function(x){U.$('.ph,.yb',x.target).classList.toggle('on',x.isIntersecting)})},{rootMargin:'-46% 0px -46% 0px'});
function watch(){if(!io)return;io.disconnect();U.$$('.st-card',list).forEach(function(x){io.observe(x)})}
/* 고른 시대와 편수를 화면낭독기에 알린다. 초점이 옮겨 가며 읽는 말과 겹치지 않게 조금 늦춘다 */
function tell(){clearTimeout(wait);say.textContent='';wait=setTimeout(function(){say.textContent=count},300)}
tabs.addEventListener('click',function(ev){
  var a=ev.target.closest('a');if(!a||ev.metaKey||ev.ctrlKey||ev.shiftKey)return;
  if(!put(a.getAttribute('href'),true))return;
  ev.preventDefault();read();draw();U.$('[aria-current]',tabs).focus({preventScroll:true});tell();
});
btn.addEventListener('click',function(){
  all=true;put(url(era,true));
  var l=U.stories();list.insertAdjacentHTML('beforeend',l.slice(FIRST).map(card).join(''));
  watch();more.hidden=true;U.$$('a',list)[FIRST].focus({preventScroll:true});
});
addEventListener('popstate',function(){read();draw();tell()});
read();draw();
})();
