/* 이끈 사람들 상세: leader.html?id=인물&tab=들어온 탭 */
(function(){
'use strict';
var $=U.$,$$=U.$$,esc=U.esc,main=$('#main');
var TABS=[['dean','학장'],['president','총장'],['chair','이사장']];
var p=U.person(U.param('id'));

/* ---------- 없는 주소 ---------- */
if(!p||!p.terms){
  document.title='인물을 찾지 못했습니다 | 순천향대학교 50주년 디지털 역사관';
  main.innerHTML='<div class="p-head pn-none"><h1>인물을 찾지 못했습니다</h1><p>주소가 바뀌었거나 잘못 적혔을 수 있습니다. 아래 목록에서 다시 찾아 주세요.</p><ul>'+
    TABS.map(function(t){return '<li><a class="go" href="leaders.html?tab='+t[0]+'">역대 '+t[1]+'</a></li>'}).join('')+'</ul></div>';
  return;
}
document.title=p.name+' | 순천향을 이끈 사람들 | 순천향대학교 50주년 디지털 역사관';

/* 들어온 탭. 없거나 그 직책을 맡지 않았으면 첫 직함을 따른다 */
function has(t){return p.terms.some(function(x){return x.role===t[1]})}
var tab=TABS.filter(function(t){return t[0]===U.param('tab')&&has(t)})[0]||TABS.filter(function(t){return t[1]===p.terms[0].role})[0];
var terms=p.terms.slice().sort(function(a,b){return a.from<b.from?-1:1});

function when(a,b){return '<time>'+a+'~</time><wbr>'+(b==='현재'?b:'<time>'+b+'</time>')}

/* ---------- 재임 기간의 연혁 고르기 ---------- */
function inTerm(e){var m=e.date.slice(0,7);return p.terms.some(function(t){return m>=t.from&&(t.to==='현재'||m<=t.to)})}
function mine(e){return e.people&&e.people.indexOf(p.id)>-1&&/취임/.test(e.title)}
/* 본인 취임이 어느 재임의 것인지. 대수가 재임 표기와 다르면 -1(여기서는 빼고, 연혁 화면에는 그대로 있다) */
function termOf(e){
  var m=e.title.match(/제\s*(\d+)대/),k=-1;
  p.terms.some(function(t,i){
    var n=(t.no.match(/\d+/g)||[1]).map(Number),d=m?+m[1]:1;
    if(e.title.indexOf(t.role)<0||!(/~/.test(t.no)?d>=n[0]&&d<=n[1]:n.indexOf(d)>-1))return false;
    k=i;return true;
  });
  return k;
}
/* 취임과 주요 사건을 먼저 넣고, 남는 자리는 재임 기간에 고르게 퍼지도록 채운다 */
function pick(n){
  var all=U.tenureEvents(p.id,999);
  if(p.during)return all;
  /* 본인 취임은 재임마다 첫 줄만. 연임 취임은 연혁 화면에서 본다 */
  var seen={};
  all=all.filter(function(e){if(!mine(e))return true;var k=termOf(e);if(k<0||seen[k])return false;return seen[k]=true});
  if(all.length<=n)return all;
  var out=all.filter(mine);
  all.forEach(function(e){if(e.major&&out.length<n&&out.indexOf(e)<0)out.push(e)});
  function gap(e){return Math.min.apply(0,out.map(function(o){return Math.abs(at(o.date)-at(e.date))}))}
  while(out.length<n){
    var rest=all.filter(function(e){return out.indexOf(e)<0});
    out.push(out.length?rest.reduce(function(a,b){return gap(b)>gap(a)?b:a}):rest[0]);
  }
  return all.filter(function(e){return out.indexOf(e)>-1});
}

/* ---------- 연도 자: 1978~2028 위에 재임 기간을 켠다 ---------- */
var A=1978,Z=2028;
function at(d,end){var y=+d.slice(0,4),m=+d.slice(5,7)||1;return y+(end?m:m-1)/12+(d.length>7?(+d.slice(8)-1)/365:0)}
function pc(v){return (Math.max(A,Math.min(Z,v))-A)/(Z-A)*100}
function ruler(evs){
  var h='',y,d=new Date(),now=d.getFullYear()+(d.getMonth()+1)/12;
  for(y=A;y<=Z;y++)h+='<u class="'+(y%10===8?'d':'')+'" style="left:'+pc(y)+'%"></u>'+(y%10===8?'<s class="'+(y%20===8?'mid':'')+'" style="left:'+pc(y)+'%">'+y+'</s>':'');
  terms.forEach(function(t,i){
    var a=pc(at(t.from)),b=pc(t.to==='현재'?now:at(t.to,1));
    h+='<b class="tm'+(i%2?' up':'')+(t.to==='현재'?' on':'')+(a>90?' end':'')+'" style="left:'+a+'%;width:'+(b-a)+'%"><span>'+t.no+' '+t.role+'</span></b>';
  });
  evs.forEach(function(e,i){h+='<i data-i="'+i+'" style="left:'+pc(at(e.date))+'%"></i>'});
  return '<div class="tl'+(terms.length>1?' two':'')+'" aria-hidden="true"><div>'+h+'</div></div>';
}

/* ---------- 머리: 큰 초상이 있는 분과 작은 사진만 있는 분 ---------- */
/* 약력. 시기를 모르는 줄은 내용만 놓는다 */
function bio(){return p.bio?'<section class="bio"><h2 class="t-h3">약력</h2><ul>'+p.bio.map(function(b){return '<li>'+(b[0]?'<time>'+b[0]+'</time> ':'')+'<span>'+esc(b[1])+'</span></li>'}).join('')+'</ul></section>':''}
var back='<a class="back" href="leaders.html?tab='+tab[0]+'">순천향을 이끈 사람들</a>';
function head(){
  if(p.portrait)return '<header class="pf"><div class="pf-im">'+U.photo(p.portrait,{ratio:'auto',link:true,alt:'책상 앞에 앉은 '+p.name,eager:true,sizes:'(max-width:900px) 100vw, 50vw'})+'</div>'+
    '<div class="pf-t">'+back+'<p class="ttl">'+esc(p.title)+'</p><h1>'+esc(p.name)+'</h1><p class="life"><time>'+p.life+'</time></p><p class="line">'+esc(p.line)+'</p>'+
    bio()+'</div></header>';
  var one=terms.length===1;
  return '<header class="ps"><p class="ps-y num" aria-hidden="true">'+terms[0].from.slice(0,4)+'</p>'+back+
    '<div class="ps-in">'+U.portrait(p.id)+'<div class="ps-t">'+(one?'<p class="ttl">'+esc(p.title)+'</p>':'<p class="ttl">'+roles().join(' · ')+'</p>')+'<h1>'+esc(p.name)+'</h1>'+
    (one?'<p class="ps-w">'+when(terms[0].from,terms[0].to)+'</p>':'<ul class="ps-l">'+terms.map(function(t){return '<li><span>'+t.no+' '+t.role+'</span> <span>'+when(t.from,t.to)+'</span></li>'}).join('')+'</ul>')+
    '</div>'+bio()+'</div></header>';
}
function roles(){return terms.map(function(t){return t.role}).filter(function(r,i,l){return l.indexOf(r)===i})}

/* ---------- 재임 기간의 순천향 ---------- */
function during(){
  var l=pick(8),all=U.events().filter(inTerm);
  if(!l.length&&!all.length)return '';
  return '<section class="wrap du"><h2 class="t-h2">재임 기간의 순천향</h2>'+ruler(l)+
    '<ol class="du-l">'+l.map(function(e,i){return '<li><a href="'+U.to.year(e.year)+'" data-i="'+i+'"><time>'+e.date+'</time><span class="go">'+esc(e.title)+'</span></a></li>'}).join('')+'</ol>'+
    (all.length>l.length?'<p class="du-m"><a class="go" href="'+U.to.year((l[0]||all[0]).year)+'">이 시기 연혁 모두 보기</a></p>':'')+campus()+'</section>';
}

/* ---------- 재임마다 그해의 캠퍼스 ----------
   세상을 떠난 달에 재임이 끝난 분에게는 '퇴임'이라 하지 않는다. 캠퍼스 화면의 범위 밖의 해는 뺀다 */
function campus(){
  var end=p.life&&p.life.split('~')[1]||'';
  function one(y,w){return U.campusYear(y)?'<a class="go" href="'+U.to.campus(y)+'"><time>'+y+'</time> '+w+'</a>':''}
  var l=terms.map(function(t){
    var a=+t.from.slice(0,4),now=t.to==='현재',b=now?U.campusTo:+t.to.slice(0,4);
    var h=one(a,'취임한 해의 캠퍼스')+(now?one(b,'지금의 캠퍼스'):b===a?'':one(b,end&&end.slice(0,7)===t.to?'재임 마지막 해의 캠퍼스':'퇴임한 해의 캠퍼스'));
    return h?'<li><span>'+t.no+' '+t.role+'</span><p>'+h+'</p></li>':'';
  }).join('');
  return l?'<ul class="du-c">'+l+'</ul>':'';
}

/* ---------- 관련 기록 ---------- */
function records(){
  var l=p.records.map(U.record).filter(Boolean);
  if(!l.length)return '';
  return '<section class="wrap rc'+(l.length===1?' solo':'')+'"><h2 class="t-h2">관련 기록</h2><ul>'+l.map(function(r){
    return '<li><a class="lit-card" href="'+U.to.record(r.id)+'">'+U.photo(r.photo,{ratio:'3/2',color:true,alt:'',sizes:l.length===1?'(max-width:900px) 100vw, 62vw':'(max-width:600px) 100vw, (max-width:900px) 50vw, 33vw'})+
      '<h3>'+esc(r.title)+'</h3><p>'+esc(U.when(r))+' · '+r.type+'</p></a></li>'}).join('')+'</ul></section>';
}

/* ---------- 이전 인물, 다음 인물 ---------- */
function near(){
  var l=U.leaders(tab[1]),i=l.map(function(x){return x.id}).indexOf(p.id);
  function one(q,cls,label){
    if(!q)return '<span></span>';
    return '<a class="nb '+cls+' lit-card" href="'+U.to.leader(q.id)+'&amp;tab='+tab[0]+'">'+U.portrait(q.id,{alt:''})+'<span><small>'+label+'</small> <strong>'+esc(q.name)+'</strong> <em>'+q.terms.map(function(t){return t.no}).join(', ')+' '+tab[1]+'</em></span></a>';
  }
  return '<nav class="wrap nbs" aria-label="역대 '+tab[1]+' 이전, 다음 인물">'+one(l[i-1],'pv','이전 인물')+one(l[i+1],'nx','다음 인물')+'</nav>';
}

main.classList.toggle('has-pf',!!p.portrait);
main.innerHTML=head()+during()+records()+near();

/* 사건 줄을 짚으면 자 위의 그 자리가 켜진다 */
$$('.du-l a').forEach(function(a){
  var dot=$('.tl i[data-i="'+a.dataset.i+'"]');
  function on(v){return function(){dot.classList.toggle('on',v)}}
  a.addEventListener('pointerenter',on(true));a.addEventListener('pointerleave',on(false));
  a.addEventListener('focus',on(true));a.addEventListener('blur',on(false));
});
})();
