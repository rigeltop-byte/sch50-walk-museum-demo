/* ⑩ 일괄 등록과 내보내기. 칸 이름, 고르는 값, 검사 규칙은 입력 양식(엑셀, 2026-12-26)과 같게 맞춘다 */
(function(){
const {$,$$,esc,S,IC,jo,rec}=A;

/* ---- 양식의 시트. 끝 칸이 1이면 이 화면에서 일괄 등록하고, 0이면 그 화면에서 직접 넣는다 ---- */
const SHEETS=[['1_자료','사진이나 문서 한 건',['파일 이름','자료명','유형','수집 경위','자료 설명'],1],
 ['1-1_동의서','동의서나 허락서 한 장',['자료의 파일 이름','종류','동의 범위','동의일','동의서 파일 이름'],1],
 ['2_연혁','사건 한 건',['날짜','사건','분류'],1],
 ['3_인물','재임 한 번',['이름','직위','소속 조직','재임 시작'],0,'people.html','이끈 사람들'],
 ['3-1_약력','약력 한 가지',['이름','내용'],0,'people.html','이끈 사람들'],
 ['4_이야기','이야기 한 편',['번호','제목','시기','한 줄 요약'],0,'story.html','이야기 편집'],
 ['5_학과와_조직','학과나 조직 한 곳',['이름','세부 구분','기간'],0]];
const YN=['예','아니오'],K=A.LIST;
const LIST={'유형':K.ty,'수집 경위':K.aq,'시기 추정':YN,'주제어1':K.kw,'주제어2':K.kw,'주제어3':K.kw,'성과':K.pf,'원본 형태':K.of,'알아볼 수 있는 얼굴':YN,'개인정보 노출':YN,'권리 상태':K.rs,'공개 수준':Object.values(A.VS),'내려받기 허락':YN,'종류':K.ck,'동의 범위':K.cs,'분류':K.cat,'주요 사건':YN};
const HINT={'유형':'조감도는 사진으로 고릅니다.','권리 상태':'모르면 확인 중을 고릅니다.','시기':'아는 만큼만 적습니다. 예: 1978, 1978-03, 1978-03-15, 1978~1979','날짜':'아는 만큼만 적습니다. 예: 1980, 1980-03, 1980-03-01','동의일':'예: 2026-12-24','파일 이름':'사진 폴더에서 아직 짝이 없는 파일입니다.','자료의 파일 이름':'「1_자료」 시트에 적은 파일입니다.'};

/* 이 화면에서 읽는 세 시트의 칸. 엑셀의 머리 줄과 맞추어 본다 */
const COLS={rec:['파일 이름','자료명','유형','수집 경위','자료 설명','시기','시기 추정','소속 시리즈','주제어1','그림을 못 보는 분을 위한 설명','알아볼 수 있는 얼굴','개인정보 노출','권리 상태','공개 수준','제한 사유','재생 시간','원래 파일 이름','주제어2','주제어3','성과','관련 인물','관련 조직','관련 공간','만든 사람','소장처','출처','원본 형태','분량','권리자','이용 조건','내려받기 허락','저자','발행기관','발행 연도','권호'],
 cs:['자료의 파일 이름','종류','동의 범위','동의일','동의서 파일 이름','보존 기간','중지 요청일','동의한 사람'],
 ev:['날짜','사건','분류','근거 자료','주요 사건','해설','대표 사진 파일 이름','짧은 제목','추정 범위','관련 인물','관련 조직','관련 장소','관련 이야기 번호']};

/* ---- 보기 묶음 ----
   값은 관리 화면의 자료(data.js)에서 그대로 가져온다. 틀린 줄은 칸을 비우거나 형식을 어긴 것이다. 수집 경위, 권리, 동의서는 예시다.
   엑셀의 1~2줄은 칸 이름과 설명이라 첫 자료가 3번째 줄이다. */
const own=id=>D.recs.find(r=>r.id===id)._b,cut=o=>Object.fromEntries(Object.entries(o).filter(x=>x[1]));
const row=(id,f,x)=>{const r=own(id);return cut(Object.assign({'파일 이름':f,'자료명':r.t,'유형':r.ty,'수집 경위':r.aq,'자료 설명':r.de,'시기':r.dt,'시기 추정':r.es?'예':'','소속 시리즈':r.sr,'주제어1':r.kw[0],'그림을 못 보는 분을 위한 설명':r.al,'알아볼 수 있는 얼굴':r.fc?'예':'아니오','개인정보 노출':'아니오','권리 상태':'대학 보유','공개 수준':'공개','주제어2':r.kw[1],'주제어3':r.kw[2],'관련 인물':r.pe.join(', '),'관련 조직':r.og.join(', '),'관련 공간':r.sp.join(', '),'소장처':r.ho,'출처':r.so,'원본 형태':r.of},x))};
const evr=(d,x)=>{const i=D.events.findIndex(e=>e[0]===d[0]&&e[1].includes(d[1])),e=D.events[i],v=D.evi[i]||{};return cut(Object.assign({'날짜':e[0].replace(/\./g,'-'),'사건':e[1],'분류':e[2],'주요 사건':e[3]?'예':'','해설':v.bd,'짧은 제목':v.ti,'관련 인물':(v.pp||[]).join(', '),'관련 조직':(v.og||[]).join(', '),'관련 이야기 번호':(v.sty||[]).join(', ')},x))};
const PACK={
rec:{n:'자료',s:'1_자료',t:'자료명',k:'유형',rows:[
 row('ceremony_1978','1978_ceremony_01.jpg',{'권리 상태':'확인 중'}),
 row('jefferson_1990','1990_jefferson_01.jpg'),
 row('lab_building','0000_lab_building_01.jpg',{'공개 수준':''}),
 row('campus_2023','2023_campus_01.jpg'),
 row('library_front','2022_library_front_01.jpg'),
 row('library_aerial','2022_library_aerial_01.jpg'),
 row('healing_1','2024_healing_01.jpg',{'수집 경위':'부서 이관'}),
 row('healing_2','2024_healing_01.jpg',{'수집 경위':'부서 이관'}),
 row('library_lobby','2024_library_lobby_01.jpg',{'공개 수준':'제한 공개'}),
 row('plan','0000_plan_01.jpg',{'유형':'조감도'}),
 row('gate_1979','1979_gate_01'),
 row('welcome_1978','1978_welcome_01.jpg',{'시기':'1978.4.12'}),
 row('library_side','0000_library_side_01.jpg',{'자료명':''}),
 row('anniversary_2008','2008_anniversary_01.jpg')]},
cs:{n:'동의서',s:'1-1_동의서',t:'자료의 파일 이름',k:'종류',rows:[
 {'자료의 파일 이름':'1978_ceremony_01.jpg','종류':'초상','동의 범위':'확인 중'},
 {'자료의 파일 이름':'2024_healing_01.jpg','종류':'초상','동의 범위':'전체 공개','동의일':'2026.12.22','동의서 파일 이름':'consent_001.pdf'},
 {'자료의 파일 이름':'2024_healing_02.jpg','종류':'초상','동의 범위':'전체 공개','동의일':'2026-12-22','동의서 파일 이름':'consent_002.pdf'}]},
ev:{n:'연혁',s:'2_연혁',t:'사건',k:'분류',rows:[
 evr(['1974.07.06','개원'],{'근거 자료':'1974_hospital_01.jpg','대표 사진 파일 이름':'1974_hospital_01.jpg'}),
 evr(['1978.01.14','순천향의과대학'],{'근거 자료':'1978_ceremony_01.jpg','관련 조직':'순천향의과대학'}),
 evr(['1979.09.20','물리학과'],{'근거 자료':'1979_gate_01.jpg','대표 사진 파일 이름':'1979_gate_01.jpg'}),
 evr(['1980.03.01','교명'],{'분류':'조직/제도'})]}};
/* 사진 폴더에 든 파일 → 화면에 보일 그림 */
const PHOTO={'0000_lab_building_01.jpg':'lab_building','0000_library_side_01.jpg':'library_side','0000_plan_01.jpg':'plan','1978_ceremony_01.jpg':'ceremony_1978','1978_welcome_01.jpg':'welcome_1978','1979_gate_01.jpg':'gate_1979','1990_jefferson_01.jpg':'jefferson_1990','2022_library_aerial_01.jpg':'library_aerial','2022_library_front_01.jpg':'library_front','2023_campus_01.jpg':'campus_2023','2024_healing_01.jpg':'healing_1','2024_healing_02.jpg':'healing_2','2024_library_lobby_01.jpg':'library_lobby','2025_cheonan_01.jpg':'cheonan_2025'};


/* ---- 이어지는 상태: 지금 단계, 화면에서 고친 값, 올린 결과 ---- */
const W=S.bulk=Object.assign({step:1,max:1,fix:{},done:false,last:null,src:null,pics:[]},S.bulk);
/* src가 있으면 올린 엑셀에서 읽은 줄, 없으면 보기 묶음. pics는 고른 사진의 이름, URLS는 이 화면에 있는 동안만 쓰는 그림 */
const KS=Object.keys(PACK),URLS={},real_=()=>!!W.src;
const has=f=>real_()?W.pics.includes(f):!!PHOTO[f],files_=()=>real_()?W.pics:Object.keys(PHOTO);
const thumb=f=>{const u=real_()?URLS[f]:PHOTO[f]&&'img/'+PHOTO[f]+'.webp';return u?'<img class="th" src="'+u+'" alt="">':'<span class="th doc">'+(has(f)?'사진':'없음')+'</span>'};
const src=k=>real_()?W.src.rows[k]:PACK[k].rows.map((x,i)=>[i+3,x]);
if(A.q.has('r')&&W.last){W.step=W.max=4;W.done=true}
const can=()=>S.role!=='approver';
let tab='rec',only='',open=W.src?'':'rec-9',all;

/* ---- 검사 ---- */
const R={ok:['open','올릴 수 있음',IC.open],warn:['wait','확인 필요',IC.wait],fix:['back','고쳐야 올라감',IC.no]};
const mk=(l,t)=>'<span class="st '+R[l][0]+'">'+R[l][2]+(t||R[l][1])+'</span>';
const file=v=>v['파일 이름']||'',real=A.okWhen;
const full=x=>x.length===10&&real(x),signed=(f,l)=>f&&l.some(c=>c['자료의 파일 이름']===f&&c['종류']==='초상'&&full(c['동의일']||'')&&!c['중지 요청일']);
/* l: fix 고쳐야 올라감, warn 올라가지만 확인. st가 1이면 승인 요청을 막는 규칙(셋) */
function check(k,r,recs,cons){
 const v=r.v,o=[],add=(l,c,m,e,st)=>o.push({l,c,m,e,st}),E0='먼저 채울 칸이 비어 있습니다.';
 const pick=(c,must)=>{const x=v[c];if(!x){if(must)add('fix',c,E0+' 목록에서 골라 주세요.','list')}else if(!LIST[c].includes(x))add('fix',c,'「'+x+'」'+(/[가-힣]$/.test(x)?jo(x,'은','는').slice(-1):'은')+' 목록에 없는 말입니다. 목록에서 골라 주세요.','list')};
 const need=c=>{if(!v[c])add('fix',c,E0,'text')};
 const date=(c,day,span)=>{const x=v[c];if(!x)return;if(day?!full(x):!real(x,span))add('fix',c,'「'+x+'」'+(day?'은 날짜 모양이 다릅니다. 2026-12-24처럼 적습니다.':'은 시기를 적은 모양이 다릅니다. '+(span?A.WHEN_H:'1978, 1978-03, 1978-03-15 가운데 하나로 적습니다.')),'text');else if(!day&&/-01-01$/.test(x))add('warn',c,'1월 1일입니다. 날짜를 몰라 채운 것이면 연도만 적습니다.')};
 const link=(c,must)=>(v[c]||'').split(',').map(x=>x.trim()).filter(Boolean).forEach(x=>{if(!recs.some(q=>file(q.v)===x||q.v['자료명']===x)&&!(!must&&real_()&&D.recs.some(q=>q.t===x)))add(must?'fix':'warn',c,'「'+x+'」'+'을 「1_자료」 시트에서 찾지 못했습니다.'+(must?'':' 잇지 않고 올라갑니다.'),must?'rf':'')});
 /* 인물, 조직, 공간, 시리즈는 이름 목록에 있는 것만 잇는다. 옛 이름으로 적어도 찾는다 */
 const names=(c,kind)=>(v[c]||'').split(',').map(x=>x.trim()).filter(Boolean).forEach(x=>{if(!A.canon(kind,x))add('warn',c,'「'+x+'」'+jo(x,'을','를').slice(-1)+' 이름 목록에서 찾지 못했습니다. 잇지 않고 올라갑니다.')});
 if(k==='rec'){
  const f=file(v),same=recs.filter(x=>f&&x!==r&&file(x.v)===f),vis=v['공개 수준']||'비공개',rt=v['권리 상태']||'확인 중';
  if(!f)add('warn','파일 이름','비어 있습니다. 파일 없이 올라가고 나중에 채울 수 있습니다.');
  else if(!/\.[a-z]{3,4}$/i.test(f))add('fix','파일 이름','끝에 .jpg 같은 꼬리가 없어 사진과 짝을 찾지 못합니다.','file');
  else if(/\s/.test(f))add('fix','파일 이름','파일 이름에는 빈칸을 쓰지 않습니다.','file');
  else if(same.length)add('fix','파일 이름',same.map(x=>x.no+'번째').join(', ')+' 줄에도 같은 이름을 적었습니다. 둘 가운데 하나를 고쳐 주세요.','file');
  else if(!has(f))add('warn','파일 이름','사진 폴더에 이 이름의 파일이 없습니다. 사진 없이 올라갑니다.');
  need('자료명');pick('유형',1);pick('수집 경위');date('시기',0,1);
  ['시기 추정','주제어1','주제어2','주제어3','성과','원본 형태','알아볼 수 있는 얼굴','개인정보 노출','권리 상태','공개 수준','내려받기 허락'].forEach(c=>pick(c));
  if(vis==='공개'&&(rt==='확인 중'||rt==='권리 미확보'))add('warn','권리 상태','공개인데 권리 상태가 '+rt+'입니다. 권리를 확인하거나 공개 수준을 바꿔야 승인을 요청할 수 있습니다.','',1);
  if(vis==='제한 공개'&&!v['제한 사유'])add('warn','제한 사유','제한 공개인데 사유가 비어 있습니다. 사유를 적어야 승인을 요청할 수 있습니다.','text',1);
  if(vis==='공개'&&v['개인정보 노출']==='예')add('warn','개인정보 노출','공개인데 개인정보가 보입니다. 가린 사본으로 바꾸거나 공개 수준을 바꿔야 승인을 요청할 수 있습니다.','',1);
  if(vis==='공개'&&v['알아볼 수 있는 얼굴']==='예'&&!signed(f,cons))add('warn','알아볼 수 있는 얼굴','얼굴이 보이는데 초상 동의서가 없습니다. 「1-1_동의서」 시트를 확인합니다.');
  if(!v['시기'])add('warn','시기','비어 있습니다. 방문자 화면에 시기 미상으로 나옵니다.');
  if(!v['수집 경위']||v['수집 경위']==='확인 중')add('warn','수집 경위','확인 중입니다. 어디에서 받은 자료인지 확인합니다.');
  if(!v['자료 설명'])add('warn','자료 설명','비어 있습니다. 공개하기 전에 채웁니다.');
  if(v['유형']==='사진'&&!v['그림을 못 보는 분을 위한 설명'])add('warn','그림을 못 보는 분을 위한 설명','비어 있습니다. 공개하기 전에 채웁니다.');
  if(!v['소장처'])add('warn','소장처','비어 있습니다. 원본을 가진 곳을 확인합니다. 책에서 옮긴 자료는 책 이름과 쪽을 「출처」에 적습니다.');
  names('관련 인물','pe');names('관련 조직','og');names('관련 공간','sp');
  if(v['소속 시리즈']&&!D.auth.sr.includes(v['소속 시리즈']))add('warn','소속 시리즈','「'+v['소속 시리즈']+'」 시리즈가 아직 목록에 없습니다. 잇지 않고 올라갑니다.');
  if(v['유형']==='영상·음성'&&!v['재생 시간'])add('warn','재생 시간','영상·음성인데 재생 시간이 비어 있습니다.');
 }
 if(k==='cs'){
  if(!v['자료의 파일 이름'])add('fix','자료의 파일 이름',E0,'rf');else link('자료의 파일 이름',1);
  pick('종류',1);pick('동의 범위');date('동의일',1);date('중지 요청일',1);
  if(!v['동의 범위']||v['동의 범위']==='확인 중')add('warn','동의 범위','확인 중입니다. 동의서를 받은 뒤에 채웁니다.');
  if(!v['동의일'])add('warn','동의일','비어 있습니다. 동의서에 적힌 날을 적습니다.');
  if(!v['동의서 파일 이름'])add('warn','동의서 파일 이름','비어 있습니다. 동의서를 스캔한 파일을 붙입니다.');
  if(v['중지 요청일'])add('warn','중지 요청일','그만 쓰기를 바란 동의서입니다. 이 자료는 비공개로 들어갑니다.');
 }
 if(k==='ev'){
  if(!v['날짜'])add('fix','날짜',E0,'text');date('날짜');need('사건');pick('분류',1);pick('주요 사건');
  if(!v['근거 자료'])add('warn','근거 자료','비어 있습니다. 이 사건을 확인한 자료를 잇습니다.');link('근거 자료');link('대표 사진 파일 이름');names('관련 인물','pe');names('관련 조직','og');names('관련 장소','sp');
  (v['관련 이야기 번호']||'').split(',').map(x=>x.trim()).filter(Boolean).forEach(x=>{if(!D.stories[x-1])add('fix','관련 이야기 번호','「'+x+'」 이야기가 없습니다. 1에서 50 사이의 번호를 적습니다.','text')});
  if(v['주요 사건']==='예'&&!v['해설'])add('warn','해설','주요 사건인데 해설이 비어 있습니다.');
 }
 return o.sort((a,b)=>(a.l==='warn')-(b.l==='warn')||(b.st||0)-(a.st||0));
}
function run(){
 all=[];KS.forEach(k=>src(k).forEach(([no,x])=>{const id=k+'-'+no;all.push({id,k,no,v:Object.assign({},x,W.fix[id]),ch:!!W.fix[id]})}));
 const recs=all.filter(r=>r.k==='rec'),cons=all.filter(r=>r.k==='cs').map(r=>r.v);
 all.forEach(r=>{r.is=check(r.k,r,recs,cons);r.l=r.is.some(i=>i.l==='fix')?'fix':r.is.length?'warn':'ok'});
}
const n=(l,k)=>all.filter(r=>(!l||r.l===l)&&(!k||r.k===k)).length,up=k=>n('ok',k)+n('warn',k);
const paired=()=>all.filter(r=>r.k==='rec'&&has(file(r.v))).map(r=>file(r.v)),lone=()=>files_().filter(f=>!paired().includes(f));
const title=r=>r.v[PACK[r.k].t]||'',when=r=>r.k==='cs'?r.v['동의일']||'':(r.v[r.k==='ev'?'날짜':'시기']||'')+(r.v['시기 추정']==='예'?' 추정':'');
const cnt=(o,z)=>KS.filter(k=>o[k]||z).map(k=>PACK[k].n+' '+o[k]+'건').join(', ');

/* ---- 확인 단계 그리기 ---- */
function control(r,i,x){
 const id='c-'+r.id+'-'+x,v=r.v[i.c]||'',h=HINT[i.c];let e;
 if(i.e==='list'||i.e==='file'||i.e==='rf'){const o=i.e==='list'?LIST[i.c]:i.e==='rf'?all.filter(x=>x.k==='rec'&&(real_()?file(x.v):PHOTO[file(x.v)])).map(x=>file(x.v)):lone();
  e='<select id="'+id+'" data-c="'+i.c+'">'+(o.includes(v)?'':'<option value="'+esc(v)+'">'+(v?'지금 값: '+esc(v):'고르기')+'</option>')+o.map(p=>'<option'+(p===v?' selected':'')+'>'+p+'</option>').join('')+'</select>'}
 else e='<input type="text" id="'+id+'" data-c="'+i.c+'" value="'+esc(v)+'" autocomplete="off"'+' maxlength="60"'+'>';
 return '<div class="f"><label for="'+id+'"><span class="sr">'+r.no+'번째 줄 '+i.c+' </span>고칠 값</label>'+e+(h?'<span class="h">'+h+'</span>':'')+'</div>';
}
function detail(r,c){
 const v=Object.entries(r.v).filter(x=>x[1]);
 return '<tr class="x" id="x-'+r.id+'"><td colspan="'+c+'"><div class="xd"><form data-id="'+r.id+'" novalidate>'+
 (r.is.length?'<ul class="is">'+r.is.map((i,x)=>'<li><div>'+(i.st?'<span class="st back">'+IC.stop+'승인 요청을 막음</span>':mk(i.l,i.l==='fix'?'고칠 곳':'확인할 것'))+'<p><b>'+i.c+'</b>'+esc(i.m)+'</p></div>'+(i.e&&can()?control(r,i,x):'')+'</li>').join('')+'</ul>':'<p>고칠 곳이 없습니다. 그대로 올릴 수 있습니다.</p>')+
 (can()&&(r.is.some(i=>i.e)||r.ch)?'<p class="bt">'+(r.is.some(i=>i.e)?'<button type="submit" class="b p">고친 값으로 다시 확인</button>':'')+(r.ch?'<button type="button" class="b" data-undo>엑셀 값으로 되돌리기</button>':'')+'</p>':'')+
 '</form><div><h3 class="side-h">엑셀 '+r.no+'번째 줄에 적힌 값</h3><dl class="kv">'+v.map(x=>'<dt>'+x[0]+'</dt><dd>'+esc(x[1])+(W.fix[r.id]&&x[0] in W.fix[r.id]?' <span class="tag a">화면에서 고침</span>':'')+'</dd>').join('')+'</dl></div></div></td></tr>';
}
const nm=f=>((all.find(r=>r.k==='rec'&&file(r.v)===f)||{v:{}}).v['자료명']||'');
function rows(){list();label()}
function list(){
 const ph=tab==='photo',P=PACK[tab],T=t=>'<tr>'+t.map(x=>'<th'+(x[1]?' style="width:'+x[1]+'"':'')+'>'+x[0]+'</th>').join('')+'</tr>';
 $('#pane').setAttribute('aria-labelledby','tab-'+tab);$('#fl').hidden=ph;$('#nos').textContent=ph?'엑셀의 파일 이름과 폴더의 파일 이름을 맞추어 본 결과입니다.':'';
 $('#fl').innerHTML=ph?'':[['','모두'],['fix','고칠 곳만 보기'],['warn','확인 필요만 보기']].map(x=>'<button type="button" data-o="'+x[0]+'" aria-pressed="'+(only===x[0])+'">'+x[1]+' '+n(x[0],tab)+'</button>').join('');
 if(ph){
  const miss=all.filter(r=>r.k==='rec'&&r.is.some(i=>i.l==='warn'&&i.c==='파일 이름')&&file(r.v));
  $('#th').innerHTML=T([['그림','84px'],['파일 이름'],['결과','170px'],['짝이 된 줄','44%']]);
  $('#tb').innerHTML=files_().map(f=>{const w=all.filter(r=>r.k==='rec'&&file(r.v)===f);return [f,f,w.length>1?'fix':w.length?'ok':'warn',w.length>1?'두 줄이 함께 적음':w.length?'짝을 찾음':'엑셀에 없음',w.length?w.map(r=>r.no+'번째 줄 '+(title(r)||'(자료명이 비어 있음)')).join(', '):'올리지 않습니다. 쓸 사진이면 「1_자료」 시트에 줄을 더해 주세요.']}).concat(miss.map(r=>[file(r.v),'','warn','폴더에 없음',r.no+'번째 줄 '+title(r)+'. 사진 없이 올라갑니다.'])).sort((a,b)=>(a[2]==='ok')-(b[2]==='ok'))
   .map(x=>'<tr><td class="im">'+(x[1]?thumb(x[1]):'<span class="th doc">없음</span>')+'</td><td><b>'+esc(x[0])+'</b></td><td>'+mk(x[2],x[3])+'</td><td>'+esc(x[4])+'</td></tr>').join('');
  $('#em').hidden=!!$('#tb').innerHTML;$('#em').textContent='고른 사진이 없습니다. 사진 폴더 없이도 엑셀만 올릴 수 있습니다.';return;
 }
 const l=all.filter(r=>r.k===tab&&(!only||r.l===only)),im=tab!=='ev',c=im?8:7;
 $('#th').innerHTML=T([['엑셀 줄','72px'],['결과','134px']].concat(im?[['그림','84px']]:[],[[tab==='cs'?'자료명':P.t],[tab==='cs'?'동의일':tab==='ev'?'날짜':'시기','112px'],[P.k,im?'80px':'112px'],['고칠 곳과 확인할 것','23%'],['<span class="sr">자세히 보기</span>','92px']]));
 $('#tb').innerHTML=l.map(r=>{const on=open===r.id,f=file(r.v)||r.v['자료의 파일 이름']||'',a=r.is.filter(i=>i.l==='fix').map(i=>i.c),b=r.is.filter(i=>i.l==='warn').map(i=>i.c),s=a.length?a:b;
  return '<tr class="r'+(on?' on':'')+'" data-id="'+r.id+'"><td class="no">'+r.no+'</td><td class="rs">'+mk(r.l)+'</td>'+(im?'<td class="im">'+thumb(f)+'</td>':'')+
  '<td class="ti">'+((tab==='cs'?nm(f):r.v[P.t])?'<b>'+esc(tab==='cs'?nm(f):r.v[P.t])+'</b>':'<b class="miss">'+(tab==='cs'?'이을 자료가 없음':'자료명이 비어 있음')+'</b>')+(im?'<br><span class="dim sm">'+(esc(f)||'파일 없음')+'</span>':'')+'</td><td>'+esc(when(r))+'</td><td>'+esc(r.v[P.k]||'')+'</td><td class="wh">'+(s.length?s.slice(0,2).join(', ')+(s.length>2?' 외 '+(s.length-2)+'곳':''):'<span class="dim">없음</span>')+(r.ch?'<br><span class="tag a">화면에서 고침</span>':'')+
  '</td><td class="op"><button type="button" class="t" data-op aria-expanded="'+on+'"'+(on?' aria-controls="x-'+r.id+'"':'')+'><span class="sr">엑셀 '+r.no+'번째 줄 </span>'+(on?'접기':'자세히')+'</button></td></tr>'+(on?detail(r,c):'')}).join('');
 $('#em').hidden=!!l.length;$('#em').textContent=only==='fix'?'이 시트에는 고칠 곳이 없습니다.':'해당하는 줄이 없습니다.';
}
function heads(){
 const s='<span>모두 <b>'+all.length+'</b>줄</span>'+['ok','warn','fix'].map(l=>'<span class="st '+R[l][0]+'">'+R[l][2]+'<span>'+R[l][1]+' <b>'+n(l)+'</b>줄</span></span>').join('');
 if($('#sum').innerHTML!==s)$('#sum').innerHTML=s;
 $('#pack').textContent=real_()?W.src.name+'에서 읽은 줄입니다':'보기 묶음입니다. 역사관에 이미 있는 자료로 만들었고, 수집 경위와 권리, 동의서는 실제로 확인한 값이 아닙니다';
 $('#tabs').innerHTML=KS.map(k=>[k,PACK[k].n,n('',k)+'건']).concat([['photo','사진 짝 맞추기',files_().length+'장']]).map(x=>'<button type="button" role="tab" id="tab-'+x[0]+'" aria-controls="pane" data-t="'+x[0]+'" aria-selected="'+(x[0]===tab)+'" tabindex="'+(x[0]===tab?0:-1)+'">'+x[1]+'<span>'+x[2]+'</span></button>').join('');
 $('#csv').disabled=!n('fix');
}

/* ---- 올리기 단계 ---- */
const table=(h,b)=>'<div class="face"><table class="wide"><thead><tr>'+h.map(x=>'<th'+(x[1]?' style="'+x[1]+'"':'')+'>'+x[0]+'</th>').join('')+'</tr></thead><tbody>'+b+'</tbody></table></div>';
const RT='width:150px;text-align:right',num=x=>'<td class="nu">'+x+'</td>';
const skips=l=>l.length?table([['시트','width:90px'],['엑셀 줄','width:84px'],['이름','width:34%'],['건너뛴 까닭']],l.map(x=>'<tr><td>'+x[0]+'</td><td>'+x[1]+'</td><td><b>'+esc(x[2])+'</b></td><td>'+x[3].map(esc).join('<br>')+'</td></tr>').join('')):'<p class="dim">건너뛴 줄이 없습니다.</p>';
const skipList=()=>all.filter(r=>r.l==='fix').map(r=>[PACK[r.k].n,r.no,title(r)||'(비어 있음)',r.is.filter(i=>i.l==='fix').map(i=>i.c+': '+i.m)]);
function last(){
 const L=W.last;$('#h4').textContent=W.done?'올린 결과':'올릴 내용';
 if(W.done){
  $('#res').innerHTML='<p class="dim lead">'+L.at+'에 '+jo(L.who,'이','가')+' 올렸습니다. '+(L.demo?'보기 묶음은 기록관 자료 목록의 건수에 더해지지 않습니다.':esc(L.f)+'에서 읽은 줄이 기록관 자료와 연혁에 작성 중으로 들어갔습니다. 등록 번호 '+L.id+'번입니다.')+'</p>'+
  table([['시트'],['올린 건수',RT],['들어간 상태','width:200px;padding-left:60px'],['승인 요청 전에 확인할 것',RT.replace(150,220)],['건너뛴 줄',RT]],KS.map(k=>'<tr><td><b>'+PACK[k].n+'</b></td>'+num('<b>'+L.n[k]+'</b>건')+'<td style="padding-left:60px">'+(!L.n[k]?'':k==='cs'?'자료에 붙음':A.mark('draft'))+'</td>'+num(L.w[k]+'건')+num(L.s[k]+'줄')+'</tr>').join(''))+logBox()+
  '<h2 class="h2 nx">건너뛴 줄 '+L.skip.length+'줄<small>'+(L.skip.length?'엑셀에서 고친 뒤 이 줄만 다시 올리면 됩니다':'')+'</small></h2>'+skips(L.skip);return}
 const f=lone(),bk=all.filter(r=>r.l!=='fix'&&r.is.some(i=>i.st)).length,np=all.filter(r=>r.k==='rec'&&r.l!=='fix'&&!has(file(r.v))).length;
 $('#res').innerHTML=table([['시트'],['올라가는 줄',RT],['그 가운데 확인 필요',RT.replace(150,190)],['건너뛰는 줄',RT]],KS.map(k=>'<tr><td><b>'+PACK[k].n+'</b></td>'+num('<b>'+up(k)+'</b>건')+num(n('warn',k)+'건')+num(n('fix',k)+'줄')+'</tr>').join(''))+
 '<h2 class="h2 nx">이렇게 들어갑니다</h2><dl class="kv big"><dt>상태</dt><dd>'+A.mark('draft')+' 모두 작성 중입니다. 누가 올려도 승인 없이 공개되지 않습니다.</dd><dt>공개 수준</dt><dd>엑셀에서 비워 둔 줄은 비공개로 들어갑니다.</dd><dt>번호</dt><dd>올리는 차례대로 자료번호(SCH)와 연표번호(TL)가 붙습니다.</dd>'+(bk?'<dt>승인 요청</dt><dd>자료 '+bk+'건은 막는 규칙에 걸려 있습니다. 고칠 때까지 승인을 요청할 수 없습니다.</dd>':'')+''+(np?'<dt>사진</dt><dd>자료 '+np+'건은 사진 없이 들어갑니다. 나중에 자료를 열어 붙일 수 있습니다.</dd>':'')+(f.length?'<dt>남는 사진</dt><dd>엑셀에 없는 사진 '+f.length+'장은 올리지 않습니다. '+f.join(', ')+'</dd>':'')+'</dl>'+
 '<p class="dim sm" style="margin-top:18px">'+(real_()?'올린 묶음에는 등록 번호가 붙습니다. 승인하기 전이면 한 묶음을 통째로 되돌릴 수 있습니다.':'보기 묶음입니다. 올리기를 누르면 결과와 등록 기록만 남습니다.')+'</p>';
}

/* ---- 일괄 등록 기록. ERD의 칸: 등록 번호, 파일 이름, 넣은 줄, 걸린 줄, 올린 사람, 올린 일시 ---- */
const left=i=>S.add.concat(S.addE).filter(x=>x.imp===i),done1=x=>(x.k||x.id) in S.base,wide=x=>'<td class="nu">'+x+'줄</td>';
function logBox(){
 return '<h2 class="h2 nx">일괄 등록 기록<small>엑셀을 한 번 올릴 때마다 한 줄이 남고, 한 묶음씩 되돌립니다</small></h2>'+(S.imp.length?table([['등록 번호','width:92px'],['파일 이름'],['넣은 줄','width:88px;text-align:right'],['걸린 줄','width:88px;text-align:right'],['올린 사람','width:120px;padding-left:28px'],['올린 일시','width:150px'],['되돌리기','width:210px;text-align:right']],S.imp.slice().reverse().map(m=>{const l=left(m.id),op=l.filter(done1).length;
  return '<tr><td><b>'+m.id+'</b></td><td><b>'+esc(m.f)+'</b>'+'</td>'+wide(m.ok)+wide(m.bad)+'<td style="padding-left:28px">'+m.who+'</td><td>'+m.at+'</td><td style="text-align:right">'+(m.undo?'<span class="dim">'+m.undo+(m.keep?'<br>승인한 '+m.keep+'건은 남김':'')+'</span>':!can()?'<span class="dim">올린 상태</span>':op&&op===l.length&&!m.demo?'<span class="dim">모두 승인함</span>':'<button type="button" class="b s" data-undoall="'+m.id+'">한 묶음 되돌리기</button>')+'</td></tr>'}).join('')):'<p class="dim">아직 일괄 등록한 기록이 없습니다.</p>');
}
/* 한 묶음 되돌리기: 이 번호로 들어온 줄 가운데 한 번도 승인하지 않은 것을 뺀다. 승인한 것은 남기고 알린다 */
function undoAll(i){
 const m=S.imp.find(x=>x.id===i),l=left(i),keep=l.filter(done1),out=l.filter(x=>!done1(x)),ids=out.map(x=>x.k||x.id);
 A.askWhy({title:'한 묶음 되돌리기',text:'등록 번호 '+i+'번 「'+esc(m.f)+'」'+(m.demo?'은 보기 묶음이라 기록만 되돌립니다.':'으로 넣은 '+out.length+'건을 뺍니다. 올린 뒤에 고친 내용도 함께 빠집니다.'+(keep.length?' 이미 승인한 '+keep.length+'건은 남습니다. 그 자료는 자료 화면에서 바로 내립니다.':'')),label:'까닭',go:'되돌리기'},w=>{
  const no=x=>!ids.includes(x),fix=o=>{['sr','rc'].forEach(k=>{if(Array.isArray(o[k]))o[k]=o[k].filter(no)});if(!no(o.im))o.im=''};
  S.add=S.add.filter(x=>no(x.id));S.addE=S.addE.filter(x=>no(x.k));S.req=S.req.filter(x=>no(x.id));ids.forEach(k=>['st','ed','pb','hide'].forEach(q=>delete S[q][k]));
  Object.values(S.ed).concat(Object.values(S.base),S.addE,A.E,A.P).forEach(fix);
  [D.recs,A.E].forEach(L=>{for(let j=L.length;j--;)if(!no(L[j].k||L[j].id))L.splice(j,1)});
  m.undo=A.nowT().slice(0,16)+' 되돌림';m.keep=keep.length;
  A.addLog('일괄 등록',m.f+' (등록 번호 '+i+'번)','','',(m.demo?'기록만 되돌림':out.length+'건을 뺌'+(keep.length?', 승인한 '+keep.length+'건은 남김':''))+'. '+w,'bulk','되돌리기');A.draw();draw();A.toast(m.demo?'기록을 되돌렸습니다.':out.length+'건을 뺐습니다.')});
}

/* ---- 읽은 줄을 자료와 연혁으로 넣는다. 모두 작성 중이고, 엑셀에서 비워 둔 공개 수준은 비공개다 ---- */
const arr=x=>(x||'').split(',').map(v=>v.trim()).filter(Boolean),yes=x=>x==='예'?1:0,uniq=l=>[...new Set(l.filter(Boolean))],named=(x,k)=>uniq(arr(x).map(v=>A.canon(k,v)));
function putAll(id){
 const VK=Object.fromEntries(Object.entries(A.VS).map(x=>[x[1],x[0]])),ok=all.filter(r=>r.l!=='fix'),by={},cons=ok.filter(r=>r.k==='cs').map(r=>r.v);
 ok.filter(r=>r.k==='rec').forEach(({v})=>{const f=file(v),cs=cons.filter(c=>f&&c['자료의 파일 이름']===f).map(c=>[c['종류']||'',c['동의 범위']||'',c['동의일']||'',c['동의서 파일 이름']||'',c['중지 요청일']||'']),stop=cs.some(c=>c[4]),bk=[v['발행기관'],v['발행 연도'],v['저자'],v['권호']].map(x=>x||'');
  const r=A.addRec({id:'new'+(++S.seq),no:A.nextNo(v['유형']),t:v['자료명'],d:'',dt:v['시기']||'',es:yes(v['시기 추정']),ty:v['유형'],kd:'',ex:v['분량']||'',du:v['재생 시간']||'',bk:bk.some(Boolean)?bk:0,pl:'',cr:v['만든 사람']||'',ho:v['소장처']||'',so:v['출처']||'',fn:v['원래 파일 이름']||f,fw:'',
   aq:v['수집 경위']||'확인 중',of:v['원본 형태']||'',de:v['자료 설명']||'',al:v['그림을 못 보는 분을 위한 설명']||'',rs:v['권리 상태']||'확인 중',rh:v['권리자']||'',ut:v['이용 조건']||'',fc:yes(v['알아볼 수 있는 얼굴']),pv:yes(v['개인정보 노출']),cs,vs:stop?'closed':VK[v['공개 수준']]||'closed',vr:v['제한 사유']||'',dl:yes(v['내려받기 허락']),
   kw:uniq([v['주제어1'],v['주제어2'],v['주제어3']]),pf:v['성과']?[v['성과']]:[],pe:named(v['관련 인물'],'pe'),og:named(v['관련 조직'],'og'),sp:named(v['관련 공간'],'sp'),sr:D.auth.sr.includes(v['소속 시리즈'])?v['소속 시리즈']:'',ro:{},st:'draft',im:0,sc:0,sz:'',df:0,imp:id});
  if(f)by[f]=r.id;by[r.t]=by[r.t]||r.id});
 const find=x=>by[x]||(D.recs.find(r=>r.t===x)||{}).id||'';
 ok.filter(r=>r.k==='ev').forEach(({v})=>A.addEv({k:'evn'+(++S.seq),no:A.nextEv(),d:v['날짜'].replace(/-/g,'.'),dn:v['추정 범위']||'',t:v['사건'],ti:v['짧은 제목']||'',c:v['분류'],mj:!!yes(v['주요 사건']),bd:v['해설']||'',ok:true,sty:arr(v['관련 이야기 번호']).map(Number),pp:named(v['관련 인물'],'pe'),og:named(v['관련 조직'],'og'),sp:named(v['관련 장소'],'sp'),sr:uniq(arr(v['근거 자료']).map(find)),im:find(v['대표 사진 파일 이름']||''),dept:0,imp:id}));
}

/* 좁은 화면에서는 표의 머리 줄이 안 보이므로 칸마다 이름을 단다 */
const SKIP=['시트','받을 파일','쓰는 때','그림','결과','이름','자료명','사건','파일 이름','자세히 보기','받기'];
const label=()=>$$('main table').forEach(t=>{const h=$$('th',t).map(x=>x.textContent);$$('tbody tr:not(.x)',t).forEach(r=>[...r.cells].forEach((c,i)=>{if(h[i]&&!SKIP.includes(h[i]))c.dataset.h=h[i]}))});

/* ---- 단계 ---- */
const STEP=['양식 받기','파일 올리기','확인','올리기'];
function draw(){
 run();const s=W.step,B=(id,t,c)=>'<button type="button" class="b'+(c||'')+'" data-g="'+id+'">'+t+'</button>',fx=n('fix');
 $('#step').innerHTML=STEP.map((t,i)=>{const k=i+1,c=k===s&&!W.done;return '<li class="'+(k<s||W.done?'d':c?'c':'')+'"><button type="button" data-s="'+k+'"'+(k===s?' aria-current="step"':'')+(k>W.max||W.done?' disabled':'')+'><b>'+k+'</b>'+t+(k<s||W.done?'<span class="sr">, 마침</span>':'')+'</button></li>'}).join('');
 [1,2,3,4].forEach(k=>$('#s'+k).hidden=k!==s);
 if(s===3){heads();rows()}if(s===4)last();$('#ilog').innerHTML=s===1?logBox():'';if(s===2)got();label();
 $('#now').innerHTML=s===1?'양식을 받아 아는 칸부터 채워 주세요.<small>이미 채운 양식이 있으면 다음 단계로 갑니다.</small>'
 :s===2?'채운 엑셀 한 권과 사진 폴더를 골라 주세요.<small>엑셀에 적은 파일 이름과 폴더의 파일 이름이 같아야 짝을 찾습니다.</small>'
 :s===3?(fx?(can()?'고칠 곳이 있는 '+fx+'줄을 확인해 주세요.<small>고르는 값과 날짜는 이 화면에서 바로 고칩니다. 그대로 두면 '+fx+'줄을 빼고 '+up()+'건이 올라갑니다.</small>':'고칠 곳이 있는 줄이 '+fx+'줄입니다.<small>고치고 올리는 일은 등록 담당자와 전체 관리자가 합니다. 승인 담당자는 결과만 봅니다.</small>'):'고칠 곳을 모두 고쳤습니다. '+up()+'건을 올릴 수 있습니다.<small>확인이 필요한 줄은 올린 뒤에 자료를 열어 채웁니다.</small>')
 :W.done?W.last.t+'건을 올렸습니다. 한 건씩 확인하고 승인을 요청해 주세요.<small>'+cnt(W.last.n,1)+'이 모두 작성 중으로 들어갔습니다. 승인하기 전에는 방문자에게 보이지 않습니다.</small>'
 :can()?up()+'건을 올리면 모두 작성 중으로 들어갑니다.<small>승인하기 전에는 방문자에게 보이지 않습니다.</small>':'올리기는 등록 담당자와 전체 관리자가 합니다.<small>승인 담당자는 올라온 자료를 승인 요청에서 확인합니다.</small>';
 const D_=s===1?['양식을 채웠으면 엑셀과 사진 폴더를 올립니다','',B('2','다음: 파일 올리기',' p')]
 :s===2?(real_()?['엑셀에서 '+all.length+'줄을 읽었습니다',cnt(Object.fromEntries(KS.map(k=>[k,n('',k)])))+(W.pics.length?', 사진 '+W.pics.length+'장':'')+'. 다음 단계에서 줄마다 확인합니다.',B('1','이전')+B('demo','보기 묶음으로 해 보기')+(all.length?B('3','다음: 읽은 줄 확인하기',' p'):'')]:['파일을 고르지 않아도 볼 수 있습니다','보기 묶음은 엑셀 '+all.length+'줄과 사진 '+files_().length+'장입니다.',B('1','이전')+B('3','보기 묶음으로 해 보기',' p')])
 :s===3?['지금 올리면 '+up()+'건이 들어가고 '+(fx?fx+'줄은 건너뜁니다':'건너뛰는 줄은 없습니다'),'화면에서 고친 값은 엑셀 파일에 적히지 않습니다.',B('2','이전')+B('4','다음: 올리기',' p')]
 :W.done?['다음에 할 일','기록관 자료에서 빈 곳을 채우고 승인을 요청합니다.',(can()?B('new','다른 묶음 올리기'):'')+'<a class="b" href="records.html">기록관 자료에서 보기</a><a class="b p" href="index.html">오늘 할 일로</a>']
 :[cnt(Object.fromEntries(KS.map(k=>[k,up(k)]))),fx?'고쳐야 올라가는 '+fx+'줄은 건너뜁니다.':'건너뛰는 줄은 없습니다.',B('3','이전')+(can()?B('up',up()+'건 올리기',' p'):'')];
 $('#dk').innerHTML='<strong>'+D_[0]+'</strong><span class="dim sm">'+D_[1]+'</span>';$('#dkb').innerHTML=D_[2];
}
const to=k=>{W.step=k;W.max=Math.max(W.max,k);A.save();draw();scrollTo(0,0);$('#s'+k+' h2').focus({preventScroll:true})};
$('#step').onclick=e=>{const b=e.target.closest('[data-s]');if(b)to(+b.dataset.s)};
$('#dkb').onclick=e=>{const g=e.target.dataset.g;if(!g)return;
 if(g==='out')return save();
 if(g==='new'){Object.assign(W,{step:1,max:1,fix:{},done:false,src:null,pics:[]});tab='rec';only='';open='rec-9';return to(1)}
 if(g==='demo'){Object.assign(W,{fix:{},src:null,pics:[]});tab='rec';only='';open='rec-9';return to(3)}
 if(g!=='up')return to(+g);
 const by=f=>Object.fromEntries(KS.map(k=>[k,f(k)]));
 const imp=1+Math.max(0,...S.imp.map(x=>x.id)),nf=n('fix'),f=real_()?W.src.name:'보기 묶음.xlsx';
 W.last={id:imp,f,demo:real_()?0:1,at:'',who:A.ROLE[S.role],t:up(),n:by(up),w:by(k=>n('warn',k)),s:by(k=>n('fix',k)),skip:skipList()};
 if(real_())putAll(imp);
 A.addLog('일괄 등록',f+' (등록 번호 '+imp+'번) '+W.last.t+'건','','draft',cnt(W.last.n,1)+(W.last.skip.length?'. 고칠 곳이 있는 '+W.last.skip.length+'줄은 건너뜀':''),'bulk');
 W.last.at=A.log()[0][0];S.imp.push({id:imp,f,ok:W.last.t,bad:nf,who:W.last.who,at:W.last.at,demo:W.last.demo});W.done=true;W.src=null;W.pics=[];W.fix={};A.draw();to(4);A.toast(W.last.t+'건을 작성 중으로 올렸습니다.')};

/* ---- 확인 단계의 움직임 ---- */
const tabTo=t=>{tab=t;only='';open=(all.find(r=>r.k===t&&r.l==='fix')||{}).id;heads();rows();$('#tab-'+t).focus()};
$('#tabs').onclick=e=>{const b=e.target.closest('[role=tab]');if(b)tabTo(b.dataset.t)};
$('#tabs').onkeydown=e=>{const o=KS.concat('photo'),k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k)tabTo(o[(o.indexOf(tab)+k+o.length)%o.length])};
$('#fl').onclick=e=>{const b=e.target.closest('[data-o]');if(!b)return;only=b.dataset.o;const l=all.filter(r=>r.k===tab&&(!only||r.l===only));if(!l.some(r=>r.id===open))open=only&&l[0]?l[0].id:'';rows();$('#fl [aria-pressed=true]').focus()};
const btn=id=>$('#tb [data-id="'+id+'"] [data-op]');
$('#tb').onclick=e=>{
 if(e.target.closest('[data-undo]')){const id=e.target.closest('form').dataset.id;delete W.fix[id];A.save();draw();(btn(id)||$('#fl [aria-pressed=true]')).focus();A.toast('엑셀에 적힌 값으로 되돌렸습니다.');return}
 const t=e.target.closest('tr.r');if(!t)return;const id=t.dataset.id;open=open===id?'':id;rows();btn(id).focus({preventScroll:true})};
$('#tb').addEventListener('submit',e=>{e.preventDefault();
 const id=e.target.dataset.id,r=all.find(x=>x.id===id),f={};$$('[data-c]',e.target).forEach(i=>{const v=i.value.trim();if(v!==(r.v[i.dataset.c]||''))f[i.dataset.c]=v});
 if(!Object.keys(f).length){A.toast('고친 값이 없습니다. 고칠 값을 고르거나 적어 주세요.');const i=$('[data-c]',e.target);if(i)i.focus();return}
 W.fix[id]=Object.assign({},W.fix[id],f);A.save();draw();
 const m=all.find(x=>x.id===id),b=btn(id),c=$('#x-'+id+' [data-c]');
 (m.l==='fix'&&c||b||$('#tb [data-op]')||$('#fl [aria-pressed=true]')).focus();
 A.toast(r.no+'번째 줄: '+(m.l==='fix'?'아직 고칠 곳이 있습니다.':m.l==='warn'?'이제 올라갑니다. 확인할 것이 남아 있습니다.':'이제 올릴 수 있습니다.'))});
$('#csv').onclick=()=>{
 const l=[['시트','엑셀 줄','이름','고칠 칸','지금 값','고칠 내용']];all.filter(r=>r.l==='fix').forEach(r=>r.is.filter(i=>i.l==='fix').forEach(i=>l.push([PACK[r.k].s,r.no,title(r),i.c,r.v[i.c]||'(비어 있음)',i.m])));
 A.csv('고칠_줄_목록.csv',l);
 A.toast('고칠 줄 목록을 내려받았습니다. 고칠 곳 '+(l.length-1)+'곳입니다.')};

/* ---- 파일 고르기. 이 컴퓨터 안에서만 읽고 어디에도 보내지 않는다 ---- */
const size=b=>b<1024?b+'바이트':b<1048576?Math.round(b/1024)+'KB':(b/1048576).toFixed(1)+'MB';
/* 고른 엑셀의 세 시트를 읽는다. 1줄은 칸 이름, 2줄은 설명이라 3줄부터가 자료다 */
const say=h=>$('#gx').innerHTML=h;
async function xl(fs){const f=[...fs].find(x=>/\.xlsx$/i.test(x.name));if(!fs.length)return;
 if(!f)return say('<p class="miss">엑셀 파일이 아닙니다. 이름이 .xlsx로 끝나는 파일을 골라 주세요.</p>');
 say('<b>'+esc(f.name)+'</b><span class="dim">'+size(f.size)+'</span><p class="sm">엑셀을 읽고 있습니다.</p>');
 let X;try{X=await A.readXlsx(f)}catch(e){return say('<b>'+esc(f.name)+'</b><p class="miss">이 파일을 읽지 못했습니다. 비밀번호를 걸지 않은 .xlsx 파일인지 확인해 주세요.</p>')}
 if(!X[PACK.rec.s]&&!X[PACK.ev.s])return say('<b>'+esc(f.name)+'</b><p class="miss">입력 양식이 아닙니다. 「1_자료」와 「2_연혁」 시트가 있는 파일을 골라 주세요.</p>');
 const rows={},lack=[],more=[];
 KS.forEach(k=>{const R=X[PACK[k].s]||[],h=((R.find(r=>r[0]===1)||[])[1])||[];
  if(R.length){const a=COLS[k].filter(c=>!h.includes(c)),b=h.filter(c=>c&&!COLS[k].includes(c));if(a.length)lack.push('「'+PACK[k].s+'」의 '+a.join(', '));if(b.length)more.push('「'+PACK[k].s+'」의 '+b.join(', '))}
  rows[k]=R.filter(r=>r[0]>2).map(r=>[r[0],Object.fromEntries(h.map((c,j)=>[c,r[1][j]||'']).filter(x=>x[0]&&x[1]&&COLS[k].includes(x[0])))]).filter(r=>Object.keys(r[1]).length)});
 const other=SHEETS.filter(x=>!x[3]).map(x=>[x[0],(X[x[0]]||[]).filter(r=>r[0]>2).length]).filter(x=>x[1]);
 Object.assign(W,{src:{name:f.name,size:f.size,rows,lack,more,other,only:fs.length>1},fix:{},done:false,max:2});tab='rec';only='';open='';A.save();draw()}
function got(){const s=W.src;if(!s)return;
 say('<b>'+esc(s.name)+'</b><span class="dim">'+size(s.size)+'</span>'+(s.only?'<p class="sm miss">한 권만 받습니다. 첫 번째 엑셀만 골랐습니다.</p>':'')+'<p>'+IC.ok.replace('<svg','<svg class="okk"')+'읽은 줄: '+cnt(Object.fromEntries(KS.map(k=>[k,s.rows[k].length])),1)+'</p>'+
 (KS.some(k=>s.rows[k].length)?'':'<p class="sm miss">세 시트에 적은 줄이 없습니다. 3번째 줄부터 적은 양식인지 확인해 주세요.</p>')+
 (s.lack.length?'<p class="sm miss">양식에 없는 칸이 있습니다: '+esc(s.lack.join(' / '))+'. 예전 양식이면 그 칸은 비운 채로 올라갑니다.</p>':'<p class="sm dim">칸 이름이 지금 양식과 모두 같습니다.</p>')+
 (s.more.length?'<p class="sm miss">읽지 않은 칸: '+esc(s.more.join(' / '))+'</p>':'')+
 (s.other.length?'<p class="sm dim">'+s.other.map(x=>x[0]+' '+x[1]+'줄').join(', ')+'은 이 화면에서 넣지 않습니다. 각 화면에서 직접 넣습니다.</p>':''))}
function ph(fs){if(!fs.length)return;
 const l=[...fs].filter(f=>!f.name.startsWith('.')),p=l.filter(f=>/\.(jpe?g|png|tiff?|webp|pdf)$/i.test(f.name)),bad=p.filter(f=>!/^\d{4}_[a-z0-9_]+_\d{2,}\.[a-z]+$/.test(f.name)),x=l.length-p.length;
 if(can()){Object.values(URLS).forEach(URL.revokeObjectURL);Object.keys(URLS).forEach(k=>delete URLS[k]);p.forEach(f=>{if(/^image\/(jpeg|png|webp)$/.test(f.type))URLS[f.name]=URL.createObjectURL(f)});W.pics=[...new Set(p.map(f=>f.name))];A.save();run();draw()}
 $('#gp').innerHTML=p.length?'<b>파일 '+p.length+'장</b><span class="dim">'+size(p.reduce((a,f)=>a+f.size,0))+'</span><p class="sm">'+(bad.length?'<span class="miss">이름 규칙과 다른 파일 '+bad.length+'장</span> '+bad.slice(0,3).map(f=>esc(f.name)).join(', ')+(bad.length>3?' 외 '+(bad.length-3)+'장':'')+'<br><span class="dim">연도_내용_순번 꼴로, 영문 소문자와 숫자와 밑줄만 씁니다. 예: 1978_ceremony_01.jpg</span>':'이름이 모두 규칙에 맞습니다.')+(x?'<br><span class="dim">사진이나 PDF가 아닌 파일 '+x+'개는 뺐습니다.</span>':'')+'</p>':'<p class="miss">사진이나 PDF가 없습니다. 다른 폴더를 골라 주세요.</p>'}
$('main').addEventListener('click',e=>{const u=e.target.dataset.undoall;if(u)undoAll(+u)});
$('#s2').addEventListener('click',e=>{const f=e.target.dataset.f;if(f)$('#'+f).click()});
$('#fx').onchange=e=>{xl(e.target.files);e.target.value=''};$('#fd').onchange=$('#fp').onchange=e=>{ph(e.target.files);e.target.value=''};
/* 끌어다 놓기. 폴더째 놓으면 안쪽 파일까지 모은다 */
const walk=async t=>{if(t.isFile)return [await new Promise((a,b)=>t.file(a,b))];const d=t.createReader(),o=[];for(;;){const l=await new Promise((a,b)=>d.readEntries(a,b));if(!l.length)return (await Promise.all(o.map(walk))).flat();o.push(...l)}};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>e.preventDefault());
[['#dx',xl],['#dp',ph]].forEach(([s,fn])=>{const z=$(s);
 z.addEventListener('dragover',()=>can()&&z.classList.add('ov'));['dragleave','drop'].forEach(v=>z.addEventListener(v,()=>z.classList.remove('ov')));
 z.addEventListener('drop',async e=>{if(!can())return;const t=e.dataTransfer,en=[...t.items||[]].map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()).filter(Boolean),fs=[...t.files];
  try{fn(en.some(x=>x.isDirectory)?(await Promise.all(en.map(walk))).flat():fs)}catch(x){fn(fs)}})});

