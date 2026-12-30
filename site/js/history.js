/* 연혁: 시대 고르기, 주제 거르기, 연도 축, 사건 목록. 주소는 history.html?era=1~5&cat=분류#연도 */
(function(){
'use strict';
var $=U.$,$$=U.$$,esc=U.esc,S=window.SCH,main=$('#main'),tabs=$('.eras'),hero=$('.hero'),flt=$('.flt'),ax=$('.ax'),list=$('.years'),end=$('.hy-end'),say=$('#say');
var narrow=matchMedia('(max-width:900px)'),era=0,cat='',cur=0,years=[],lock=0,lockT;
var N=S.eras.length,GRAD=/대학원.*(폐지|명칭 변경)/;   /* 대학원 폐지, 이름 변경에도 「학과 변천 보기」를 붙인다 */

/* ---------- 그리기 ---------- */
function big(r){return '<span class="num" aria-hidden="true">'+r+'</span>'}
/* 2000~2013은 현수막을 잘라 낸 판을 쓴다(메인과 같다) */
function shot(e){return e.photo==='anniversary_2008'?'anniversary_walk':e.photo}
function href(i){return 'history.html?era='+(i+1)+(cat?'&cat='+encodeURIComponent(cat):'')}
function span(i){var e=U.era(i),l=U.events({era:i});return [Math.min(e.from,l[0].year),i===N-1?l[l.length-1].year:e.to]}

function drawTabs(){
  tabs.innerHTML=S.eras.map(function(x,i){var e=U.era(i),s=span(i),b='';for(var y=s[0];y<=s[1];y++)b+='<u data-y="'+y+'"></u>';
    return '<a href="'+href(i)+'" data-era="'+i+'"><b>'+esc(e.name).replace(/ (\S+)$/,' <br>$1')+'</b><span class="yn">'+e.range+'</span><span class="bars" aria-hidden="true">'+b+'</span><small><i></i>건</small></a>'}).join('');
  flt.innerHTML=[''].concat(S.cats).map(function(c){return '<button type="button" data-cat="'+esc(c)+'">'+(c?esc(c):'전체')+' <i></i></button>'}).join('');
}
/* 시대 막대는 그해 사건 수. 주제를 고르면 그 주제만 센다 */
function markTabs(){
  $$('a',tabs).forEach(function(a,i){var l=U.events({era:i,cat:cat}),n={};l.forEach(function(e){n[e.year]=(n[e.year]||0)+1});
    a.href=href(i);i===era?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');
    $('small i',a).textContent=l.length;$$('u',a).forEach(function(u){u.style.setProperty('--n',n[u.dataset.y]||0)})});
  $$('button',flt).forEach(function(b){var n=U.events({era:era,cat:b.dataset.cat}).length;b.setAttribute('aria-pressed',b.dataset.cat===cat);b.classList.toggle('zero',!n);$('i',b).textContent=n;
    if(b.dataset.cat===cat)flt.scrollLeft=b.offsetLeft-(flt.clientWidth-b.offsetWidth)/2});
}
function drawHero(){
  var e=U.era(era);
  hero.innerHTML=U.photo(shot(e),{ratio:'auto',link:true,cls:'hero-p',eager:true,sizes:'(max-width:900px) 100vw, 68vw'})+
    '<div class="hero-t">'+big(e.range)+'<h2 id="era-name" tabindex="-1">'+esc(e.name)+'<span class="vh"> '+e.range+'</span></h2><p>'+esc(e.line)+'</p></div>';
}
function links(e){
  var h=e.stories.map(function(no){var s=U.story(no);return s?'<li><span>관련 이야기</span><a class="go" href="'+U.to.story(no)+'">'+esc(s.title).replace(/’(?=[가-힣])/g,'’\u2060')+'</a></li>':''});
  h=h.concat(e.people.map(function(id){var p=U.person(id);return p?'<li><span>관련 인물</span><a class="go" href="'+U.to.leader(id)+'">'+esc(p.name)+'</a></li>':''}));
  if(e.dept||GRAD.test(e.text))h.push('<li><span>학과와 조직</span><a class="go" href="orgs.html#'+e.year+'">학과 변천 보기</a></li>');
  U.campusIn(e.title,e.text).forEach(function(b){h.push('<li><span>장소</span><a class="go" href="'+U.to.campus(b)+'">'+esc(b)+', 지도에서 보기</a></li>')});
  h=h.join('');return h?'<ul class="rel">'+h+'</ul>':'';
}
/* 사진을 찍은 달이 사건의 달과 다르면 사진 이름과 날짜를 밝힌다 */
function other(e){var r=e.photo&&U.record(SCH.pics[e.photo].rec||e.photo);return r&&/^\d{4}\.\d\d/.test(r.when)&&r.when.slice(0,7)!==e.date.slice(0,7)?'<span class="mj-c">'+esc(r.title)+', '+r.when+'</span>':''}
function row(e){
  var t='<time datetime="'+e.date.replace(/\./g,'-')+'">'+e.md+'</time>';
  if(!e.major)return '<li class="ev">'+t+'<p class="ev-t">'+esc(e.title).replace(/([」’”])(?=[가-힣])/g,'$1\u2060')+'</p>'+links(e)+'</li>';
  var p=e.photo&&U.photo(e.photo,{ratio:'3/2',color:true,link:true,sizes:'(max-width:900px) 100vw, 30vw'});
  return '<li class="ev mj'+(p?' has':'')+'">'+t+(p?'<div class="mj-p">'+p+other(e)+'</div>':'')+'<div class="mj-b"><h3>'+esc(e.title)+'</h3>'+(e.desc?'<p>'+esc(e.desc)+'</p>':'')+links(e)+'</div></li>';
}
function drawList(){
  var l=U.events({era:era,cat:cat}),all={},by={};
  U.events({era:era}).forEach(function(e){all[e.year]=1});l.forEach(function(e){(by[e.year]=by[e.year]||[]).push(e)});
  years=Object.keys(by).map(Number);cur=0;
  ax.hidden=!l.length;
  ax.innerHTML='<ol>'+Object.keys(all).map(function(y){var n=(by[y]||[]).length,t='<span>'+y+'</span><u style="--n:'+n+'"></u>';
    return '<li>'+(n?'<a href="#'+y+'" data-y="'+y+'" aria-label="'+y+'년, '+n+'건">'+t+'</a>':'<span class="no" aria-hidden="true">'+t+'</span>')+'</li>'}).join('')+'</ol><q aria-hidden="true"></q>';
  list.innerHTML=years.map(function(y){return '<section class="yr" id="y'+y+'" data-y="'+y+'" aria-labelledby="h'+y+'"><div class="yr-h"><h2 id="h'+y+'" tabindex="-1" aria-label="'+y+'년, '+by[y].length+'건"><span class="num">'+y+'</span></h2>'+(U.campusYear(y)?'<a class="go yr-c" href="'+U.to.campus(y)+'"><span class="vh">'+y+'년, </span>이 해의 캠퍼스 보기</a>':'')+'</div><ol>'+by[y].map(row).join('')+'</ol></section>'}).join('')||empty();
}
function empty(){
  var o=S.eras.map(function(x,i){return {i:i,n:U.events({era:i,cat:cat}).length}}).filter(function(x){return x.n});
  return '<div class="none"><p class="t-h3">「'+esc(U.era(era).name)+'」 시대에서 ‘'+esc(cat)+'’ 사건을 찾지 못했습니다.</p><p>다른 시대에서 볼 수 있습니다.</p><ul>'+
    o.map(function(x){var e=U.era(x.i);return '<li><a class="go" href="'+href(x.i)+'" data-era="'+x.i+'" data-top>'+esc(e.name)+' '+x.n+'건</a></li>'}).join('')+'</ul><button type="button" class="btn" data-all>이 시대 전체 보기</button></div>';
}
function drawEnd(){
  var last=era===N-1,i=last?0:era+1,e=U.era(i);
  end.innerHTML='<a class="next lit-card" href="'+href(i)+'" data-era="'+i+'" data-top>'+U.photo(shot(e),{ratio:'auto',lit:true,alt:'',cls:'next-p',sizes:'(max-width:900px) 100vw, 68vw'})+
    '<span class="next-t"><small>'+(last?'처음 시대로 돌아가기':'다음 시대')+'</small>'+big(e.range)+'<span class="go">'+esc(e.name)+'<span class="vh"> '+e.range+'</span></span></span></a>'+
    '<p class="wrap hy-more"><a class="go" href="stories.html">'+(last?'50개 이야기 이어서 보기':'50개 이야기 보기')+'</a><button type="button" class="go up" data-up>시대 다시 고르기</button></p>';
}
function draw(){markTabs();drawHero();drawList();drawEnd();mark(years[0]||0);tell()}
function tell(){say.textContent=U.era(era).name+', '+(cat||'전체')+' '+U.events({era:era,cat:cat}).length+'건'}

/* ---------- 옮겨 다니기 ---------- */
function off(){return $('.top').offsetHeight+(narrow.matches?ax.offsetHeight:flt.offsetHeight)}
function near(y){return years.reduce(function(a,b){return Math.abs(b-y)<Math.abs(a-y)?b:a},years[0])}
function top(el){return el.getBoundingClientRect().top+scrollY}
function to(t,quick){t=Math.max(0,Math.round(t));scrollTo({top:t,behavior:quick||U.calm||Math.abs(t-scrollY)>innerHeight*2.5?'instant':'smooth'})}
function go(y,quick){if(!years.length)return;y=near(y);var s=$('#y'+y);hold(y,quick?150:900);mark(y);to(top(s)-off(),quick);return s}
function hold(y,ms){lock=y;clearTimeout(lockT);lockT=setTimeout(function(){lock=0;var e=$('#y'+y);if(!e||Math.abs(e.getBoundingClientRect().top-off())>4)read();save()},ms)}
function mark(y){
  if(!y||y===cur)return;cur=y;
  $$('.yr',list).forEach(function(s){s.classList.toggle('on',+s.dataset.y===y)});
  $$('a',ax).forEach(function(a){var on=+a.dataset.y===y;on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');
    if(on)place(a)});
}
/* 지금 연도 옆에 빛 막대를 놓고, 축이 다 보이지 않는 화면에서는 그 연도가 보이게 축을 굴린다 */
function place(a,quick){
  a=a||$('[aria-current]',ax);if(!a)return;var how=quick||U.calm?'instant':'smooth',l=a.parentNode,o=$('ol',ax);
  ax.style.setProperty('--at',l.offsetTop+a.offsetHeight/2+'px');
  if(narrow.matches)o.scrollTo({left:l.offsetLeft-(o.clientWidth-a.offsetWidth)/2,behavior:how});
  else if(ax.scrollHeight>ax.clientHeight+1)ax.scrollTo({top:l.offsetTop-(ax.clientHeight-a.offsetHeight)/2,behavior:how});
}
/* 붙박이 줄 바로 아래에 걸린 해가 지금 연도 */
function read(){
  if(lock||!years.length)return;var line=off()+90,y=years[0];
  $$('.yr',list).forEach(function(s){if(s.getBoundingClientRect().top<=line)y=+s.dataset.y});mark(y);
}
var tick=false,saveT;
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(function(){tick=false;read()})}clearTimeout(saveT);saveT=setTimeout(save,250)},{passive:true});
['wheel','touchmove'].forEach(function(n){addEventListener(n,function(){lock=0},{passive:true})});
var sizeT;addEventListener('resize',function(){cancelAnimationFrame(sizeT);sizeT=requestAnimationFrame(function(){read();place(null,true)})});

