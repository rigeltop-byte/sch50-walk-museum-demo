/* ⑦ 참여 관리 */
(function(){
const {$,$$,esc,S,tagm,MSG,news}=A;
/* 처리 상태와 메시지 공개 여부. 자료의 상태와는 따로 센다 */
const mk=s=>s==='wait'?tagm('wait','wait','접수'):s==='open'?tagm('v-open','eye','공개'):tagm('v-closed','closed','숨김');let tab='msg',fl='';
const NOTE='<p class="sm dim">보낸 사람의 이름과 연락처는 '+'전체 관리자만 볼 수 있습니다.</p>';
const POS=[[5,4],[54,7],[11,17],[58,20],[4,30],[52,33],[10,43],[57,46],[5,56],[53,59],[11,69],[58,72],[6,82]];
function msg(){
 const c=s=>MSG.filter(m=>!s||m.st===s).length,can=S.role!=='editor';
 $('#ms').innerHTML=[['','전체'],['wait','접수'],['open','공개'],['closed','숨김']].map(x=>'<button type="button" data-s="'+x[0]+'" aria-pressed="'+(x[0]===fl)+'">'+x[1]+' '+c(x[0])+'</button>').join('');
 $('#mt').innerHTML=MSG.filter(m=>!fl||m.st===fl).sort((a,b)=>(b.st==='wait')-(a.st==='wait')).map(m=>'<tr><td><b>'+esc(m.t)+'</b></td><td>'+m.w+'</td><td>'+mk(m.st)+'</td><td style="text-align:right;white-space:nowrap">'+(can?(m.st!=='open'?'<button type="button" class="b s" data-o="'+m.id+'">공개</button> ':'')+(m.st!=='closed'?'<button type="button" class="b s no" data-c="'+m.id+'">숨기기</button>':''):'<span class="dim sm">'+(m.st==='wait'?'승인 담당자가 확인합니다':'')+'</span>')+'</td></tr>').join('')||'<tr><td colspan="4" class="empty">해당하는 메시지가 없습니다.</td></tr>';
 $('#sky').innerHTML=MSG.map((m,i)=>m.st==='open'?'<p style="left:'+POS[i][0]+'%;top:'+POS[i][1]+'%;opacity:'+(i%3?1:.78)+'">'+esc(m.t)+'</p>':'').join('');
}
const steps=(a,i)=>'<ol class="step">'+a.map((x,k)=>'<li class="'+(k<i?'d':k===i?'c':'')+'">'+x+'</li>').join('')+'</ol>';
function give(){
 const n=+(S.st.give||0),a=['접수','보낸 분과 연락','자료 받음','기록관에 등록'];
 $('#give').innerHTML='<div class="face" style="padding:26px 30px;max-width:860px"><h2 class="h2" style="margin:0">학생증과 수첩</h2>'+steps(a,n)+'<dl class="kv" style="margin-bottom:20px"><dt>자료 종류</dt><dd>물건</dd><dt>대략의 시기</dt><dd>1980년대</dd><dt>보낸 분이 적은 글</dt><dd>학교 다닐 때 쓰던 학생증과 수첩이 있습니다.</dd><dt>연락처</dt><dd>'+(S.role==='chief'?'신청서에서 확인할 수 있습니다':'전체 관리자만 볼 수 있습니다')+'</dd></dl><div class="warn" style="margin-bottom:20px">자료를 받기 전에 <b>기증 약정과 공개 수준</b>를 보낸 분과 정합니다. 약정이 없으면 기록관에 공개할 수 없습니다.</div><p style="display:flex;gap:10px">'+(n<3?'<button type="button" class="b p" id="gn">'+['연락을 시작했습니다','자료를 받았습니다','기록관에 등록하기'][n]+'</button>':'<a class="b p" href="item.html?new">새 자료 등록 화면 열기</a>')+(n?'<button type="button" class="b" id="gb">앞 단계로 되돌리기</button>':'')+'</p></div>';
}
function info(){
 const s=S.st.info||'',can=S.role!=='editor',i=s==='ing'?1:s?2:0;
 $('#info').innerHTML='<div class="face" style="display:grid;grid-template-columns:340px minmax(0,1fr);max-width:1040px"><figure class="dark"><img src="img/welcome_1978.webp" alt="신입생 환영회 사진" style="width:100%;height:230px;object-fit:cover"><figcaption style="padding:14px 18px"><b>신입생 환영회</b><br><span class="dim sm">1978.04.12, 사진</span></figcaption></figure><div style="padding:24px 28px"><h2 class="h2" style="margin:0">사진 속 장소를 알고 있습니다</h2>'+steps(['접수','확인 중',s==='no'?'반영하지 않음':'반영함'],i)+
 '<p style="margin-bottom:16px">이 사진을 찍은 곳이 어디인지 알고 있습니다. 확인할 수 있는 다른 사진도 있습니다.</p><dl class="kv" style="margin-bottom:18px"><dt>지금 자료의 장소 칸</dt><dd><span class="miss">비어 있음</span></dd><dt>연락처</dt><dd>'+(S.role==='chief'?'접수 내용에서 확인할 수 있습니다':'전체 관리자만 볼 수 있습니다')+'</dd></dl>'+
 (s===''?'<button type="button" class="b p" data-i="ing">확인을 시작합니다</button>':s==='ing'?(can?'<div class="f"><label for="why">처리한 까닭<em>필수</em></label><input type="text" id="why" placeholder="무엇을 보고 정했는지 적어 주세요"></div><p style="display:flex;gap:10px"><button type="button" class="b p" data-i="yes">자료에 반영합니다</button><button type="button" class="b" data-i="no">반영하지 않습니다</button><a class="b" href="item.html?id=welcome_1978">자료 열기</a></p>':'<div class="warn">자료를 확인한 뒤 <b>승인 담당자</b>가 반영할지 정합니다.</div><p style="margin-top:14px"><a class="b" href="item.html?id=welcome_1978">자료 열기</a></p>'):'<p><b>'+(s==='yes'?'자료에 반영하기로 했습니다.':'반영하지 않기로 했습니다.')+'</b> '+(s==='yes'?'<a href="item.html?id=welcome_1978">자료를 열어 장소를 적기 →</a>':'')+' <button type="button" class="t" data-i="ing">다시 확인하기</button></p>')+'</div></div>';
}
function all(){
 const n=news();$('#allok').hidden=!n.msg;$('#c1').textContent=MSG.length;$('#c2').textContent=1;$('#c3').textContent=1;
 $('#now').innerHTML=tab==='msg'?(n.msg?'새 축하 메시지 '+n.msg+'건을 읽어 주세요.<small>'+(S.role==='editor'?'공개는 승인 담당자가 합니다. 문제가 있어 보이면 알려 주세요.':'공개하면 바로 메인의 밤하늘에 나타납니다.')+'</small>':'새 축하 메시지를 모두 확인했습니다.<small>지금 '+MSG.filter(m=>m.st==='open').length+'건이 공개되어 있습니다.</small>'):tab==='give'?'기증 신청 1건을 이어서 처리해 주세요.<small>자료를 받으면 기록관에 등록합니다.</small>':(S.st.info&&S.st.info!=='ing'?'보태 준 정보를 모두 처리했습니다.':'보태 준 정보 1건을 확인해 주세요.<small>방문자가 준 정보도 근거를 확인한 뒤에 자료에 넣습니다.</small>');
 msg();give();info();A.draw();['msg','give','info'].forEach(x=>$('#'+x).hidden=x!==tab);
}
const go=A.tabs($('#tabs'),t=>{tab=t;all()});
const set=(m,s)=>{A.addLog('축하 메시지',m.t,'','',s==='open'?'읽어 보고 공개함':'방문자 화면에서 숨김','',s==='open'?'메시지 공개':'메시지 숨김');m.st=s;S.st[m.id]=s;A.save()};
$('#mt').onclick=e=>{const o=e.target.dataset.o,c=e.target.dataset.c;if(!o&&!c)return;const m=MSG.find(x=>x.id===(o||c));set(m,o?'open':'closed');all();A.toast(o?'공개했습니다. 메인에 불빛이 켜졌습니다.':'숨겼습니다.')};
$('#ms').onclick=e=>{const b=e.target.closest('button');if(b){fl=b.dataset.s;msg()}};
$('#allok').onclick=()=>{const w=MSG.filter(m=>m.st==='wait');w.forEach(m=>set(m,'open'));all();A.toast(w.length?w.length+'건을 공개했습니다.':'기다리는 메시지가 없습니다.')};
$('#give').onclick=e=>{const n=+(S.st.give||0);if(e.target.id==='gn'){S.st.give=n+1}else if(e.target.id==='gb'){S.st.give=n-1||0}else return;A.save();all();A.toast('단계를 바꾸었습니다.')};
$('#info').onclick=e=>{const i=e.target.dataset.i;if(!i)return;if((i==='yes'||i==='no')&&!$('#why').value.trim()){$('#why').classList.add('bad');$('#why').focus();A.toast('까닭을 적어야 처리할 수 있습니다.');return}S.st.info=i;A.save();all();A.toast('처리 상태를 바꾸었습니다.')};
go(['give','info'].includes(location.hash.slice(1))?location.hash.slice(1):'msg');document.addEventListener('role',all);
})();
