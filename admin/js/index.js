/* ① 오늘 할 일 */
(function(){
const {$,esc,S,mark,rec,pending,news,log,check}=A;
const d0=new Date();$('.crumb').textContent=d0.getFullYear()+'년 '+(d0.getMonth()+1)+'월 '+d0.getDate()+'일 '+'일월화수목금토'[d0.getDay()]+'요일';
/* 막는 것을 먼저, 없으면 알리는 것을 한 문장으로 */
const gap=r=>{const x=check(r),b=x.block.filter(i=>i.bad);return b.length?'승인 요청을 막는 곳이 있습니다. '+b[0].why:x.warn.length?'보완하면 좋은 곳: '+x.warn.slice(0,3).map(i=>i[1]).join(', ')+'.':'막는 곳이 없습니다. 승인을 요청해 주세요.'};
function draw(){
 const ed=S.role==='editor',p=pending(),n=news(),bk=D.recs.filter(r=>A.back(r.id)),dr=D.recs.filter(r=>r.st==='draft'&&!A.back(r.id)),nosrc=!S.st.story5;
 let f;
 if(ed){
  f=bk.length?{im:bk[0].im?bk[0].id:'campus_2023',h:'가장 먼저',big:'돌려받은 자료 '+bk.length+'건을 고쳐서 다시 보내 주세요.',why:'「'+bk[0].t+'」에 승인 담당자가 의견을 남겼습니다. '+A.back(bk[0].id)[6],a:['item.html?id='+bk[0].id,'자료 고치기'],st:'draft'}
  :dr.length?{im:dr[0].im?dr[0].id:'campus_2023',h:'가장 먼저',big:'작성 중인 자료 '+dr.length+'건을 마치고 승인을 요청해 주세요.',why:'「'+dr[0].t+'」부터 이어서 쓰면 됩니다. '+gap(dr[0]),a:['item.html?id='+dr[0].id,'이어서 쓰기'],st:'draft'}
  :{im:'library_front',h:'가장 먼저',big:'도서관 이야기를 이어서 써 주세요.',why:nosrc?'네 번째 단락에 출처를 고르지 않았습니다.':'요청한 내용의 결과를 확인해 주세요.',a:['story.html','이야기 열기'],st:S.st.story5||'draft'};
 }else if(p.length){const r=p[p.length-1];
  f={im:r.img||'campus_2023',h:'가장 먼저',big:'검토를 기다리는 요청이 '+p.length+'건 있습니다.',why:'가장 오래 기다린 것은 '+r.kind+' 「'+r.t+'」입니다. '+r.note,a:['approvals.html?r='+r.id,'열어서 확인하기'],st:'wait'};
 }else f={im:'campus_2023',h:'승인',big:'기다리는 승인 요청이 없습니다.',why:'방문자가 보낸 메시지와 자료를 확인해 주세요.',a:['participation.html','참여 보기'],st:'open'};
 $('#first').innerHTML='<section class="first"><figure class="dark"><img src="img/'+(f.im==='p_seoseokjo'?'portrait_seo':f.im)+'.webp" alt=""'+(f.im.startsWith('p_')?' style="object-position:50% 18%"':rec(f.im)&&f.im!=='library_front'?' style="object-position:50% 6%"':'')+'></figure><div class="tx"><h2>'+f.h+' '+mark(f.st)+'</h2><p class="big">'+esc(f.big)+'</p><p class="why">'+esc(f.why)+'</p><p class="go"><a class="b p" href="'+f.a[0]+'">'+f.a[1]+'</a>'+(ed?'<a class="b" href="item.html?new">새 자료 등록</a>':'<a class="b" href="approvals.html">요청 모두 보기</a>')+'</p></div></section>';
 let t=[];
 if(ed){
  $('#todo-h').textContent='이어서 할 일';
  bk.slice(1).forEach(r=>t.push(['draft',r.t,'자료. 돌려받음. '+A.back(r.id)[6],'item.html?id='+r.id,'자료 고치기']));
  (bk.length?dr:dr.slice(1)).forEach(r=>t.push(['draft',r.t,'자료. '+gap(r),'item.html?id='+r.id,'이어서 쓰기']));
  A.E.filter(e=>A.back(e.k)).forEach(e=>t.push(['draft',e.t,'연혁. 돌려받음. '+A.back(e.k)[6],'timeline.html?k='+e.k,'연혁 고치기']));
  A.P.filter(e=>A.back(e.k)).forEach(e=>t.push(['draft',e.n,'이끈 사람들. 돌려받음. '+A.back(e.k)[6],'people.html?p='+e.n,'인물 고치기']));
  const s5=A.back('story5');t.push([S.st.story5||'draft','한 호실에서 시작된 도서관','이야기. '+(s5?'돌려받음. '+s5[6]:nosrc?'네 번째 단락에 출처를 고르지 않았습니다.':'요청한 내용의 결과를 확인해 주세요.'),'story.html','이야기 열기']);
 }else{
  $('#todo-h').textContent=p.length?'검토를 기다리는 요청':'이어서 할 일';
  p.forEach(r=>t.push(['wait',r.t,r.kind+'. '+r.note,'approvals.html?r='+r.id,'확인하기']));
 }
 /* 엑셀로 일괄 등록한 묶음 */
 const bu=S.bulk&&S.bulk.last;if(bu&&S.role!=='approver'&&!(S.imp.find(m=>m.id===bu.id)||{}).undo)t[ed?'unshift':'push'](['draft','일괄 등록한 '+bu.t+'건','자료 '+bu.n.rec+'건, 동의서 '+bu.n.cs+'건, 연혁 '+bu.n.ev+'건. 승인을 요청하기 전에 확인해 주세요.','bulk.html?r','결과 보기']);
 const wn=[n.msg&&'축하 메시지 '+n.msg+'건',n.give&&'사료 기증 신청 '+n.give+'건',n.info&&'정보 보태기 '+n.info+'건'].filter(Boolean);
 if(wn.length)t.push(['new','방문자가 보낸 것 '+(n.msg+n.give+n.info)+'건',wn.join(', '),'participation.html','참여 보기']);
 $('#todo').innerHTML=t.map(x=>'<li>'+(x[0]==='new'?A.tagm('wait','wait','접수'):mark(x[0]))+'<span><b>'+esc(x[1])+'</b><span class="dim">'+esc(x[2])+'</span></span><a class="b s" href="'+x[3]+'">'+x[4]+'</a></li>').join('');
 const c=m=>D.recs.filter(r=>A.warns(r).some(w=>w[0]===m)).length,ne=A.E.filter(e=>!e.sr.length).length,np=A.P.filter(p=>!p.sr.length).length,nl=D.stories.filter(s=>!s[3]).length;
 $('#fill').innerHTML=[
  [c('초상 동의서'),'얼굴이 보이는데 초상 동의서가 없는 공개 자료','동의서를 붙이거나 공개 수준을 다시 정합니다.','records.html?f=초상 동의서','자료 보기'],
  [c('수집 경위'),'수집 경위가 확인 중인 자료','어디에서 어떻게 받은 자료인지 확인합니다.','records.html?f=수집 경위','자료 보기'],
  [c('시기'),'시기가 비어 있는 자료','방문자 화면에서 시기 미상으로 나옵니다.','records.html?f=시기','자료 보기'],
  [c('소장처'),'소장처가 비어 있는 자료','방문자 화면에서 소장처 줄이 빠진 채로 나옵니다. 책에서 옮긴 자료는 출처가 나옵니다.','records.html?f=소장처','자료 보기'],
  [ne,'근거 자료를 잇지 않은 연혁','기록관 자료에서 골라 잇습니다.','timeline.html?f=noe','연혁 보기'],
  [np,'근거 자료를 잇지 않은 인물','약력과 재임 기간을 확인한 자료를 잇습니다.','people.html','인물 보기'],
  [D.stories.length-1,'원고가 없는 이야기','제목과 한 줄 요약만 공개되어 있습니다. '+(nl?nl+'편은 요약도 비어 있습니다.':''),'story.html#list','이야기 보기'],
  [1,'사진이 없는 인물','김정옥 이사장의 사진을 찾고 있습니다.','people.html?p=김정옥','인물 보기']
 ].filter(r=>r[0]).map(r=>'<tr><td>'+r[0]+'</td><td><b>'+r[1]+'</b><br><span class="dim">'+r[2]+'</span></td><td style="text-align:right;white-space:nowrap"><a href="'+r[3]+'">'+r[4]+' →</a></td></tr>').join('');
 $('#logs').innerHTML=log().slice(0,5).map(l=>'<li><time>'+l[0]+' '+l[1]+'</time>'+esc(l[3])+'<br>'+(l[5]?'<b>'+l[8]+'</b> '+(l[4]!==l[5]?mark(l[5]):''):'<span class="dim sm">'+esc(l[6])+'</span>')+'</li>').join('');
 $('#sum').innerHTML=[['기록관 자료',A.shown()+'건'],['연혁',D.events.length+'건'],['50개 이야기',D.stories.length+'편'],['이끈 사람들',A.P.filter(A.pubP).length+'명'],['축하 메시지',A.MSG.filter(m=>m.st==='open').length+'건']].map(x=>'<dt>'+x[0]+'</dt><dd style="text-align:right;font-weight:600">'+x[1]+'</dd>').join('');
}
draw();document.addEventListener('role',draw);
$('#reset').onclick=()=>A.reset();
})();
