/* 공용: 왼쪽 메뉴, 역할, 상태와 공개 수준, 승인 규칙, 승인 기록, 화면 사이에 이어지는 값 */
(function(){
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEY='sch-admin-4',copy=o=>JSON.parse(JSON.stringify(o));
/* st 상태, ed 지금 고치는 값, base 마지막으로 승인한 값(승인본), pb 방문자에게 보이는지(승인본의 「방문자에게 보임」), add·addE 새로 쓴 자료와 연혁,
   al 고친 다른 표기, so 이야기 순서, set 화면 설정, imp 일괄 등록 기록, seq 새 항목 차례 */
const START={role:'editor',st:{},ed:{},base:{},pb:{},add:[],addE:[],hide:{},log:[],req:[],al:{},so:null,set:{},imp:[],seq:0};
let S;try{S=Object.assign(copy(START),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=copy(START)}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* ---- 고르는 값 ---- */
const ROLE={editor:'등록 담당자',approver:'승인 담당자',chief:'전체 관리자'};
const ST={draft:'작성 중',wait:'검토 중',open:'공개'};
const VS={open:'공개',limit:'제한 공개',closed:'비공개'};
const LIST={ty:['사진','문서','간행물','영상·음성','구술','박물·기념품','홈페이지 공개 자료'],
 rs:['대학 보유','권리자 허락','저작권 만료·공공저작물','외부 공개 자료','확인 중','권리 미확보'],
 aq:['부서 이관','개인 기증','단체 기증','구술 채록','웹 수집','대여 복제','구입','확인 중'],
 of:['인화 사진','필름 원판','슬라이드','종이 문서','책자','디지털 파일','실물'],
 ck:['초상','구술','이용 허락'],cs:['전체 공개','교내 열람','50년사 인용만','연구 목적 열람','비공개','확인 중'],
 kw:['연혁','개교','교명 변경','대학 운영','건학이념','설립자','총장·학장','학교법인','의료','병원','캠퍼스','건물','학생생활','동아리','축제','행사','입학식','졸업식','봉사','교육'],
 pf:['교육 성과','연구 성과','산학협력 성과','봉사 성과'],ro:['관련','생산자','구술자'],
 cat:['조직·제도','총장·이사장','사업·연구·산학','평가·수상','국제교류','병원·의료','시설·캠퍼스','교육·학사']};
const CODE={'사진':'PH','문서':'DC','간행물':'PB','영상·음성':'AV','구술':'OH','박물·기념품':'MO','홈페이지 공개 자료':'WB'};

/* ---- 그림 기호 ---- */
const g=p=>'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">'+p+'</svg>';
const IC={
 draft:g('<circle cx="8" cy="8" r="6" stroke-dasharray="2.6 2.1"/>'),
 wait:g('<circle cx="8" cy="8" r="6"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" stroke="none"/>'),
 open:g('<circle cx="8" cy="8" r="6.4" fill="currentColor"/><path d="m5 8.2 2.1 2.1L11 6.2" stroke="#fff"/>'),
 closed:g('<circle cx="8" cy="8" r="6"/><path d="m3.8 12.2 8.4-8.4"/>'),
 eye:g('<path d="M1.4 8S3.8 3.6 8 3.6 14.6 8 14.6 8 12.2 12.4 8 12.4 1.4 8 1.4 8z"/><circle cx="8" cy="8" r="1.7" fill="currentColor"/>'),
 lock:g('<path d="M3.4 7.4h9.2v6H3.4zM5.4 7.2V5a2.6 2.6 0 0 1 5.2 0v2.2"/>'),
 back:g('<path d="M6 3 2.6 6.4 6 9.8M3 6.4h6.4a3.6 3.6 0 0 1 0 7.2H6.5"/>'),
 ok:g('<path d="m3 8.5 3.4 3.4L13 4.8" stroke-width="2.2"/>'),
 stop:g('<path d="M5.4 1.8h5.2l3.6 3.6v5.2l-3.6 3.6H5.4l-3.6-3.6V5.4z"/><path d="M5.2 8h5.6" stroke-width="2.2"/>'),
 no:g('<path d="M8 2.2v7M8 12v1.8" stroke-width="2.4"/>')};
const tagm=(c,i,t)=>'<span class="st '+c+'">'+IC[i]+t+'</span>';
const mark=s=>tagm(s,s,ST[s]);
const vmark=v=>'<span class="st v-'+v+'">'+IC[v==='open'?'eye':v==='limit'?'lock':'closed']+VS[v]+'</span>';

/* ---- 자료: 지금 값(r)과 마지막으로 승인한 값(r._b) ---- */
const own=o=>{const x={};Object.keys(o).forEach(k=>{if(k[0]!=='_'&&k!=='st')x[k]=o[k]});return copy(x)};
const load=(o,k)=>{o._b=Object.assign(o._new?{}:own(o),S.base[k]);if(S.ed[k])Object.assign(o,copy(S.ed[k]));if(S.st[k])o.st=S.st[k];return o};
S.add.forEach(r=>D.recs.push(copy(r)));
D.recs.forEach(r=>{r.ro=r.ro||{};load(r,r.id)});
const rec=id=>D.recs.find(r=>r.id===id);
const addRec=x=>{S.add.push(Object.assign(own(x),{_new:1,st:'draft',im:0}));const r=load(Object.assign(copy(S.add[S.add.length-1])),x.id);D.recs.push(r);return r};
/* 방문자에게 보이는 것: 마지막으로 승인한 내용이 있고 내리지 않은 것. 자료는 승인한 공개 수준이 공개, 인물은 공개 여부가 공개라야 한다 */
const kid=o=>o.k||o.id;
const seen=r=>kid(r) in S.pb?!!S.pb[kid(r)]:r._new?false:r.ty!==undefined?(r._b||r).vs==='open':r.tm?!!r._b.pub:true;
const shown=()=>D.recs.filter(seen).length,busy=()=>D.recs.filter(r=>r.st!=='open'&&seen(r)).length;
const thumb=r=>r&&r.im?'<img class="th" src="img/'+r.id+'.webp" alt="">':'<span class="th doc">'+(r?r.ty.split(' ')[0]:'')+'</span>';
const ERA0=[['뜻을 세우다','~1989',0,1989],['배움터를 넓히다','1990~1999',1990,1999],['강의실을 넘다','2000~2013',2000,2013],['세상과 만나다','2014~2022',2014,2022],['새 길을 열다','2023~',2023,9999]];
const ERA=ERA0.map((e,i)=>{const n=(S.set['시대 '+(i+1)+' 이름']||[])[0];return n?[n].concat(e.slice(1)):e});
const eraOf=y=>ERA.findIndex(e=>y>=e[2]&&y<=e[3]);
/* 시기. 엑셀 양식(build_xlsx.py)과 같은 규칙: 1978, 1978-03, 1978-03-15. 있는 날짜만 받는다.
   span이 1이면 1978~1979처럼 물결표로 이은 범위도 받는다. 앞뒤 모두 아는 만큼만 적고, 뒤가 앞보다 이르면 안 된다 */
const okDay=x=>{const m=/^(\d{4})(?:-(0[1-9]|1[0-2])(?:-(\d\d))?)?$/.exec(x);return !!m&&+m[1]>=1800&&+m[1]<=2100&&(!m[3]||+m[3]>0&&+m[3]<=new Date(+m[1],+m[2],0).getDate())};
const okWhen=(x,span)=>{if(!span)return okDay(x);const p=x.split('~'),f=v=>(v+'-01-01').slice(0,10);return p.length<3&&p.every(v=>okDay(v)&&/^(19|20)/.test(v))&&(p.length<2||f(p[0])<=f(p[1]))};
const WHEN_H='1978, 1978-03, 1978-03-15 가운데 하나로 적습니다. 여러 해에 걸치면 1978~1979처럼 적습니다.';
const day=r=>r.dt&&r._b&&r.dt===r._b.dt&&r.es===r._b.es&&r.d?r.d:r.dt?r.dt.replace(/-/g,'.')+(r.es?' 추정':''):'시기 미상';
const noDate=r=>!r.dt;
const nextNo=ty=>'SCH-'+CODE[ty]+'-'+String(1+Math.max(0,...D.recs.filter(r=>r.no&&r.no.slice(4,6)===CODE[ty]).map(r=>+r.no.slice(7)))).padStart(6,'0');

/* ---- 승인 규칙. 막는 것은 셋뿐이고 나머지는 알리기만 한다 ---- */
const RULES=[
 ['공개인데 권리가 확인되지 않음',r=>r.vs==='open'&&(!r.rs||r.rs==='확인 중'||r.rs==='권리 미확보'),'rs',r=>'권리 상태가 '+(r.rs||'비어 있음')+'입니다. 권리를 확인하거나 공개 수준을 바꿔 주세요.'],
 ['제한 공개인데 사유가 없음',r=>r.vs==='limit'&&!r.vr,'vr',()=>'제한 공개로 두는 까닭을 적어 주세요.'],
 ['공개인데 개인정보가 보임',r=>r.vs==='open'&&!!r.pv,'pv',()=>'가린 사본으로 바꾸거나 공개 수준을 바꿔 주세요.']];
const signed=(r,k)=>r.cs.some(c=>(!k||c[0]===k)&&!c[4]);
/* [짧은 이름, 알리는 말, 칸] */
function warns(r){const o=[],a=(c,x)=>c&&o.push(x);
 a(r.fc&&r.vs==='open'&&!signed(r,'초상'),['초상 동의서','얼굴이 보이는데 초상 동의서가 없음','csa']);
 a(!r.dt,['시기','시기가 비어 있음','dt']);
 a(r.dt&&!okWhen(r.dt,1),['시기 모양','시기를 적은 모양이 다름','dt']);
 a(!r.sr,['시리즈','시리즈가 비어 있음','sr']);
 a(r.aq==='확인 중'||!r.aq,['수집 경위','수집 경위가 확인 중','aq']);
 a(r.ty==='구술'&&!Object.values(r.ro).includes('구술자'),['구술자','구술자가 없음','lk-pe']);
 a(r.ty==='구술'&&!r.cs.some(c=>c[0]==='구술'&&c[1]&&c[1]!=='확인 중'&&!c[4]),['동의 범위','구술의 동의 범위가 없음','csa']);
 a(r.ty==='영상·음성'&&!r.du,['재생 시간','재생 시간이 없음','du']);
 a(!r.ho,['소장처','소장처가 비어 있음','ho']);
 a(!r.de,['설명','자료 설명이 비어 있음','de']);
 a(r.im&&!r.al,['대체 텍스트','대체 텍스트가 비어 있음','al']);
 a(!r.kw.length,['주제어','주제어가 없음','kw']);
 return o}
const check=r=>({block:RULES.map((x,i)=>({t:x[0],ok:['권리 상태 통과','제한 사유 통과','개인정보 통과'][i],bad:x[1](r),to:x[2],why:x[3](r)})),warn:warns(r)});
const blocked=r=>RULES.some(x=>x[1](r));

/* ---- 연혁 ---- */
const E=D.events.map((e,i)=>Object.assign({i,k:'ev'+i,no:'TL-'+String(i+1).padStart(4,'0'),d:e[0],dn:'',t:e[1],ti:'',c:e[2],mj:!!e[3],bd:'',ok:false,sty:[],pp:[],og:[],sp:[],sr:[],im:'',dept:0,st:'open'},D.evi[i]));
S.addE.forEach(e=>E.push(Object.assign(copy(e),S.base[e.k]?{}:{_new:1})));
const EV79=E.find(e=>e.d==='1979.09.20'&&e.t.includes('물리학과'));EV79.st='wait';
E.forEach(e=>{load(e,e.k);e.y=+e.d.slice(0,4)});
const nextEv=()=>'TL-'+String(1+Math.max(0,...E.map(e=>+e.no.slice(3)))).padStart(4,'0');
const addEv=x=>{S.addE.push(own(x));S.addE[S.addE.length-1].st='draft';const e=load(Object.assign(copy(S.addE[S.addE.length-1]),{_new:1}),x.k);e.y=+e.d.slice(0,4);E.push(e);return e};
/* ---- 인물 ---- */
const P=D.people;P.forEach(p=>{p.k='p_'+p.id;p.pub=1;p.sr=[];p.st=p.n==='서석조'?'wait':'open';load(p,p.k)});
const pubP=seen;
/* 이야기 순서. 번호는 주소에 쓰는 고정 값이고, 화면에 놓이는 차례만 바꾼다 */
const order=()=>S.so||D.stories.slice().sort((a,b)=>a[7]-b[7]).map(s=>s[0]);

/* ---- 승인 요청. 화면에서 새로 보낸 요청은 앞에 붙는다 ---- */
const N=(rec('library_front')||{}).t;
const REQ0=[
 {id:'healing_1',kind:'자료',t:(rec('healing_1')||{}).t,img:'healing_1',link:'item.html?id=healing_1',when:'2026.12.23 10:05',
  ch:[['동의·허락서','비어 있음','초상 동의서(전체 공개, 2026-12-22)']],note:'학생 얼굴이 보여 초상 동의서를 붙였습니다.'},
 {id:'library_front',kind:'자료',t:N,img:'library_front',link:'item.html?id=library_front',when:'2026.12.23 09:40',
  ch:[['자료명','도서관 전경',N]],note:'의견대로 자료명에 현재 모습이라고 적었습니다.',past:'지난 요청은 12월 22일에 돌려보냈습니다. 1996년에 찍은 사진으로 읽힐 수 있어 현재 모습이라고 밝혀 달라는 의견이었습니다.'},
 {id:EV79.k,kind:'연혁',t:EV79.t,img:'gate_1979',link:'timeline.html?d=1979.09.20',when:'2026.12.23 09:15',
  ch:[['해설','비어 있음',EV79.bd],['관련 이야기','비어 있음',(D.stories[(EV79.sty[0]||1)-1]||[])[1]]],note:'주요 사건으로 올리고 해설을 썼습니다.',
  ok:[['내용과 날짜를 적었습니다',1],['주요 사건에 해설이 있습니다',1],['근거 자료를 이었습니다',EV79.sr.length>0]]},
 {id:'p_seo-seokjo',kind:'이끈 사람들',t:'서석조',img:'p_seoseokjo',link:'people.html?p=서석조',when:'2026.12.22 16:20',
  ch:[['한 줄 소개','비어 있음','병원을 세우고, 그 뜻을 대학으로 이은 신경내과 의사.'],['약력','비어 있음','1946년 일본 경도부립의과대학 졸업부터 1981년 국민훈장 동백장까지 일곱 줄']],note:'한 줄 소개와 약력을 새로 썼습니다.',
  ok:[['직함과 재임 기간이 있습니다',1],['사진이 있습니다',1],['근거 자료를 잇지 않은 약력이 일곱 줄 있습니다',0]]}];
const pending=()=>S.req.concat(REQ0.filter(r=>!S.req.some(q=>q.id===r.id))).filter(r=>!S.hide[r.id]);

/* ---- 승인 기록: [때, 역할, 종류, 제목, 전, 뒤, 남긴 글, 번호, 처리, 결정한 공개 수준] ---- */
const LOG0=[
 ['2026.12.23 10:05','등록 담당자','자료',REQ0[0].t,'draft','wait','초상 동의서를 붙임','healing_1','승인 요청'],
 ['2026.12.23 09:40','등록 담당자','자료',N,'draft','wait','자료명을 고쳐 다시 요청','library_front','승인 요청'],
 ['2026.12.23 09:15','등록 담당자','연혁',EV79.t,'draft','wait','해설과 관련 이야기를 더함',EV79.k,'승인 요청'],
 ['2026.12.22 17:05','승인 담당자','자료','마지막 진료를 마치고','wait','draft','날짜가 1990.03 추정입니다. 추정한 까닭을 자료 설명에 적어 주세요.','last_clinic','반려'],
 ['2026.12.22 16:52','승인 담당자','자료','도서관 전경','wait','draft','1996년 사진으로 읽히지 않게 현재 모습이라고 밝혀 주세요.','library_front','반려'],
 ['2026.12.22 16:20','등록 담당자','이끈 사람들','서석조','draft','wait','한 줄 소개와 약력을 더함','p_seo-seokjo','승인 요청'],
 ['2026.12.22 15:30','승인 담당자','자료','순천향의과대학 제1회 신입생 입학식','wait','open','권리를 확인하고 내려받기를 켬','ceremony_1978','승인','open'],
 ['2026.12.22 14:10','전체 관리자','메인 구성','시대 이름','','','새 시대 이름 다섯 개로 바꿈','','고침']];
const log=()=>S.log.concat(LOG0);
const nowT=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'.'+p(d.getMonth()+1)+'.'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())};
const addLog=(kind,t,a,b,why,id,act,vis)=>{S.log.unshift([nowT(),ROLE[S.role],kind,t,a,b,why||'',id||'',act||'고침',vis||'']);save()};
/* 지금 작성 중이고 마지막 처리가 반려이면 돌려받은 것이다 */
const back=k=>{const o=find(k),s=o?o.st:S.st[k]||'draft';if(s!=='draft')return null;const l=log().find(l=>l[7]===k&&l[8]!=='고침');return l&&l[8]==='반려'?l:null};
const find=k=>rec(k)||E.find(e=>e.k===k)||P.find(p=>p.k===k);
const setSt=(k,s)=>{const o=find(k);if(o)o.st=s;S.st[k]=s;save()};
/* 고친 값을 남긴다. 공개한 뒤에 고치면 작성 중으로 돌아가 다시 승인받는다 */
const keep=(o,k)=>{const n=own(o);S.ed[k]=n;save()};
const send=q=>{const o=find(q.id),from=o?o.st:S.st[q.id]||'draft';setSt(q.id,'wait');addLog(q.kind,q.t,from==='open'?'draft':from,'wait',q.note,q.id,'승인 요청');
 S.req=S.req.filter(x=>x.id!==q.id);S.req.unshift(Object.assign({when:log()[0][0]},q));delete S.hide[q.id];save();draw();toast('승인을 요청했습니다. 승인 담당자의 오늘 할 일에 올라갑니다.')};
/* 승인, 반려, 요청 거두기 */
const decide=(id,act,why)=>{const r=pending().find(x=>x.id===id),o=find(id),to=act==='승인'?'open':'draft';S.req=S.req.filter(x=>x.id!==id);S.hide[id]=1;setSt(id,to);
 if(act==='승인'){S.pb[id]=rec(id)?(o.vs==='open'?1:0):o&&o.tm?(o.pub?1:0):1;if(o){S.base[id]=own(o);o._b=own(o);delete o._new;const a=S.add.find(x=>x.id===id);if(a)delete a._new}}
 addLog(r.kind,o&&rec(id)?o.t:r.t,'wait',to,why,id,act,act==='승인'&&rec(id)?o.vs:'');draw()};
/* 공개 중지: 바로 내려가고 다시 승인할 때까지 보이지 않는다. keep이면 공개 수준은 그대로 두고, 아니면 자료를 비공개로 바꾼다 */
const nameOf=id=>{const o=find(id);return id.startsWith('story')?(D.stories[+id.slice(5)-1]||[])[1]:o?(rec(id)?o.t:o.n||o.t):''};
const kindOf=id=>rec(id)?'자료':id.startsWith('story')?'이야기':id.startsWith('p_')?'이끈 사람들':'연혁';
const stop=(id,why,keep)=>{const r=rec(id),o=find(id),from=o?o.st:S.st[id]||'draft',to=from==='open'?'draft':from;
 if(r&&!keep){r.vs='closed';S.ed[id]=own(r);r._b.vs='closed';S.base[id]=Object.assign({},r._b)}
 S.pb[id]=0;setSt(id,to);addLog(kindOf(id),nameOf(id),from,to,why,id,'공개 중지',r&&!keep?'closed':'')};
/* 저장하는 순간 바로 내려야 하는 까닭. 없으면 지난 승인본을 계속 보인다 */
const must=r=>r.vs!=='open'?'공개 수준을 '+VS[r.vs]+'로 낮춤':r.pv?'개인정보가 보임':!r.rs||r.rs==='확인 중'||r.rs==='권리 미확보'?'권리가 확인되지 않음':r.cs.some(c=>c[4])?'동의한 분이 중지를 요청함':'';
const pull=r=>{const w=must(r);if(!w||!seen(r))return '';S.pb[r.id]=0;addLog('자료',r.t,r.st,r.st,w,r.id,'공개 중지',r.vs==='open'?'':r.vs);return w};
/* 지금 방문자에게 무엇이 보이는지 한 줄로. on 보임, t 제목, h 덧붙임 */
function pubst(id){
 const o=find(id)||{k:id},st=o.st||S.st[id]||'draft',on=seen(o),L=log(),a=L.findIndex(l=>l[7]===id&&l[8]==='승인'),b=L.findIndex(l=>l[7]===id&&l[8]==='공개 중지'),at=a<0?'':L[a][0].slice(0,10)+'에 ';
 if(on)return st==='open'?{on,t:'승인한 내용이 방문자에게 보입니다',s:'보이는 중',h:''}:{on,t:'지난번에 승인한 내용이 방문자에게 보입니다',s:'지난 승인본이 보임',h:(at?at+'승인한 내용입니다. ':'')+'고친 내용은 다시 승인한 뒤에 바뀝니다.'};
 if(b>=0&&(a<0||b<a))return {on,down:1,t:'방문자 화면에서 내려 두었습니다',s:'내려 둠',h:L[b][0]+'. '+L[b][6]+'. 다시 승인할 때까지 보이지 않습니다.'};
 if(o._new||!o._b)return {on,t:'아직 승인한 적이 없어 방문자에게 보이지 않습니다',s:'처음 승인',h:'승인하면 처음 공개됩니다.'};
 return {on,t:'방문자에게 보이지 않습니다',s:'보이지 않음',h:rec(id)?'승인을 마친 '+VS[o._b.vs]+' 자료입니다.':'비공개로 정한 내용입니다.'};
}
const pubbox=id=>{const p=pubst(id);return '<div class="pubx'+(p.down?' down':p.on?' on':'')+'"><span>'+IC[p.on?'eye':'closed']+'<span><b>'+p.t+'</b>'+(p.h?'<br><span class="sm">'+esc(p.h)+'</span>':'')+'</span></span>'+(p.on?(S.role==='editor'?'<span class="sm dim">권리나 개인정보 문제가 있으면 승인 담당자에게 바로 알려 주세요.</span>':'<button type="button" class="b s no" data-down="'+id+'">바로 내리기</button>'):'')+'</div>'};
/* 바로 내리기. 까닭을 고르고 적어야 내려간다 */
const DOWN=['권리 문제','개인정보 문제','공개 중지 요청'];
const down=id=>askWhy({title:'방문자 화면에서 바로 내리기',text:'「'+esc(nameOf(id))+'」'+jo(nameOf(id),'을','를').slice(-1)+' 지금 바로 내립니다. 지난번에 승인한 내용도 함께 빠지고, 다시 승인할 때까지 보이지 않습니다.',pick:['내리는 까닭',DOWN],label:'자세한 내용',go:'바로 내리기'},w=>{stop(id,w,1);draw();document.dispatchEvent(new CustomEvent('down',{detail:id}));toast('방문자 화면에서 바로 내렸습니다.')});

/* ---- 고치기 전과 뒤 ---- */
const cons=c=>c.map(x=>x[0]+' 동의서('+(x[1]||'범위 비어 있음')+(x[2]?', '+x[2]:'')+(x[4]?', 중지 요청 '+x[4]:'')+')').join(', ');
const RF=[['t','자료명'],['ty','유형'],['kd','세부 유형'],['ex','분량'],['du','재생 시간'],['dt','시기'],['es','시기 추정',x=>x?'추정':'추정 아님'],['bk','간행물 서지',x=>x?x.filter(Boolean).join(', '):''],['cr','만든 사람'],['ho','소장처'],['so','출처'],['fn','보존용의 원래 파일 이름'],['fw','서비스용의 원래 파일 이름'],['aq','수집 경위'],['of','원본 형태'],['de','자료 설명'],['al','대체 텍스트'],
 ['rs','권리 상태'],['rh','권리자'],['ut','이용 조건'],['fc','알아볼 수 있는 얼굴',x=>x?'있음':'없음'],['pv','개인정보 노출',x=>x?'보임':'보이지 않음'],['cs','동의·허락서',cons],['vs','공개 수준',x=>VS[x]],['vr','제한 사유'],['dl','내려받기 허락',x=>x?'허락':'허락하지 않음'],
 ['kw','주제어'],['pf','성과'],['pe','관련 인물'],['og','관련 조직'],['sp','관련 공간'],['sr','시리즈'],['df','비식별 처리',x=>x?'가린 사본':'가리지 않음']];
const RIGHT=['rs','rh','ut','fc','pv','cs','vs','vr','dl'];
const same=(a,b)=>JSON.stringify(a||'')===JSON.stringify(b||'');
const diff=(o,F)=>F.filter(f=>!same(o[f[0]],o._b[f[0]])).map(f=>{const s=v=>(f[2]?f[2](v||(Array.isArray(o[f[0]])?[]:v)):Array.isArray(v)?v.join(', '):v)||'비어 있음';return [f[1],s(o._b[f[0]]),s(o[f[0]])]});

/* ---- 참여 건수는 참여 화면과 오늘 할 일이 같이 쓴다 ---- */
const MSG=D.msgs.map((m,i)=>({id:'m'+i,t:m[0],w:m[1],st:S.st['m'+i]||'open'}));
const news=()=>({msg:MSG.filter(m=>m.st==='wait').length,give:S.st.give?0:1,info:S.st.info?0:1});

/* ---- 껍데기 ---- */
const page=document.body.dataset.page,crumb=document.body.dataset.crumb||'';
function nav(){
 const n=news(),c=pending().length,ed=S.role==='editor';
 const A=[[null,[['index','오늘 할 일','index.html']]],
 ['기록',[['records','기록관 자료','records.html'],['item','자료 등록·수정','item.html'],['bulk','일괄 등록과 내보내기','bulk.html']]],
 ['보여 줄 내용',[['story','이야기 편집','story.html'],['timeline','연혁','timeline.html'],['people','이끈 사람들','people.html'],['main','메인 구성','mainpage.html',ed?'보기만':'',1]]],
 ['방문자',[['participation','참여','participation.html',n.msg+n.give+n.info],['stats','운영 통계','stats.html']]],
 ['확인',[['approvals',ed?'내가 보낸 요청':'승인 요청과 작업 기록','approvals.html',c]].concat(S.role==='chief'?[['roles','역할과 권한','approvals.html#roles']]:[])]];
 const cur=page==='approvals'&&location.hash==='#roles'?'roles':page;
 return A.map(([h,l])=>(h?'<h2>'+h+'</h2>':'')+'<ul>'+l.map(x=>'<li><a href="'+x[2]+'"'+(x[0]===cur?' aria-current="page"':'')+'>'+x[1]+(x[3]?'<i'+(x[4]?' class="off"':'')+'>'+x[3]+(x[4]?'':'<span class="sr">건</span>')+'</i>':'')+'</a></li>').join('')+'</ul>').join('');
}
document.body.insertAdjacentHTML('afterbegin','<a class="skip" href="#m">본문으로 가기</a><div class="side"><a class="brand" href="index.html"><span><img src="img/logo_emblem_white.webp" alt="" width="22" height="22"><img src="img/logo_wordmark_white.webp" alt="순천향대학교" width="150" height="22"></span><b>50주년 디지털 역사관 관리</b></a><nav aria-label="관리 메뉴"></nav><p class="out"><a href="../site/home.html" target="_blank" rel="noopener">방문자 화면 열기 ↗</a></p></div><header class="top"><p class="crumb">'+crumb+'</p><div class="role"><span id="rl">지금 역할</span><div class="seg" role="group" aria-labelledby="rl">'+Object.keys(ROLE).map(k=>'<button type="button" data-r="'+k+'">'+ROLE[k]+'</button>').join('')+'</div></div></header>');
if(document.body.classList.contains('rs')){$('.brand').insertAdjacentHTML('afterend','<button type="button" class="mn" aria-expanded="false">메뉴</button>');$('.mn').onclick=e=>e.target.setAttribute('aria-expanded',document.body.classList.toggle('mo'))}
document.body.insertAdjacentHTML('beforeend','<div class="toast" role="status" aria-live="polite"></div>');
function draw(){
 document.body.dataset.role=S.role;
 $('.side nav').innerHTML=nav();
 $$('.role button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===S.role));
 /* data-for에 적은 역할에게만 보인다 */
 $$('[data-for]').forEach(e=>e.hidden=!e.dataset.for.split(' ').includes(S.role));
}
let tt;const toast=s=>{const t=$('.toast'),d=$('dialog[open]');(d||document.body).append(t);t.textContent=s;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3200)};
$('.role').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;S.role=b.dataset.r;save();draw();document.dispatchEvent(new Event('role'));toast(ROLE[S.role]+' 화면으로 바꾸었습니다.')});
addEventListener('hashchange',draw);

