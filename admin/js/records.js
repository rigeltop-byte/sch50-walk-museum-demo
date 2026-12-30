/* ② 기록관 자료 목록 */
(function(){
const {$,$$,esc,S,mark,vmark,thumb,ST,check,blocked,warns,back,day}=A;let tab='',sel=new Set();
const TABS=['','draft','wait','open'],yr=r=>+(r.dt||'').slice(0,4)||0,dec=r=>yr(r)?Math.floor(yr(r)/10)*10:0;
$('#ty').insertAdjacentHTML('beforeend',A.LIST.ty.map(t=>{const n=D.recs.filter(r=>r.ty===t).length;return '<option value="'+t+'">'+t+' '+n+'건</option>'}).join(''));
[...new Set(D.recs.map(dec).filter(Boolean))].sort().forEach(d=>$('#de').insertAdjacentHTML('beforeend','<option value="'+d+'">'+d+'년대</option>'));
const has=(r,m)=>m==='back'?!!back(r.id):m==='block'?blocked(r):warns(r).some(w=>w[0]===m);
/* 소장처가 없으면 출처의 이름. 주소만 있으면 비어 있음으로 보인다 */
const own=r=>r.ho||(/^https?:/.test(r.so)?'':r.so);
function heads(){
 const c=s=>D.recs.filter(r=>!s||r.st===s).length;
 $('#cnt').textContent='자료 '+D.recs.length+'건 가운데 방문자에게 공개 '+A.shown()+'건';
 $('#tabs').innerHTML=TABS.map(s=>'<button type="button" role="tab" data-t="'+s+'" aria-selected="'+(s===tab)+'" tabindex="'+(s===tab?0:-1)+'">'+(s?ST[s]:'전체')+'<span>'+c(s)+'</span></button>').join('');
 const f=D.recs.filter(r=>has(r,'초상 동의서')).length,b=D.recs.filter(r=>has(r,'back')).length,w=c('wait');
 const hold=A.busy()?'작성 중이거나 검토 중인 '+A.busy()+'건은 다시 승인할 때까지 지난번에 승인한 내용이 방문자에게 보입니다.':'';
 if(S.role==='editor'){$('#now').innerHTML=(b?'돌려받은 자료 '+b+'건을 고쳐 주세요.':f?'초상 동의서가 없는 공개 자료 '+f+'건을 확인해 주세요.':'돌려받은 자료가 없습니다.')+'<small>'+hold+'</small>';
  $('#now-r').innerHTML=(b?'<button class="b" type="button" data-go="back">돌려받은 자료 보기</button>':'')+(f?'<button class="b" type="button" data-go="초상 동의서">동의서 없는 자료 '+f+'건</button>':'')}
 else{$('#now').innerHTML=(w?'검토를 기다리는 자료가 '+w+'건 있습니다.':'검토를 기다리는 자료가 없습니다.')+'<small>'+hold+'</small>';$('#now-r').innerHTML=w?'<a class="b" href="approvals.html">승인 요청 열기</a>':''}
}
const todo=r=>{const x=check(r),b=x.block.filter(i=>i.bad).length,w=x.warn;return (b?'<span class="miss stopx">'+A.IC.stop+'요청 막힘 '+b+'곳</span>':'')+(w.length?'<span class="dim sm">'+w.slice(0,2).map(i=>i[0]).join(', ')+(w.length>2?' 외 '+(w.length-2):'')+'</span>':b?'':'<span class="dim sm">없음</span>')};
function list(){
 const q=$('#q').value.trim(),ty=$('#ty').value,de=$('#de').value,mi=$('#mi').value,vs=$('#vs').value,so=$('#so').value;
 let l=D.recs.filter(r=>(!tab||r.st===tab)&&(!q||(r.t+r.no+r.ho+r.so+' '+(r.fn||'')+' '+A.words(r)).includes(q))&&(!ty||r.ty===ty)&&(!de||dec(r)==de)&&(!vs||r.vs===vs)&&(!mi||has(r,mi)));
 const k=r=>r.dt?r.dt.replace(/\D/g,'').slice(0,8).padEnd(8,'0'):'';
 if(so==='name')l.sort((a,b)=>a.t.localeCompare(b.t,'ko'));
 if(so==='old'||so==='new')l.sort((a,b)=>!k(a)?1:!k(b)?-1:(k(a)<k(b)?-1:k(a)>k(b)?1:0)*(so==='old'?1:-1));
 $('#res').textContent=l.length+'건';$('#em').hidden=!!l.length;
 $('#tb').innerHTML=l.map(r=>'<tr><td><input type="checkbox" data-id="'+r.id+'" aria-label="'+esc(r.t)+' 고르기"'+(sel.has(r.id)?' checked':'')+'></td><td><a href="item.html?id='+r.id+'" tabindex="-1" aria-hidden="true">'+thumb(r)+'</a></td><td><span class="dim sm rno">'+r.no+'</span><a class="n" href="item.html?id='+r.id+'">'+esc(r.t)+'</a></td><td'+(r.dt?'':' class="dim"')+'>'+esc(day(r))+'</td><td>'+r.ty+'</td><td'+(own(r)?'':' class="dim"')+'>'+esc(own(r)||'비어 있음')+'</td><td>'+todo(r)+'</td><td>'+vmark(r.vs)+'</td><td>'+mark(r.st)+(r.st!=='open'||!A.seen(r)&&r.vs==='open'?'<br><span class="dim sm">'+A.pubst(r.id).s+'</span>':'')+(back(r.id)?'<br><span class="miss">돌려받음</span>':'')+'</td></tr>').join('');
 bulk();
}
function bulk(){$('#bulk').hidden=!sel.size;$('#bn').textContent='자료 '+sel.size+'건을 골랐습니다';const v=$$('#tb input');$('#all').checked=v.length&&v.every(i=>i.checked)}
const all=()=>{heads();list()};
$('#tabs').onclick=e=>{const b=e.target.closest('[role=tab]');if(!b)return;tab=b.dataset.t;all();$('#tabs [aria-selected=true]').focus()};
$('#tabs').onkeydown=e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;tab=TABS[(TABS.indexOf(tab)+k+4)%4];all();$('#tabs [aria-selected=true]').focus()};
$('.tools').addEventListener('input',list);
$('#now-r').onclick=e=>{const g=e.target.dataset.go;if(!g)return;tab='';$('#mi').value=g;all()};
$('#tb').addEventListener('change',e=>{const i=e.target.dataset.id;if(i){if(e.target.checked)sel.add(i);else sel.delete(i);bulk()}});
$('#all').onchange=e=>{$$('#tb input').forEach(i=>{i.checked=e.target.checked;if(e.target.checked)sel.add(i.dataset.id);else sel.delete(i.dataset.id)});bulk()};
$('#bx').onclick=()=>{sel.clear();list()};
$('#bulk').addEventListener('click',e=>{const b=e.target.dataset.b;if(!b)return;const x=[...sel].map(A.rec);
 if(b==='wait'){const d=x.filter(r=>r.st==='draft'),can=d.filter(r=>!blocked(r)),no=d.length-can.length;
  can.forEach(r=>A.send({id:r.id,kind:'자료',t:r.t,img:r.im?r.id:'',link:'item.html?id='+r.id,ch:A.diff(r,A.RF),note:'목록에서 함께 요청했습니다.'}));
  A.toast((can.length?can.length+'건의 승인을 요청했습니다.':'요청을 보낸 자료가 없습니다.')+(no?' 막는 곳이 있는 '+no+'건은 자료를 열어 고쳐 주세요.':can.length?'':' 작성 중인 자료만 요청할 수 있습니다.'));sel.clear();all()}
 else A.askWhy({title:'비공개로 바꾸기',text:'고른 자료 '+x.length+'건이 바로 비공개로 바뀌고 방문자 화면에서 빠집니다.',label:'까닭',go:'비공개로 바꾸기'},w=>{x.forEach(r=>A.stop(r.id,w));sel.clear();A.draw();all();A.toast(x.length+'건을 비공개로 바꾸었습니다.')})});
const f=A.q.get('f');if(f)$('#mi').value=f;if(TABS.includes(A.q.get('s')))tab=A.q.get('s');
all();document.addEventListener('role',()=>{all();bulk()});
})();
