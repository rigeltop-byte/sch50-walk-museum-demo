/* 순천향을 이끈 사람들: 탭 3개와 같은 크기 카드. 고른 탭은 주소의 ?tab= 에 남긴다 */
(function(){
'use strict';
var $=U.$,$$=U.$$,esc=U.esc,box=$('#leaders');
var TABS=[['dean','학장'],['president','총장'],['chair','이사장']];

/* '제4·5대'에서 숫자만 크게. '초대'는 글자 그대로 */
function no(t){var m=t.no.match(/^제(.+)대$/);return m?'<span class="no">제<b>'+m[1]+'</b>대</span>':'<span class="no first"><b>'+esc(t.no)+'</b></span>'}
function span(t){return '<time>'+t.from+'~</time>'+(t.to==='현재'?t.to:'<time>'+t.to+'</time>')}

function card(p,tab){
  var two=p.terms.length>1;
  return '<li><a class="ld lit-card'+(two?' two':'')+'" href="'+U.to.leader(p.id)+'&amp;tab='+tab+'">'+U.portrait(p.id,{alt:''})+
    '<span class="ld-t"><span class="ld-no">'+p.terms.map(no).join(' ')+' <span class="role">'+p.terms[0].role+'</span></span> '+
    '<strong>'+esc(p.name)+'</strong> '+
    '<span class="ld-w">'+p.terms.map(function(t){return '<span>'+(two?'<em>'+t.no+'</em> ':'')+span(t)+'</span>'}).join(' ')+'</span></span></a></li>';
}
/* 첫 자리에는 그 직책이 시작된 해와 끝난 해를 크게 놓는다 */
function years(l){
  var a=[],b=[];
  l.forEach(function(p){p.terms.forEach(function(t){a.push(t.from);b.push(t.to)})});
  var now=b.indexOf('현재')>-1;
  return '<span class="num">'+a.sort()[0].slice(0,4)+'<span class="to">~</span>'+(now?'':b.sort().pop().slice(0,4))+'</span>'+(now?'<span class="now">현재</span>':'');
}

box.innerHTML='<div class="tabs ld-tabs" role="tablist" aria-label="직책 고르기">'+TABS.map(function(t){
    return '<button type="button" role="tab" id="tab-'+t[0]+'" aria-controls="p-'+t[0]+'">역대 '+t[1]+' <i>'+U.leaders(t[1]).length+'<span class="vh">명</span></i></button>'}).join('')+'</div>'+
  TABS.map(function(t){var l=U.leaders(t[1]);
    return '<section role="tabpanel" id="p-'+t[0]+'" aria-labelledby="tab-'+t[0]+'" hidden><ul class="ld-list"><li class="ld-y"><h2>역대 '+t[1]+'</h2><p>'+years(l)+'</p></li>'+l.map(function(p){return card(p,t[0])}).join('')+'</ul></section>'}).join('');

var tabs=$$('[role=tab]',box);
function show(k,write){
  if(!TABS.some(function(t){return t[0]===k}))k=TABS[0][0];
  tabs.forEach(function(b){var on=b.id==='tab-'+k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
  $$('[role=tabpanel]',box).forEach(function(p){p.hidden=p.id!=='p-'+k});
  if(write)try{history.replaceState(null,'','?tab='+k)}catch(e){}
}
tabs.forEach(function(b,i){
  b.addEventListener('click',function(){show(b.id.slice(4),true)});
  b.addEventListener('keydown',function(e){
    var n=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?tabs.length-1:null;
    if(n===null||U.typing(e))return;
    e.preventDefault();n=tabs[(n+tabs.length)%tabs.length];show(n.id.slice(4),true);n.focus();
  });
});
show(U.param('tab'));
})();