/* 탭: 화살표로도 옮긴다 */
function tabs(box,fn){
 const bs=$$('[role=tab]',box);
 const go=b=>{bs.forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1});fn(b.dataset.t)};
 box.addEventListener('click',e=>{const b=e.target.closest('[role=tab]');if(b)go(b)});
 box.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;const v=bs.filter(b=>!b.hidden),i=v.indexOf(document.activeElement);if(i<0)return;const b=v[(i+k+v.length)%v.length];b.focus();go(b)});
 return t=>go(bs.find(b=>b.dataset.t===t)||bs[0]);
}
document.addEventListener('click',e=>{
 const c=e.target.closest('[data-close]');if(c)c.closest('dialog').close();
 if(e.target.tagName==='DIALOG')e.target.close();
 const m=e.target.closest('[data-toast]');if(m)toast(m.dataset.toast);
 const s=e.target.closest('.tg');if(s&&!s.disabled){s.setAttribute('aria-checked',s.getAttribute('aria-checked')!=='true');s.dispatchEvent(new Event('change',{bubbles:true}))}
 const f=e.target.closest('[data-consent]');if(f)consent(f.dataset.consent);
 const w=e.target.closest('[data-down]');if(w)down(w.dataset.down);
 const u=e.target.closest('[data-names]');if(u)names(u.dataset.names);
});
/* ---- 창: 기록관 자료 고르기, 동의서 보기, 까닭 묻기 ---- */
const box=(id,h,b)=>{let d=$('#'+id);if(!d){document.body.insertAdjacentHTML('beforeend','<dialog id="'+id+'" aria-labelledby="'+id+'-t"><div class="dl-h"><h2 id="'+id+'-t"></h2><button type="button" class="b s" data-close>닫기</button></div><div class="dl-b"></div></dialog>');d=$('#'+id)}$('#'+id+'-t').textContent=h;$('.dl-b',d).innerHTML=b;d.showModal();return d};
/* 여러 건은 multi. 고른 id 배열을 돌려준다 */
function pickRec(o,fn){
 let sel=(o.sel||[]).slice();const L=D.recs.filter(o.only||(()=>1));
 const d=box('pr',o.title,'<div class="tools"><label class="sr" for="pr-q">자료 찾기</label><input type="search" id="pr-q" placeholder="자료명, 자료번호로 찾기"><label class="sr" for="pr-ty">유형</label><select id="pr-ty"><option value="">모든 유형</option>'+[...new Set(L.map(r=>r.ty))].map(t=>'<option>'+t+'</option>').join('')+'</select><span class="r dim" id="pr-n" role="status"></span></div><ul class="prl" id="pr-l"></ul>'+(o.multi?'<p class="prb"><button type="button" class="b p" id="pr-ok"></button></p>':''));
 const go=()=>{const q=$('#pr-q').value.trim(),t=$('#pr-ty').value,l=L.filter(r=>(!t||r.ty===t)&&(!q||(r.t+r.no).includes(q)));$('#pr-n').textContent=l.length+'건';
  $('#pr-l').innerHTML=l.map(r=>'<li><button type="button" data-pr="'+r.id+'"'+(o.multi?' aria-pressed="'+sel.includes(r.id)+'"':'')+'>'+thumb(r)+'<span><b>'+esc(r.t)+'</b><span class="dim sm">'+r.no+', '+esc(day(r))+'</span></span><span class="pk1">'+(o.multi&&sel.includes(r.id)?IC.ok+'고름':'')+'</span></button></li>').join('')||'<li class="empty">찾는 자료가 없습니다.</li>';
  if(o.multi)$('#pr-ok').textContent='고른 '+sel.length+'건 잇기'};
 $('#pr-q').oninput=$('#pr-ty').onchange=go;
 $('#pr-l').onclick=e=>{const b=e.target.closest('[data-pr]');if(!b)return;const i=b.dataset.pr;if(!o.multi){d.close();fn(i);return}sel=sel.includes(i)?sel.filter(x=>x!==i):sel.concat(i);go();$('[data-pr="'+i+'"]').focus()};
 if(o.multi)$('#pr-ok').onclick=()=>{d.close();fn(sel)};
 go();$('#pr-q').focus();
}
const consent=f=>{box('cf','동의서 보기','<p class="warn" style="margin-bottom:14px"><b>보기 양식입니다.</b> 이름과 서명이 없는 빈 양식입니다. 실제 동의서는 비공개 저장소에 두고 이 화면에서만 엽니다.</p><iframe src="docs/'+esc(f)+'" title="동의서 보기 양식" class="cfr"></iframe><p style="margin-top:12px"><a href="docs/'+esc(f)+'" target="_blank" rel="noopener">새 창에서 크게 보기 ↗</a></p>')};
function askWhy(o,fn){const d=box('aw',o.title,'<form method="dialog" novalidate><p style="margin-bottom:14px">'+o.text+'</p>'+(o.pick?'<div class="f"><span class="l" id="aw-p">'+o.pick[0]+'<em>필수</em></span><div class="opt" role="radiogroup" aria-labelledby="aw-p">'+o.pick[1].map(x=>'<label><input type="radio" name="aw-p" value="'+x+'"><span>'+x+'</span></label>').join('')+'</div></div>':'')+'<div class="f"><label for="aw-w">'+o.label+'<em>필수</em></label><textarea id="aw-w" rows="2"></textarea></div><p style="display:flex;gap:10px"><button type="submit" class="b p">'+o.go+'</button><button type="button" class="b" data-close>그만두기</button></p></form>');
 $('form',d).onsubmit=e=>{const v=$('#aw-w').value.trim(),k=$('[name=aw-p]:checked',d);if(o.pick&&!k){e.preventDefault();$('[name=aw-p]',d).focus();toast(o.pick[0]+'을 골라 주세요.');return}if(!v){e.preventDefault();$('#aw-w').classList.add('bad');$('#aw-w').focus();toast('까닭을 적어 주세요.');return}d.close();fn((k?k.value+'. ':'')+v)};(o.pick?$('[name=aw-p]',d):$('#aw-w')).focus()}