$('#sheets').innerHTML=SHEETS.map(x=>'<tr><td><b>'+x[0]+'</b></td><td>'+x[1]+'</td><td>'+x[2].join(', ')+'</td><td class="nu">'+x[2].length+'</td><td>'+(x[3]?'<b class="y">'+IC.ok+'이 화면에서 일괄 등록</b>':x[4]?'<a href="'+x[4]+'">'+x[5]+'</a>에서 직접 입력':'<span class="dim">본 사업에서 등록</span>')+'</td></tr>').join('');
/* 휴대폰 폭에서 메뉴를 접는다 */
$('.brand').insertAdjacentHTML('afterend','<button type="button" class="mn" aria-expanded="false">메뉴</button>');
$('.mn').onclick=e=>{const o=document.body.classList.toggle('mo');e.target.setAttribute('aria-expanded',o)};

/* ---- 내보내기: 지금 관리 화면의 값을 그대로 담는다. 시연용 예시가 아니라 실제로 내려받아진다 ---- */
const O={what:A.q.get('out')==='ev'?'ev':'rec',st:'',vs:'',a:'',b:''},yr=o=>+(O.what==='rec'?o.dt:o.d||'').slice(0,4)||0,YR=/^(19|20)\d\d$/;
const COL={rec:[['자료번호',r=>r.no],['자료명',r=>r.t],['유형',r=>r.ty],['세부 유형',r=>r.kd],['시기',r=>r.dt],['시기 추정',r=>r.es?'예':'아니오'],['시대',r=>(A.ERA[A.eraOf(yr(r))]||[''])[0]],['만든 사람',r=>r.cr],['소장처',r=>r.ho],['출처',r=>r.so],['원래 파일 이름',r=>r.fn||r.fw],['수집 경위',r=>r.aq],['소속 시리즈',r=>r.sr],['주제어',r=>r.kw.join(', ')],['성과',r=>r.pf.join(', ')],['관련 인물',r=>r.pe.join(', ')],['관련 조직',r=>r.og.join(', ')],['관련 공간',r=>r.sp.join(', ')],['자료 설명',r=>r.de],['권리 상태',r=>r.rs],['권리자',r=>r.rh],['이용 조건',r=>r.ut],['공개 수준',r=>A.VS[r.vs]],['제한 사유',r=>r.vr],['내려받기 허락',r=>r.dl?'예':'아니오'],['상태',r=>A.ST[r.st]],['일괄 등록 번호',r=>r.imp||'']],
 ev:[['연표번호',e=>e.no],['날짜',e=>e.d.replace(/\./g,'-')],['추정 범위',e=>e.dn],['사건',e=>e.t],['짧은 제목',e=>e.ti],['분류',e=>e.c],['시대',e=>(A.ERA[A.eraOf(yr(e))]||[''])[0]],['주요 사건',e=>e.mj?'예':'아니오'],['해설',e=>e.bd],['근거 자료',e=>e.sr.map(i=>rec(i).no).join(', ')],['관련 인물',e=>e.pp.join(', ')],['관련 조직',e=>e.og.join(', ')],['관련 장소',e=>e.sp.join(', ')],['관련 이야기 번호',e=>e.sty.join(', ')],['상태',e=>A.ST[e.st]],['일괄 등록 번호',e=>e.imp||'']]};
