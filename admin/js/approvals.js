/* ⑨ 승인 요청과 작업 기록 */
(function(){
const {$,$$,esc,S,mark,vmark,VS,IC,pending,log,check,rec}=A;let sel=A.q.get('r'),tab='req';
/* 자료: 규칙 셋과 권리 정보, 동의서를 그 자리에서 본다 */
function rights(r){
 const x=check(r),bad=x.block.filter(i=>i.bad);
 return '<h3 class="side-h" style="margin-top:24px">권리와 공개</h3><dl class="kv rts"><dt>공개 수준</dt><dd>'+vmark(r.vs)+(r.vs==='limit'?' <span>사유: '+(esc(r.vr)||'비어 있음')+'</span>':'')+'</dd><dt>권리 상태</dt><dd>'+esc(r.rs||'비어 있음')+(r.rh?', '+esc(r.rh):'')+'</dd><dt>알아볼 수 있는 얼굴</dt><dd>'+(r.fc?'있음':'없음')+'</dd><dt>개인정보 노출</dt><dd>'+(r.pv?'보임':'보이지 않음')+'</dd><dt>내려받기</dt><dd>'+(r.dl?'허락':'허락하지 않음')+'</dd><dt>동의·허락서</dt><dd>'+(r.cs.length?r.cs.map(c=>'<span class="csv"><span>'+esc(c[0]||'종류 비어 있음')+' 동의서, '+esc(c[1]||'범위 비어 있음')+(c[2]?', '+esc(c[2]):'')+(c[4]?', <span class="miss">중지 요청 '+c[4]+'</span>':'')+'</span>'+(c[3]?'<button type="button" class="b s" data-consent="'+esc(c[3])+'">동의서 열기</button>':'<span class="miss">파일 없음</span>')+'</span>').join(''):'<span class="dim">붙인 동의서가 없습니다</span>')+'</dd></dl>'+
 '<h3 class="side-h" style="margin-top:24px">승인하기 전에 볼 것</h3><ul class="oks">'+x.block.map(i=>'<li class="'+(i.bad?'stop':'')+'">'+(i.bad?IC.stop+'<span><b>막는 것</b> '+esc(i.t)+'. '+esc(i.why)+'</span>':IC.ok+'<span>'+i.ok+'</span>')+'</li>').join('')+x.warn.map(w=>'<li class="x">'+IC.no+'<span><b>알리는 것</b> '+esc(w[1])+'</span></li>').join('')+'</ul>';
}
function req(){
 const p=pending(),ed=S.role==='editor';if(!p.some(r=>r.id===sel))sel=p.length?p[p.length-1].id:null;
 $('#c').textContent=p.length;$('#h1').textContent=ed?'내가 보낸 요청':'승인 요청과 작업 기록';
 $('#li').innerHTML=p.map(r=>'<button type="button" class="pick" data-r="'+r.id+'" aria-current="'+(r.id===sel)+'" style="display:grid;grid-template-columns:64px 1fr;gap:14px;align-items:center">'+(r.img?'<img class="th" src="img/'+r.img+'.webp" alt="" style="object-position:50% 20%">':'<span class="th doc">'+r.kind+'</span>')+'<span><b style="font-weight:600">'+esc(r.t)+'</b><br><span class="sm dim">'+r.kind+', '+r.when+'<br>'+A.pubst(r.id).s+'</span></span></button>').join('')||'<p class="empty">기다리는 요청이 없습니다.</p>';
 const r=p.find(x=>x.id===sel);
 if(!r){$('#det').innerHTML='<p class="empty">요청을 모두 처리했습니다.</p>';return}
 const ps=A.pubst(r.id),R=rec(r.id),stop=R&&check(R).block.some(i=>i.bad),bad=(r.ok||[]).filter(o=>!o[1]).length,o=A.find(r.id);
 $('#det').innerHTML='<div style="display:flex;gap:16px;align-items:center;margin-bottom:4px"><h2>'+esc(r.t)+'</h2>'+mark('wait')+'<a href="'+r.link+'" style="margin-left:auto;white-space:nowrap">편집 화면에서 보기 →</a></div><p class="dim">'+(o&&o.no?o.no+', ':'')+r.kind+', 등록 담당자가 '+r.when+'에 요청</p>'+A.pubbox(r.id)+'<p style="margin:0 0 20px">'+esc(r.note)+'</p>'+
 (r.past?'<p class="sm" style="border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:10px 0;margin-bottom:20px">'+esc(r.past)+'</p>':'')+
 '<h3 class="side-h">'+(ps.on?'지난 승인본과 고친 내용':'바뀐 내용')+'</h3>'+(r.ch.map(c=>'<div class="cmp"><div><small>'+c[0]+(ps.on?', 지난 승인본':', 고치기 전')+'</small><span'+(c[1]==='비어 있음'?' class="dim"':'')+'>'+esc(c[1])+'</span></div><div><small>'+c[0]+', 고친 뒤</small>'+esc(c[2])+'</div></div>').join('')||'<p class="dim">바뀐 내용 없이 다시 확인을 요청했습니다.</p>')+
 (R?rights(R):'<h3 class="side-h" style="margin-top:24px">승인하기 전에 볼 것</h3><ul class="oks">'+r.ok.map(o=>'<li class="'+(o[1]?'':'x')+'">'+(o[1]?IC.ok:IC.no)+esc(o[0])+'</li>').join('')+'</ul>')+'<div style="height:24px"></div>'+
 (ed?'<button type="button" class="b" id="take">요청 거두기</button>':'<div class="f"><label for="op">의견<em>돌려보낼 때 필수</em></label><textarea id="op" rows="2" placeholder="무엇을 어떻게 고치면 되는지 적어 주세요"></textarea></div><p style="display:flex;gap:10px;align-items:center"><button type="button" class="b p" id="ok"'+(stop?' disabled':'')+'>'+(R&&R.vs!=='open'?'승인하기 ('+VS[R.vs]+')':bad?'확인했으니 승인하고 공개':'승인하고 공개')+'</button><button type="button" class="b no" id="ng">의견과 함께 돌려보내기</button></p>'+(stop?'<p class="miss" style="margin-top:10px">막는 것이 있어 승인할 수 없습니다. 의견을 적어 돌려보내 주세요.</p>':''));
}
const ACT={'승인 요청':'wait','승인':'open','반려':'back','공개 중지':'closed','요청 거둠':'back','되돌리기':'back'};
function logs(){
 const a=$('#lr').value,b=$('#lk').value,c=$('#la').value,l=log().filter(x=>(!a||x[1]===a)&&(!b||x[2]===b)&&(!c||x[8]===c));$('#ln').textContent=l.length+'건';
 $('#lt').innerHTML=l.map(x=>'<tr><td>'+x[0]+'</td><td>'+x[1]+'</td><td>'+x[2]+'</td><td><b>'+esc(x[3])+'</b></td><td>'+(ACT[x[8]]?A.tagm('ac-'+ACT[x[8]],ACT[x[8]],x[8]):'<span class="dim">'+x[8]+'</span>')+(x[9]?'<br><span class="sm dim">공개 수준 '+VS[x[9]]+'</span>':'')+'</td><td>'+(x[5]&&x[4]!==x[5]?'<span style="display:flex;gap:9px;align-items:center">'+(x[4]?mark(x[4])+'<span class="dim">→</span>':'')+mark(x[5])+'</span>':'<span class="dim">그대로</span>')+'</td><td>'+esc(x[6])+'</td></tr>').join('')||'<tr><td colspan="7" class="empty">해당하는 기록이 없습니다.</td></tr>';
}
const Y='할 수 있음',N='할 수 없음';
$('#rt').innerHTML=[['자료, 이야기, 연혁, 인물 쓰고 고치기',Y,Y,Y],['엑셀로 일괄 등록, 한 묶음 되돌리기',Y,'보기만',Y],['조직과 공간의 이름과 다른 표기 고치기',Y,Y,Y],['자료와 연표 목록 내보내기',Y,Y,Y],['승인 요청 보내기',Y,Y,Y],['승인하고 공개하기, 돌려보내기',N,Y,Y],['방문자 화면에서 바로 내리기(공개 중지)',N,Y,Y],['축하 메시지 공개와 숨기기',N,Y,Y],['메인 구성 고치기','보기만',Y,Y],['작업 기록 보기',N,Y,Y],['운영 통계 보기',Y,Y,Y],['운영 통계 내려받기',N,Y,Y],['방문자의 이름과 연락처 보기',N,N,Y],['역할과 권한 정하기',N,N,Y]].map(r=>'<tr><td><b>'+r[0]+'</b></td>'+r.slice(1).map(c=>'<td class="'+(c===Y?'y':'n_')+'">'+c+'</td>').join('')+'</tr>').join('');
function now(){
 const p=pending(),ed=S.role==='editor';
 $('#now').innerHTML=tab==='log'?'누가 언제 무엇을 바꾸었는지 확인합니다.<small>승인 요청, 승인, 반려와 그 까닭이 지워지지 않고 쌓입니다.</small>':tab==='roles'?'담당자마다 할 수 있는 일을 확인해 주세요.<small>쓰는 사람과 승인하는 사람을 나누어 잘못된 내용이 바로 공개되지 않게 합니다.</small>':ed?(p.length?'보낸 요청 '+p.length+'건을 승인 담당자가 검토하고 있습니다.<small>더 고칠 것이 있으면 요청을 거두고 다시 보낼 수 있습니다.</small>':'보낸 요청이 모두 처리되었습니다.'):p.length?'요청 '+p.length+'건을 읽고 승인하거나 돌려보내 주세요.<small>승인하기 전까지 방문자에게는 지난번에 승인한 내용이 보입니다. 권리나 개인정보 문제가 있으면 바로 내립니다.</small>':'기다리는 요청이 없습니다.';
}
const all=()=>{req();logs();now()};
const go=A.tabs($('#tabs'),t=>{tab=t;['req','log','roles'].forEach(x=>$('#s-'+x).hidden=x!==t);now()});
const pre=()=>{const h=location.hash.slice(1),r=S.role;go(h==='roles'&&r==='chief'?'roles':h==='log'&&r!=='editor'?'log':'req')};
$('#li').onclick=e=>{const b=e.target.closest('[data-r]');if(b){sel=b.dataset.r;req();$('#det').scrollTop=0;$('#li [aria-current=true]').focus()}};
$('#lr').onchange=$('#lk').onchange=$('#la').onchange=logs;
const done=(act,why,msg)=>{A.decide(sel,act,why);sel=null;all();A.toast(msg)};
$('#det').addEventListener('click',e=>{const i=e.target.id,R=rec(sel);
 if(i==='ok')done('승인',$('#op').value.trim()||'확인하고 승인함',R&&R.vs!=='open'?'승인했습니다. '+VS[R.vs]+' 자료라 방문자 화면에는 나오지 않습니다.':'승인했습니다. 방문자 화면에 공개했습니다.');
 if(i==='ng'){const v=$('#op').value.trim();if(!v){$('#op').classList.add('bad');$('#op').focus();A.toast('의견을 적어야 돌려보낼 수 있습니다.');return}done('반려',v,'등록 담당자에게 돌려보냈습니다. 작성 중으로 돌아가고 의견은 승인 기록에 남습니다.')}
 if(i==='take')done('요청 거둠','요청을 거둠','요청을 거두었습니다. 작성 중으로 돌아갑니다.')});
all();pre();addEventListener('hashchange',pre);document.addEventListener('role',()=>{all();pre()});document.addEventListener('down',all);
})();