/* ---- 인물·조직·공간의 이름. 이름은 하나만 쓰고, 옛 이름과 줄인 이름은 다른 표기로 둔다 ----
   다른 표기: [표기, 쓴 때]. 쓴 때는 자료에 적힌 것만 넣고 모르면 비운다 */
const NM={og:D.auth.og.map(o=>({n:o[0],k:o[1],p:o[2],b:o[3],a:S.al['og/'+o[0]]||o[4]})),sp:D.auth.sp.map(o=>({n:o[0],k:'',p:'',b:'',a:S.al['sp/'+o[0]]||o[1]}))};
const canon=(kind,w)=>{const x=(NM[kind]||[]).find(o=>o.n===w||o.a.some(a=>a[0]===w));return kind==='pe'?(P.some(p=>p.n===w)?w:''):x?x.n:kind==='sp'?canon('og',w):''};
/* 자료를 찾을 때 견주는 글: 이은 인물, 조직, 공간의 이름과 다른 표기 */
const words=r=>r.pe.concat(['og','sp'].flatMap(k=>r[k].flatMap(n=>{const o=NM[k].find(x=>x.n===n);return [n].concat(o?o.a.map(a=>a[0]):[])}))).join(' ');
const KIND=()=>[...new Set(NM.og.map(o=>o.k))];
const alt=o=>o.a.length?'다른 표기 '+o.a.map(a=>a[0]).join(', '):o.b?'앞선 조직 '+o.b:o.p;
const AUTH={pe:()=>[['',P.map(p=>[p.n,p.ti])]],og:()=>KIND().map(k=>[k,NM.og.filter(o=>o.k===k).map(o=>[o.n,alt(o)])]),sp:()=>[['',NM.sp.map(o=>[o.n,alt(o)])]]};
function names(kind){
 const T={og:'조직',sp:'공간'}[kind],d=box('nl',T+' 이름과 다른 표기','<p class="dim" style="margin-bottom:14px">이름은 하나만 쓰고 옛 이름과 줄인 이름은 다른 표기로 둡니다. 어느 이름으로 찾아도 같은 자료가 나옵니다. 쓴 때는 자료에서 확인한 것만 적고 모르면 비워 둡니다.</p><div class="tools"><label class="sr" for="nl-q">이름 찾기</label><input type="search" id="nl-q" placeholder="이름이나 다른 표기로 찾기"><span class="r dim" id="nl-n" role="status"></span></div><div id="nl-l"></div>');
 const L=NM[kind],inp=(i,j,f,v,l,p)=>'<input type="text" data-a="'+i+','+j+','+f+'" value="'+esc(v)+'" aria-label="'+esc(L[i].n)+'의 '+l+'" placeholder="'+p+'">';
 const go=()=>{const q=$('#nl-q').value.trim(),l=L.map((o,i)=>i).filter(i=>!q||(L[i].n+' '+L[i].a.map(a=>a[0]).join(' ')).includes(q)).sort((x,y)=>(L[y].a.length>0)-(L[x].a.length>0)||x-y);$('#nl-n').textContent=l.length+'곳';
  $('#nl-l').innerHTML=l.map(i=>{const o=L[i];return '<section class="nlr"><h3>'+esc(o.n)+'<small>'+[o.k,o.p,o.b&&'앞선 조직 '+o.b].filter(Boolean).map(esc).join(', ')+'</small><button type="button" class="t sm" data-an="'+i+'">다른 표기 더하기</button></h3>'+(o.a.length?'<table><thead><tr><th>다른 표기</th><th style="width:190px">쓴 때</th><th style="width:40px"><span class="sr">빼기</span></th></tr></thead><tbody>'+o.a.map((a,j)=>'<tr><td>'+inp(i,j,0,a[0],'다른 표기','예: 옛 이름')+'</td><td>'+inp(i,j,1,a[1],'쓴 때','예: 1978~1980')+'</td><td><button type="button" class="ic" data-ax="'+i+','+j+'" aria-label="'+esc(a[0]||'빈 줄')+' 빼기">×</button></td></tr>').join('')+'</tbody></table>':'')+'</section>'}).join('')||'<p class="empty">찾는 이름이 없습니다.</p>'};
 const put=(o,why)=>{S.al[kind+'/'+o.n]=o.a=o.a.filter(a=>a[0]||a[2]);addLog('이름 목록',o.n,'','',why,'','고침')};
 $('#nl-q').oninput=go;
 $('#nl-l').onclick=e=>{const n=e.target.dataset.an,x=e.target.dataset.ax;if(n){L[n].a.push(['','']);go();const f=$$('[data-a^="'+n+','+(L[n].a.length-1)+',"]')[0];f&&f.focus()}if(x){const[i,j]=x.split(',').map(Number),v=L[i].a.splice(j,1)[0];if(v[0])put(L[i],'다른 표기 「'+v[0]+'」 뺌');go()}};
 $('#nl-l').onchange=e=>{const a=e.target.dataset.a;if(!a)return;const[i,j,f]=a.split(',').map(Number),v=e.target.value.trim(),o=L[i];
  if(!f&&v){const c=L.find((x,z)=>x.n===v||x.a.some((y,w)=>y[0]===v&&!(z===i&&w===j)));if(c){e.target.classList.add('bad');toast('「'+v+'」'+jo(v,'은','는').slice(-1)+' 「'+c.n+'」에 이미 있습니다. 같은 이름을 두 번 넣지 않습니다.');return}}
  if(f&&v&&!okWhen(v,1)){e.target.classList.add('bad');toast('쓴 때는 1978~1980처럼 적습니다. 모르면 비워 둡니다.');return}
  e.target.classList.remove('bad');o.a[j][f]=v;if(o.a[j][0]){put(o,'다른 표기 「'+o.a[j][0]+'」'+(o.a[j][1]?', 쓴 때 '+o.a[j][1]:''));toast('다른 표기를 저장했습니다.')}};
 go();
}
const KN={pe:'인물',og:'조직',sp:'공간'};
function links(el,kind,o,ro){
 const a=o[kind==='pe'&&!('pe' in o)?'pp':kind],h=AUTH[kind]().flatMap(x=>x[1]),note=n=>(h.find(x=>x[0]===n)||[])[1];
 el.innerHTML='<label class="l" for="lk-'+kind+'">'+(ro?'':'관련 ')+KN[kind]+'</label>'+(kind==='pe'?'':'<button type="button" class="t sm nlb" data-names="'+kind+'">이름 목록</button>')+(a.length?'<ul class="lkc">'+a.map((n,i)=>'<li><b>'+esc(n)+'</b>'+(ro&&kind!=='sp'?'<select data-ro="'+esc(n)+'" aria-label="'+esc(n)+'의 역할">'+LIST.ro.filter(x=>kind==='pe'||x!=='구술자').map(x=>'<option'+(x===(o.ro[n]||'관련')?' selected':'')+'>'+x+'</option>').join('')+'</select>':'')+'<button type="button" class="ic" data-lx="'+i+'" aria-label="'+esc(n)+' 빼기">×</button></li>').join('')+'</ul>':'')+
 '<select id="lk-'+kind+'"><option value="">목록에서 고르기</option>'+AUTH[kind]().map(([t,l])=>{const x=l.filter(v=>!a.includes(v[0])).map(v=>'<option value="'+esc(v[0])+'">'+esc(v[0])+(v[1]?' ('+esc(v[1])+')':'')+'</option>').join('');return t?'<optgroup label="'+t+'">'+x+'</optgroup>':x}).join('')+'</select>';
 el.onchange=e=>{const t=e.target;if(t.dataset.ro){o.ro[t.dataset.ro]=t.value;el.dispatchEvent(new Event('linked',{bubbles:true}));return}if(t.value){a.push(t.value);links(el,kind,o,ro);$('#lk-'+kind).focus();el.dispatchEvent(new Event('linked',{bubbles:true}))}};
 el.onclick=e=>{const x=e.target.dataset.lx;if(x===undefined)return;const n=a.splice(+x,1)[0];if(o.ro)delete o.ro[n];links(el,kind,o,ro);$('#lk-'+kind).focus();el.dispatchEvent(new Event('linked',{bubbles:true}))};
}
/* 근거 자료 목록 */
const evid=(ids,at)=>ids.length?'<ul class="evl">'+ids.map(i=>{const r=rec(i);return r?'<li>'+thumb(r)+'<span><a href="item.html?id='+r.id+'">'+esc(r.t)+'</a><br><span class="dim sm">'+r.no+', '+esc(day(r))+'</span></span><button type="button" class="ic" data-evx="'+i+'" aria-label="'+esc(r.t)+' 근거에서 빼기">×</button></li>':''}).join('')+'</ul>':'<p class="miss" style="margin-bottom:10px">'+(at||'아직 이은 근거 자료가 없습니다.')+'</p>';
const opin=k=>{const b=back(k);return b?'<div class="warn red" style="margin-bottom:20px"><b>승인 담당자가 돌려보냈습니다.</b> '+esc(b[6])+' <span class="sm">'+b[0]+'</span></div>':''};