const SEE={rec:['자료번호','자료명','유형','시기','소장처','공개 수준','상태'],ev:['연표번호','날짜','사건','분류','주요 사건','상태']};
const NAME={rec:'자료목록',ev:'연표목록'};
const base=()=>(O.what==='rec'?D.recs:A.E.filter(e=>e.t)).filter(o=>(!O.st||o.st===O.st)&&(O.what!=='rec'||!O.vs||o.vs===O.vs));
const out=()=>{const l=base();if(!O.a&&!O.b)return l;return l.filter(o=>{const y=yr(o);return y&&(!O.a||y>=+O.a)&&(!O.b||y<=+O.b)})};
const stamp=()=>A.nowT().slice(0,10).replace(/\./g,''),fname=()=>'순천향역사관_'+NAME[O.what]+'_'+stamp()+'.csv';
function eout(){
 const bad=['a','b'].filter(k=>O[k]&&!YR.test(O[k])),turn=!bad.length&&O.a&&O.b&&+O.a>+O.b,err=bad.length||turn,l=err?[]:out(),no=O.a||O.b?base().filter(o=>!yr(o)).length:0,c=COL[O.what].filter(x=>SEE[O.what].includes(x[0])),nmz=O.what==='rec'?'자료':'연혁';
 ['a','b'].forEach(k=>$('#o-'+k).classList.toggle('bad',bad.includes(k)||!!turn));
 $('#o-vs-f').hidden=O.what!=='rec';
 $('#o-e').innerHTML=err?'<span class="miss">'+(turn?'끝 연도가 시작 연도보다 앞섭니다.':'연도를 1978처럼 네 자리로 적어 주세요.')+'</span>':no?'시기를 모르는 '+nmz+' '+no+'건은 기간을 정하면 빠집니다.':'비워 두면 모든 기간을 담습니다.';
 $('#o-n').textContent=nmz+' '+l.length+'건, 칸 '+COL[O.what].length+'개';
 $('#o-h').innerHTML='<tr>'+c.map(x=>'<th>'+x[0]+'</th>').join('')+'</tr>';
 $('#o-t').innerHTML=l.slice(0,8).map(o=>'<tr>'+c.map(x=>'<td>'+(esc(x[1](o))||'<span class="dim">비어 있음</span>')+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="'+c.length+'" class="empty">'+(err?'기간을 고치면 미리보기가 나옵니다.':'조건에 맞는 '+nmz+'이 없습니다.'.replace('자료이','자료가'))+'</td></tr>';
 $('#o-m').textContent=l.length>8?'처음 8건만 보입니다. 파일에는 '+l.length+'건이 모두 들어갑니다.':'';
 $('#o-c').textContent=COL[O.what].map(x=>x[0]).join(', ');
 $('#now').innerHTML='무엇을 내려받을지 골라 주세요.<small>엑셀에서 여는 CSV 파일로 내려받습니다. 지금 관리 화면에 저장된 값이 들어갑니다.</small>';
 $('#dk').innerHTML='<strong>'+nmz+' '+l.length+'건을 내려받습니다</strong><span class="dim sm">'+fname()+'</span>';
 $('#dkb').innerHTML='<button type="button" class="b p" data-g="out"'+(l.length?'':' disabled')+'>CSV 내려받기</button>';label();
}
$('#o-w').onchange=e=>{O.what=e.target.value;eout()};$('#o-st').onchange=e=>{O.st=e.target.value;eout()};$('#o-vs').onchange=e=>{O.vs=e.target.value;eout()};
['a','b'].forEach(k=>$('#o-'+k).oninput=e=>{O[k]=e.target.value.trim();eout()});
/* 위쪽 전환 */
let mode='in';
const show=()=>{const o=mode==='out';$('#step').hidden=o;$('#s-out').hidden=!o;if(o){run();[1,2,3,4].forEach(k=>$('#s'+k).hidden=true);$('#o-w input[value='+O.what+']').checked=true;eout()}else draw()};
const goM=A.tabs($('#mode'),t=>{mode=t;show()});
const save=()=>{const l=out();A.csv(fname(),[COL[O.what].map(x=>x[0])].concat(l.map(o=>COL[O.what].map(x=>x[1](o)))));
 A.addLog('내보내기',(O.what==='rec'?'자료 목록 ':'연표 목록 ')+l.length+'건','','',[O.st&&'상태 '+A.ST[O.st],O.what==='rec'&&O.vs&&'공개 수준 '+A.VS[O.vs],(O.a||O.b)&&'기간 '+(O.a||'처음')+'~'+(O.b||'끝')].filter(Boolean).join(', ')||'조건 없이 모두','','내려받음');A.toast(l.length+'건을 내려받았습니다.')};
goM(A.q.has('out')?'out':'in');document.addEventListener('role',show);
})();
