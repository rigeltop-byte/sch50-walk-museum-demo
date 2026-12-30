/* ③ 자료 등록·수정 */
(function(){
const {$,$$,esc,S,mark,vmark,IC,ERA,eraOf,rec,LIST,VS,day,check}=A;
const isNew=A.q.has('new')||A.q.get('id')==='new';
const BLANK={id:'',no:'',t:'',d:'',dt:'',es:0,ty:'',kd:'',ex:'',du:'',bk:0,pl:'',cr:'',ho:'',so:'',fn:'',fw:'',aq:'확인 중',of:'',de:'',al:'',rs:'확인 중',rh:'',ut:'이용하려면 출처를 함께 적어 주세요.',fc:0,pv:0,cs:[],vs:'closed',vr:'',dl:0,kw:[],pf:[],pe:[],og:[],sp:[],sr:'',ro:{},st:'draft',im:0,sc:0,sz:'',df:0};
let r=isNew?Object.assign(JSON.parse(JSON.stringify(BLANK)),{_b:JSON.parse(JSON.stringify(BLANK)),_new:1}):rec(A.q.get('id'))||rec('cornell_1954');
let hasImg=!!r.im,changed=false;
if(!r.cs)r.cs=[];

/* ---- 채우기 ---- */
const TXT=['t','kd','ex','du','cr','ho','so','de','al','rh','ut','vr','dt'],SEL=['ty','aq','of','rs'];
const opts=(l,v,z)=>'<option value="">'+(z||'고르기')+'</option>'+l.map(x=>'<option'+(x===v?' selected':'')+'>'+x+'</option>').join('');
SEL.forEach(k=>$('#'+k).innerHTML=opts(LIST[k],r[k]));
$('#sr').innerHTML=opts(D.auth.sr,r.sr,'속한 시리즈 없음');
TXT.forEach(k=>$('#'+k).value=r[k]||'');
$('#es').checked=!!r.es;$('#df').checked=!!r.df;
const radio=(n,x)=>$$('[name='+n+']').forEach(e=>e.checked=e.value===String(x));
radio('fc',r.fc);radio('pv',r.pv);radio('vs',r.vs);
$('#dl').setAttribute('aria-checked',!!r.dl);
(r.bk||[]).forEach((x,i)=>$('#bk'+i).value=x);
if(hasImg){$('#im').src='img/'+r.id+'.webp';$('#im').alt=r.t}
else{$('#view').innerHTML=isNew?'<div class="pickin"><b>사진이나 문서 파일을 고르세요</b><span class="dim sm">아래 4번 「파일」에서도 고를 수 있습니다.</span><button type="button" class="b" data-pick="file">파일 고르기</button></div>':'<p style="padding:30px;text-align:center"><b style="font-size:20px">'+esc(r.t)+'</b><br><span class="dim">그림 파일이 없습니다. 유형: '+r.ty+'</span></p>';$('#vt').hidden=true;$('#view').style.marginBottom='22px'}

/* ---- 연결 ---- */
const tick=(id,l,max)=>{$('#'+id).innerHTML=l.map(x=>'<button type="button" data-v="'+x+'" aria-pressed="'+r[id].includes(x)+'">'+(r[id].includes(x)?IC.ok:'')+x+'</button>').join('')};
const KN=()=>{$('#kw-n').textContent=' '+r.kw.length+'개 고름. 1~5개까지 고릅니다';$('#pf-n').textContent=r.pf.length?' '+r.pf.length+'개 고름':' 고르지 않음'};
tick('kw',LIST.kw);tick('pf',LIST.pf);KN();
[['kw',5],['pf',4]].forEach(([id,max])=>$('#'+id).onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;
 if(r[id].includes(v))r[id]=r[id].filter(x=>x!==v);else if(r[id].length>=max){A.toast('주제어는 다섯 개까지 고릅니다. 하나를 빼고 골라 주세요.');return}else r[id]=LIST[id].filter(x=>x===v||r[id].includes(x));
 tick(id,LIST[id]);KN();$('#'+id+' [data-v="'+v+'"]').focus();changed=true;draw()});
['pe','og','sp'].forEach(k=>A.links($('#l-'+k),k,r,1));
$('#form').addEventListener('linked',()=>{changed=true;draw()});
const use=[];if(!isNew){D.stories.forEach(s=>{if(s[5]===r.id||(s[0]===5&&JSON.stringify(D.body).includes('"'+r.id+'"')))use.push('<a href="story.html?no='+s[0]+'">이야기 「'+esc(s[1])+'」</a>')});
 const ue=A.E.filter(e=>e.im===r.id||e.sr.includes(r.id));ue.slice(0,ue.length>8?5:8).forEach(e=>use.push('<a href="timeline.html?k='+e.k+'">연혁 '+e.d+'</a>'));if(ue.length>8)use.push('그 밖의 연혁 '+(ue.length-5)+'건');A.P.forEach(p=>{if(p.rc.includes(r.id)||p.sr.includes(r.id))use.push('<a href="people.html?p='+p.n+'">'+p.n+'</a>')})}
$('#used').innerHTML=use.length?use.join(', '):'아직 이 자료를 쓰는 이야기, 연혁, 인물이 없습니다.';

/* ---- 동의서: [종류, 동의 범위, 동의일, 파일, 중지 요청일] ---- */
function drawCs(){
 $('#cs').innerHTML=r.cs.map((c,i)=>'<div class="csr'+(c[4]?' off':'')+'"><div class="f"><label for="ck'+i+'">종류</label><select id="ck'+i+'" data-c="'+i+',0">'+opts(LIST.ck,c[0])+'</select></div><div class="f"><label for="cs'+i+'">동의 범위</label><select id="cs'+i+'" data-c="'+i+',1">'+opts(LIST.cs,c[1])+'</select></div><div class="f"><label for="cd'+i+'">동의일</label><input type="text" id="cd'+i+'" data-c="'+i+',2" value="'+esc(c[2])+'" placeholder="2026-12-22"></div><div class="f"><span class="l">파일</span>'+(c[3]?'<button type="button" class="b" data-consent="'+esc(c[3])+'">동의서 열기</button>':'<button type="button" class="b" data-cf="'+i+'">파일 붙이기</button>')+'</div><div class="csx">'+(c[4]?'<span class="miss">중지 요청 '+c[4]+'</span>':!r.id?'':'<button type="button" class="t sm" data-cw="'+i+'">중지 요청 받음</button>')+'<button type="button" class="ic" data-cx="'+i+'" aria-label="'+(c[0]||'동의서')+' 줄 지우기">×</button></div></div>').join('')||'<p class="dim" id="cs-no"></p>';
}
$('#cs').addEventListener('click',e=>{const d=e.target.dataset;
 if(d.cx!==undefined){r.cs.splice(+d.cx,1);drawCs();changed=true;draw();$('#csa').focus()}
 if(d.cf!==undefined){r.cs[+d.cf][3]='consent_form_sample.html';drawCs();changed=true;draw();$('#cs [data-consent]').focus();A.toast('보기 양식을 붙였습니다. 운영할 때는 받은 동의서 파일을 고릅니다.')}
 if(d.cw!==undefined)A.askWhy({title:'동의 중지 요청',text:'동의한 분이 중지를 요청하면 이 자료는 바로 비공개로 바뀌고 방문자 화면에서 빠집니다.',label:'요청받은 내용',go:'비공개로 바꾸기'},w=>{r.cs[+d.cw][4]=A.nowT().slice(0,10).replace(/\./g,'-');A.keep(r,r.id);A.stop(r.id,'동의 중지 요청. '+w);radio('vs','closed');drawCs();hist();draw();A.toast('비공개로 바꾸었습니다. 방문자 화면에서 바로 빠집니다.')})});
$('#csa').onclick=()=>{r.cs.push(['','','','','']);drawCs();changed=true;draw();$('#ck'+(r.cs.length-1)).focus()};

/* ---- 파일 ---- */
function files(){
 const n=r.no||(r.ty?A.nextNo(r.ty):'자료번호');
 $('#fl').innerHTML='<tr><td><b>보존용</b></td><td>'+(r.fn?esc(n)+'_m<br><span class="dim sm">원래 이름 '+esc(r.fn)+'</span>':'<span class="dim">아직 올린 원본이 없습니다</span>')+'</td><td class="dim">원본 그대로</td><td style="text-align:right"><button type="button" class="b s" data-pick="file-m">'+(r.fn?'파일 바꾸기':'파일 고르기')+'</button></td></tr><tr><td><b>서비스용</b></td><td>'+(hasImg?esc(n)+'_w<br><span class="dim sm">'+(r.fw?'원래 이름 '+esc(r.fw):'원래 이름이 아직 없습니다')+'</span>':'<span class="dim">아직 올린 파일이 없습니다</span>')+'</td><td>'+(hasImg&&r.sz?r.sz:'<span class="dim">없음</span>')+'</td><td style="text-align:right"><button type="button" class="b s" data-pick="file">'+(hasImg?'파일 바꾸기':'파일 고르기')+'</button></td></tr>';
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(b)$('#'+b.dataset.pick).click()});
$('#file-m').onchange=e=>{const f=e.target.files[0];if(f){r.fn=f.name;changed=true;files();draw();A.toast('보존용 원본을 골랐습니다. 원래 이름도 함께 남깁니다.')}};
$('#file').onchange=e=>{const f=e.target.files[0];if(!f)return;if(!$('#im'))$('#view').innerHTML='<img id="im" alt="">';const i=$('#im');i.onload=()=>{r.sz=i.naturalWidth+' × '+i.naturalHeight;files();$('#sz').textContent='원본 '+r.sz};i.src=URL.createObjectURL(f);$('#vt').hidden=false;hasImg=true;r.fw=f.name;changed=true;draw();files();A.toast('파일을 골랐습니다. 원래 이름도 함께 남깁니다.')};

