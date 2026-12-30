/* 학과와 조직: 조직 25건을 연도순으로. 대학·대학원·학과에는 연혁의 신설, 이름 변경 사건을 더한다 */
(function(){
'use strict';
var $=U.$,$$=U.$$,esc=U.esc,S=window.SCH;
function has(y){return U.events({year:y}).length}
/* 연혁 351건에 없고 설명 글에만 연도가 있는 조직. '「순천향 역사」에 1980년 자연과학대학으로 확장·개편했다고 적혀 있습니다.' → '1980년 확장·개편' */
function cited(o){return o.desc.match(/^「.+?」에 (\d{4}년) .+ 확장·개편했다고/)}
function note(o){var m=cited(o);return m?m[1]+' 확장·개편':o.desc.replace(/\.$/,'')}

/* 대학 이름이 바뀐 길: 한 조직(names가 있는 것)의 이름을 쓴 순서대로 */
var uni=S.orgs.filter(function(o){return o.names})[0];
$('#og-name').textContent=uni.name;
$('.og-name ol').innerHTML=uni.names.map(function(a){return '<li><a href="'+U.to.year(a[1])+'"><span class="num" aria-hidden="true">'+a[1]+'</span><b class="t-h2">'+esc(a[0])+'</b><span class="og-t">'+a[1]+'~'+(a[2]||'현재')+'</span><span class="go">'+a[1]+'년 연혁</span></a></li>'}).join('');

var groups=[
 ['단과대학·대학원·학과',['단과대학','대학원'],true],
 ['병원',['병원·의료']],
 ['법인·연구·회사',['법인','연구','회사']]
];
$('.og-body').innerHTML=groups.map(function(g,i){
  var l=S.orgs.filter(function(o){return g[1].indexOf(o.kind)>-1}).map(function(o){return {y:o.start,d:'',t:o.name,n:note(o),x:!!cited(o)}});
  if(g[2])U.events().filter(function(e){return e.dept||/대학원.*(폐지|명칭 변경)/.test(e.text)}).forEach(function(e){
    /* 조직에 이미 있는 대학원 설치는 겹치지 않게 뺀다 */
    if(l.some(function(o){return o.y===e.year&&e.text.indexOf(o.t)===0}))return;
    l.push({y:e.year,d:e.date,t:e.title,n:''})});
  l.sort(function(a,b){return (a.y||9999)-(b.y||9999)||(a.d<b.d?-1:a.d>b.d?1:0)});
  var by=[],last;l.forEach(function(o){if(!last||last.y!==o.y)by.push(last={y:o.y,l:[]});last.l.push(o)});
  return '<section class="og" aria-labelledby="og'+i+'"><h2 id="og'+i+'" class="t-h3">'+g[0]+'</h2><ol>'+by.map(function(b){
    return '<li'+(b.y?' data-y="'+b.y+'"':'')+'><p class="og-y">'+(b.y?'<span class="yn">'+b.y+'</span>':'')+'</p><ul>'+b.l.map(function(o){return '<li><b>'+esc(o.t)+'</b>'+(o.n?'<span>'+esc(o.n)+'</span>':'')+'</li>'}).join('')+'</ul>'+
      (b.y&&has(b.y)&&b.l.some(function(o){return !o.x})?   /* 그해 연혁에 이 줄의 내용이 있을 때만 */
        '<a class="go" href="'+U.to.year(b.y)+'">'+b.y+'년 연혁</a>':'')+'</li>'}).join('')+'</ol></section>'}).join('');

/* 연혁의 「학과 변천 보기」에서 orgs.html#연도 로 들어오면 그해 줄을 밝히고 그 자리로 */
function arrive(){
  $$('.og .on').forEach(function(x){x.classList.remove('on')});
  var m=location.hash.match(/^#(\d{4})/),r=m&&$('.og [data-y="'+m[1]+'"]');$('.back').href=r?U.to.year(m[1]):'history.html';
  if(!r)return;r.classList.add('on');scrollTo({top:r.getBoundingClientRect().top+scrollY-innerHeight*.35,behavior:'instant'});
}
arrive();addEventListener('hashchange',arrive);if(location.hash)document.fonts.ready.then(arrive);
})();