/* CSV: 엑셀에서 바로 열리게 BOM을 붙이고, 수식으로 읽히는 글자를 막는다 */
const csv=(name,rows)=>{const q=x=>{x=String(x==null?'':x);if(/^[=+\-@\t]/.test(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"'};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
/* 받침에 맞는 조사 */
const jo=(w,a,b)=>{const c=w.replace(/[^가-힣]+$/,'').charCodeAt(w.replace(/[^가-힣]+$/,'').length-1);return w+((c-0xAC00)%28?a:b)};
const q=new URLSearchParams(location.search);
window.A={words,$,$$,esc,S,save,ROLE,ST,VS,LIST,CODE,IC,mark,vmark,tagm,rec,seen,shown,busy,must,pull,pubst,pubbox,down,names,canon,addRec,addEv,nextEv,order,copy,own,noDate,thumb,ERA,eraOf,okWhen,WHEN_H,day,nextNo,check,blocked,warns,signed,E,P,pubP,pending,log,addLog,back,opin,find,setSt,keep,send,decide,stop,cons,RF,RIGHT,same,diff,toast,tabs,MSG,news,draw,pickRec,askWhy,box,links,evid,csv,jo,q,nowT,reset(){try{localStorage.removeItem(KEY)}catch(e){}location.reload()}};
draw();
})();