/* ---- 칸에서 읽기 ---- */
const val=i=>$('#'+i).value.trim(),rad=n=>($('[name='+n+']:checked')||{}).value||'';
function read(){
 TXT.concat(SEL).forEach(k=>r[k]=val(k));r.sr=val('sr');r.es=$('#es').checked?1:0;r.df=$('#df').checked?1:0;
 r.fc=+rad('fc');r.pv=+rad('pv');r.vs=rad('vs')||'closed';r.dl=$('#dl').getAttribute('aria-checked')==='true'?1:0;
 r.bk=['문서','간행물'].includes(r.ty)&&[0,1,2,3].some(i=>val('bk'+i))?[0,1,2,3].map(i=>val('bk'+i)):0;
}
const chk=()=>{const x=check(Object.assign({},r,{im:hasImg?1:0}));return {b:x.block.filter(i=>i.bad),all:x.block,w:x.warn}};
const SC={t:1,ty:1,kd:1,dt:1,ho:1,de:1,al:1,aq:1,du:1,rs:2,vr:2,pv:2,csa:2,kw:3,sr:3,'lk-pe':3};
function draw(){
 read();const x=chk(),y=+r.dt.slice(0,4),e=y>1900?eraOf(y):-1,w=r.st==='wait',ed=S.role==='editor';
 $('#era').innerHTML=e<0?'<span class="dim">시기를 적으면 정해집니다</span>':'<b>'+ERA[e][0]+'</b><br><span class="dim sm">'+ERA[e][1]+'</span>';
 $('#du-f').hidden=!['영상·음성','구술'].includes(r.ty);$('#bk-f').hidden=!['문서','간행물'].includes(r.ty);$('#vr-f').hidden=r.vs!=='limit';
 const bd=r.dt&&!A.okWhen(r.dt,1);$('#dt').classList.toggle('bad',!!bd);
 $('#dt-h').innerHTML=bd?'<span class="miss">'+A.WHEN_H+'</span>':/-01-01$/.test(r.dt)?'<span class="miss">날짜를 모르면 1월 1일로 채우지 않고 연도만 적습니다.</span>':r.vs==='open'&&r.dt&&day(r)!==r.dt.replace(/-/g,'.')?'방문자 화면에는 「'+esc(day(r))+'」로 나옵니다.':'아는 만큼만 적습니다. 모르는 달과 날은 비워 둡니다. 여러 해에 걸치면 1978~1979처럼 적습니다.';
 ['t','ty'].forEach(i=>$('#'+i).classList.toggle('bad',!val(i)));
 $('#rs').classList.toggle('bad',x.b.some(i=>i.to==='rs'));$('#vr').classList.toggle('bad',r.vs==='limit'&&!r.vr);
 const c0=$('#cs-no');if(c0)c0.innerHTML=r.fc?(r.vs==='open'?'<span class="miss">얼굴이 보이는 자료입니다. 초상 동의서를 더해 주세요.</span>':'얼굴이 보이는 자료입니다. 공개하려면 초상 동의서를 받습니다.'):'붙인 동의서가 없습니다.';
 $('#vis').innerHTML=r.vs!=='open'?'<p style="margin:0">'+vmark(r.vs)+'</p><p style="margin:8px 0 0">'+(r.vs==='limit'?'제한 공개 자료는 누구나 보는 화면과 검색에 나오지 않습니다. 볼 수 있는 사람은 대학이 정합니다.':'비공개 자료는 방문자 화면과 검색에 나오지 않습니다.')+'</p>':
 '<h3>'+esc(r.t||'자료명')+'</h3>'+(r.de?'<p>'+esc(r.de)+'</p>':'')+'<dl class="kv">'+[['시기',r.dt?day(r):''],['유형',r.ty+(r.kd?'('+r.kd+')':'')],['장소',A.same(r.sp,r._b.sp)&&r.pl?r.pl:r.sp.join(', ')],['만든 사람',r.cr],['소장처',r.ho],['출처',r.so],['이용 조건',r.ut]].filter(v=>v[1]).map(v=>'<dt>'+v[0]+'</dt><dd>'+esc(v[1])+'</dd>').join('')+'</dl><div class="bt">'+(r.dl?'<span class="new">내려받기</span>':'')+'<span>출처 복사</span></div>';
 /* 승인 요청 전 확인표: 막는 것 셋은 늘 보이고, 알리는 것은 있는 것만 보인다 */
 $('#ck-b').innerHTML='<b>막는 것</b><ul class="chk">'+x.all.map(i=>'<li class="'+(i.bad?'stop':'')+'">'+(i.bad?IC.stop+'<button type="button" data-to="'+i.to+'">'+i.t+'</button>':IC.ok+i.ok)+'</li>').join('')+'</ul>';
 $('#ck-w').innerHTML='<b>알리는 것</b><ul class="chk">'+(x.w.map(i=>'<li class="x">'+IC.no+'<button type="button" data-to="'+i[2]+'">'+i[1]+'</button></li>').join('')||'<li>'+IC.ok+'없음</li>')+'</ul>';
 $('#ck-t').textContent=w?'승인 담당자가 검토하고 있습니다':(x.b.length?'승인 요청을 막는 곳이 '+x.b.length+'곳 있습니다':r.st==='open'&&!changed?'승인을 마친 자료입니다':'승인을 요청할 수 있습니다')+(x.w.length?', 보완하면 좋은 곳 '+x.w.length+'곳':'');
 $('#ap').hidden=ed||!w;$('#ap').href='approvals.html?r='+r.id;$('#rq').hidden=!ed&&w;$('#rq').disabled=!!x.b.length||w||(r.st==='open'&&!changed);$('#rq').textContent=w?'검토를 기다리고 있습니다':'승인 요청 보내기';
 $('#jump').innerHTML=['자료 정보','권리와 공개','연결','파일'].map((n,i)=>{const b=x.b.filter(v=>SC[v.to]===i+1).length,q=x.w.filter(v=>SC[v[2]]===i+1).length;return '<button type="button" data-j="'+(i+1)+'"><b>'+(i+1)+'</b> '+n+(b?'<span class="miss">'+IC.stop+'막힘 '+b+'</span>':q?'<span class="dim">알림 '+q+'</span>':'')+'</button>'}).join('');
 $('#h1').textContent=r._new&&!r.id?'새 자료 등록':'자료 등록·수정';$('#hst').innerHTML=mark(r.st);
 $('#no').textContent=r.no||(r.ty?A.nextNo(r.ty)+' (저장하면 정해집니다)':'자료번호는 유형을 고르면 정해집니다');
 $('#sz').textContent=hasImg&&r.sz?'원본 '+r.sz:'';
 const on=!r._new&&A.seen(r),mu=on&&changed?A.must(r):'',live=mu?'':on?' 그 전까지 방문자에게는 지난번에 승인한 내용이 보입니다.':'';
 $('#pbx').innerHTML=r.id?A.pubbox(r.id):'<div class="pubx"><span>'+IC.closed+'<span><b>아직 저장하지 않은 자료입니다</b></span></span></div>';
 $('#now').innerHTML=!ed&&w?'등록 담당자가 승인을 요청한 자료입니다.<small>내용을 고칠 수도 있고, 승인 화면에서 승인하거나 돌려보낼 수 있습니다.</small>'
 :w?'승인 담당자가 검토하고 있습니다.<small>고쳐서 저장하면 요청을 거두고 작성 중으로 돌아갑니다.</small>'
 :!r.id&&!hasImg&&!r.t?'파일을 고르고 1번부터 차례로 채워 주세요.<small>자료명과 유형만 적으면 저장해 두고 나중에 이어 쓸 수 있습니다.</small>'
 :mu?'저장하면 방문자 화면에서 바로 내려갑니다.<small>'+mu+'. 다시 승인할 때까지 보이지 않습니다.'+(x.b.length?' '+esc(x.b[0].why):'')+'</small>'
 :x.b.length?esc(x.b[0].why)+'<small>막는 곳을 고치면 승인을 요청할 수 있습니다.'+live+'</small>'
 :A.back(r.id)?'의견을 읽고 고친 뒤 다시 요청해 주세요.<small>'+(x.w.length?'보완하면 좋은 곳: '+x.w.map(i=>i[1]).join(', '):'보완할 곳은 없습니다.')+'</small>'
 :r.st==='open'?(changed?'고친 내용을 저장해 주세요.<small>저장하면 작성 중으로 돌아갑니다. 다시 승인받을 때까지 방문자에게는 지난번에 승인한 내용이 보입니다.</small>':(r.vs==='open'?'지금 방문자에게 공개된 자료입니다.':'승인을 마친 '+VS[r.vs]+' 자료입니다.')+'<small>고쳐서 저장하면 작성 중으로 돌아가 다시 승인받습니다.</small>')
 :'승인을 요청할 수 있습니다.<small>'+(x.w.length?'알리는 것은 비워 둔 채로도 요청할 수 있습니다.':'빈 곳 없이 모두 채웠습니다.')+live+'</small>';
}
function hist(){
 $('#opin').innerHTML=r.id?A.opin(r.id):'';
 const h=r.id?A.log().filter(l=>l[7]===r.id):[];
 $('#hist').innerHTML=h.length?h.map(l=>'<li><time>'+l[0]+' '+l[1]+'</time><b>'+l[8]+'</b>'+(l[9]?' <span class="dim">'+VS[l[9]]+'</span>':'')+(l[6]?'<br>'+esc(l[6]):'')+'</li>').join(''):'<li class="dim">승인을 요청하면 이곳에 기록이 쌓입니다.</li>';
}
/* ---- 움직임 ---- */
const touch=e=>{const c=e.target.dataset.c;if(c){const[a,b]=c.split(',');r.cs[a][b]=e.target.value}changed=true;draw();if(e.target.id==='ty')files()};
$('#form').addEventListener('input',touch);$('#form').addEventListener('change',touch);
const goto=t=>{const el=$('#'+t+' button')||$('#'+t)||$('[name='+t+']:checked');const f=/^(kw|pf)$/.test(t)?$('#'+t+' button'):$('#'+t)||$('[name='+t+']:checked')||$('[name='+t+']');(f||el).scrollIntoView({block:'center'});(f||el).focus({preventScroll:true})};
$('.cks').onclick=e=>{const t=e.target.dataset.to;if(t)goto(t)};
$('#jump').onclick=e=>{const b=e.target.closest('[data-j]');if(b){const h=$('#sc'+b.dataset.j+' h2');$('#sc'+b.dataset.j).scrollIntoView({block:'start'});h.focus({preventScroll:true})}};
$('#zoom').onclick=()=>A.box('bg',r.t||'사진 크게 보기','<img src="'+$('#im').src+'" alt="'+esc(r.al||r.t)+'" class="bgi">');
/* 저장: 자료명과 유형이 있어야 표에 한 줄이 생긴다 */
function store(){
 read();const m=!r.t?'t':!r.ty?'ty':'';
 if(m){$('#'+m).focus();A.toast((r.t?'자료 유형을 골라야':'자료명을 적어야')+' 저장할 수 있습니다.');return false}
 if(!r.id){r.id='new'+(++S.seq);r.no=A.nextNo(r.ty);const x=A.own(r);S.add.push(Object.assign(x,{_new:1,st:'draft',im:0}));D.recs.push(r);A.addLog('자료',r.t,'','draft','새 자료를 등록함',r.id);history.replaceState(null,'','item.html?id='+r.id)}
 A.keep(r,r.id);changed=false;return true;
}
$('#sv').onclick=()=>{
 const was=r.st,right=r.id&&changed&&A.diff(r,A.RF.filter(f=>A.RIGHT.includes(f[0]))).length,any=r.id&&changed&&A.diff(r,A.RF).length;
 if(!store())return;
 let m='저장했습니다.';
 if(was==='open'&&any){A.setSt(r.id,'draft');A.addLog('자료',r.t,'open','draft',right?'권리와 공개 정보를 고침':'공개한 자료를 고침',r.id);m=(right?'권리 정보를 고쳤습니다. ':'저장했습니다. ')+'작성 중으로 돌아가 다시 승인받습니다.'}
 if(was==='wait'&&any&&S.role==='editor'){A.decide(r.id,'요청 거둠','고치려고 요청을 거둠');m='저장했습니다. 요청을 거두고 작성 중으로 돌아갔습니다.'}
 const pl=any||r.st!=='open'?A.pull(r):'';if(pl)m='저장했습니다. 방문자 화면에서 바로 내렸습니다. '+pl+'.';
 A.draw();hist();files();draw();A.toast(m)};
$('#rq').onclick=()=>{if(chk().b.length||!store())return;A.pull(r);
 const ch=A.diff(r,A.RF),bk=A.back(r.id);
 A.send({id:r.id,kind:'자료',t:r.t,img:r.im?r.id:'',link:'item.html?id='+r.id,ch,note:bk?'의견대로 고쳐 다시 요청했습니다.':r._new?'새로 등록한 자료입니다.':'고친 내용을 확인해 주세요.',past:bk?'지난 요청은 '+bk[0].slice(0,10)+'에 돌려보냈습니다. '+bk[6]:''});
 hist();files();draw()};
drawCs();files();hist();draw();document.addEventListener('role',draw);document.addEventListener('down',()=>{radio('vs',r.vs);hist();draw()});
/* 왼쪽 칸은 스크롤을 따라와 고친 내용이 바로 보인다 */
const L=$('.item>div'),stick=()=>{L.style.top=Math.min(76,innerHeight-L.offsetHeight-150)+'px'};
new ResizeObserver(stick).observe(L);addEventListener('resize',stick);
})();