/* ---------- 주소 ---------- */
function url(y){return location.pathname+'?era='+(era+1)+(cat?'&cat='+encodeURIComponent(cat):'')+(y?'#'+y:'')}
function inList(){var s=$('.yr',list);return s&&s.getBoundingClientRect().top<off()+60?cur:0}
/* 자료 창이 열려 있는 동안의 방문 기록은 창의 것이라 고쳐 쓰지 않는다. 창을 열기 직전에 지금 자리를 적어 둔다 */
var at='';
function shown(){return !!$('dialog[open]')||!!(history.state&&history.state.rec)||!!U.param('rec')}
function bare(){return location.href.replace(/([?&])rec=[^&#]*&?/,'$1').replace(/[?&](?=#|$)/,'')}
function save(){clearTimeout(saveT);saveT=0;if(shown())return;try{history.replaceState({y:scrollY},'',url(inList()))}catch(e){}at=bare()}
/* 방문 기록은 화면이 실제로 바뀔 때만 쌓는다 */
function push(){clearTimeout(saveT);save();return function(y){try{history.pushState({y:scrollY},'',url(y))}catch(e){}at=bare()}}
function fromUrl(){
  var h=location.hash.match(/^#y?(\d{4})/),e=parseInt(U.param('era'),10)-1,c=U.param('cat');
  cat=S.cats.indexOf(c)>-1?c:'';era=h?U.eraOf(+h[1]):e>=0&&e<N?e:0;return h?+h[1]:0;
}
function arrive(){var y=fromUrl(),st=history.state;draw();if(st&&st.y!=null)scrollTo({top:st.y,behavior:'instant'});else if(y)go(y,true);else scrollTo({top:0,behavior:'instant'});read();at=bare()}

function setEra(i,up){if(i===era)return;var p=push();era=i;draw();hero.classList.remove('lamp');void hero.offsetWidth;hero.classList.add('lamp');
  if(up){to(top(hero)-$('.top').offsetHeight,true);$('#era-name').focus({preventScroll:true})}p(0)}
function setCat(c){var y=cur,deep=inList(),p=push();cat=c;markTabs();drawList();drawEnd();tell();mark(years[0]||0);
  if(deep){if(years.length)go(y,true);else to(top($('.hy'))-$('.top').offsetHeight,true)}p(deep&&years.length?cur:0)}

document.addEventListener('click',function(e){
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var t=e.target,a;
  if(t.closest('main a[href*="record.html"]')){if(saveT||lock)save();return}   /* 아직 적지 않은 자리가 있으면 적는다. 이 뒤에 record-modal.js가 창을 연다 */
  if(a=t.closest('[data-era]')){e.preventDefault();setEra(+a.dataset.era,a.hasAttribute('data-top'));return}
  if(a=t.closest('[data-cat]')){if(a.dataset.cat!==cat)setCat(a.dataset.cat);return}
  if(t.closest('[data-all]')){setCat('');$('button',flt).focus({preventScroll:true});return}
  if(t.closest('[data-up]')){to(0,false);$('a',tabs).focus({preventScroll:true});return}
  if(a=t.closest('.ax a')){e.preventDefault();var y=+a.dataset.y,same=lock===y,p,s;
    if(!same){p=push();same=location.pathname+location.search+location.hash===url(y)}
    s=go(y);if(!same)p(y);if(!e.detail)$('h2',s).focus({preventScroll:true})}
});
/* 왼쪽·오른쪽 화살표: 시대 탭 위에서는 옆 탭으로, 다른 연결이나 단추 위에서는 그대로, 그 밖에서는 앞뒤 해로 */
document.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,a;if(!d||U.typing(e))return;
  if(a=e.target.closest('.eras a')){e.preventDefault();a=$$('a',tabs)[+a.dataset.era+d];if(a)a.focus();return}
  if(!years.length||e.target.closest('a,button,summary,label,[contenteditable],dialog'))return;e.preventDefault();
  var s=go(inList()||d<0?years[Math.max(0,Math.min(years.length-1,years.indexOf(cur)+d))]:years[0],true);
  if(e.target.closest('.yr h2'))$('h2',s).focus({preventScroll:true})});

history.scrollRestoration='manual';
drawTabs();arrive();
addEventListener('popstate',function(){if(bare()!==at)arrive()});   /* 자료 창만 여닫은 이동이면 보던 자리에 그대로 둔다 */
/* 글꼴이 늦게 들어와 줄이 바뀌면, 아직 아무것도 누르거나 굴리지 않았을 때만 자리를 다시 맞춘다 */
var busy=false,st0=history.state&&history.state.y,y0=/^#y?\d{4}/.test(location.hash)?cur:0;
['wheel','touchstart','keydown','pointerdown'].forEach(function(n){addEventListener(n,function(){busy=true},{passive:true,once:true})});
document.fonts.ready.then(function(){if(busy)return;if(st0!=null)scrollTo({top:st0,behavior:'instant'});else if(y0)go(y0,true)});
})();
