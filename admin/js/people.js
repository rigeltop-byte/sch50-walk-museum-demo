/* ⑥ 이끈 사람들 관리. 인물, 재임, 약력은 자료 파일의 값 */
(function(){
const {$,$$,esc,S,mark,P,rec}=A;
const IM={서석조:'seoseokjo',홍종관:'hongjonggwan',오선환:'ohseonhwan',허금:'heogeum',서석균:'seoseokgyun',조태호:'jotaeho',이천수:'leecheonsu',서교일:'seogyoil',손풍삼:'sonpungsam',김승우:'kimseungwoo',송병국:'songbyeongguk',김부성:'kimbuseong',김성구:'kimseonggu'};
/* 직함, 이름, 대수, 시작, 끝 */
let T;const terms=()=>{T=P.flatMap(p=>p.tm.map((t,i)=>[t[0],p.n,t[1].replace(/^제/,''),t[2],t[3],i])).sort((a,b)=>a[3]<b[3]?-1:1)};terms();
const F=[['ti','직함'],['tm','재임 기간',x=>x.map(t=>[t[0],t[1],(t[2]||'모름')+'~'+(t[3]||'모름')].join(' ')).join(' / ')],['li','한 줄 소개'],['bio','약력',x=>x.map(b=>b[0]+' '+b[1]).join(' / ')],['sr','근거 자료',x=>x.map(i=>rec(i).t).join(', ')],['pub','공개 여부',x=>x?'공개':'비공개']];
let tab='학장',p=P.find(x=>x.n===A.q.get('p'))||P[0];
const n=s=>{const[y,m]=s.split('.').map(Number);return y+(m-1)/12},end=2027,W=end-1978,now_='현재',span=t=>(t[3]||'모름')+'~'+(t[4]||'모름');
const f=T.find(t=>t[1]===p.n);if(f)tab=f[0];
$$('#tabs [role=tab]').forEach(b=>b.querySelector('span').textContent=T.filter(t=>t[0]===b.dataset.t).length);
const face=w=>IM[w]?'<img src="img/p_'+IM[w]+'.webp" alt="">':'<span class="nof"></span>';
const pub=v=>A.tagm(v?'v-open':'v-closed',v?'eye':'closed',v?'공개':'비공개');
const lanes=()=>$('#lanes').innerHTML=['학장','총장','이사장'].map(k=>'<div class="lane"><b>'+k+'</b><div>'+T.filter(t=>t[0]===k).map(t=>{if(!t[3])return '';const a=n(t[3]),b=t[4]===now_?end:t[4]?n(t[4])+1/12:Math.min(end,a+.5);return '<button type="button" data-p="'+t[1]+'" data-k="'+k+'" aria-pressed="'+(t[1]===p.n)+'" title="'+t[1]+' '+t[2]+' '+span(t)+'" aria-label="'+t[1]+' '+t[2]+' '+k+' '+span(t)+'" style="left:'+(a-1978)/W*100+'%;width:calc('+(b-a)/W*100+'% - 2px)">'+((b-a)>=3.4?t[1]:'')+'</button>'}).join('')+'</div></div>').join('');
$('#axis').innerHTML=[1978,1988,1998,2008,2018].map(y=>'<span style="left:'+(y-1978)/W*100+'%">'+y+'</span>').join('')+'<span style="right:0">2026</span>';
const list=()=>$('#li').innerHTML=T.filter(t=>t[0]===tab).map(t=>{const x=P.find(v=>v.n===t[1]);return '<button type="button" class="pick pp" data-p="'+t[1]+'" aria-current="'+(t[1]===p.n)+'">'+face(t[1])+'<span><b style="font-weight:600">'+t[1]+'</b> <span class="dim">'+t[2]+'</span><br><span class="sm dim">'+span(t)+'</span></span><span class="ppr">'+pub(x.pub)+(x.st!=='open'?mark(x.st):!IM[t[1]]?'<span class="tag w">사진 없음</span>':'')+'</span></button>'}).join('');
const srcb=(b,i)=>'<button type="button" class="b s bs" data-bs="'+i+'"'+(b[2]&&rec(b[2])?' title="'+esc(rec(b[2]).t)+'" aria-label="근거 자료 '+esc(rec(b[2]).t)+', 바꾸기"><span>'+esc(rec(b[2]).t)+'</span>':' aria-label="'+esc(b[1]||'이 줄')+'의 근거 고르기">근거 고르기')+'</button>';
function det(){
 const w=p.n,ts=T.filter(t=>t[1]===w),st=p.st;
 const auto=A.E.filter(e=>e.mj&&ts.some(t=>t[3]&&n(e.d.length>4?e.d:e.d+'.01')>=n(t[3])-.01&&(t[4]===now_||t[4]&&n(e.d.length>4?e.d:e.d+'.01')<=n(t[4])+.09)));
 $('#det').innerHTML='<div class="ptop"><div>'+(p.n==='서석조'?'<img src="img/portrait_seo.webp" alt="서석조 초상">':face(w))+'<p style="margin-top:8px"><button type="button" class="t sm" id="ph">'+(IM[w]?'사진 바꾸기':'사진 고르기')+'</button></p></div><div>'+
 '<div style="display:flex;gap:16px;align-items:baseline;margin-bottom:12px"><h2>'+w+'</h2><span class="dim">'+(p.lf||'')+'</span><span style="margin-left:auto">'+mark(st)+'</span></div>'+A.pubbox(p.k)+
 '<div class="f"><label for="p1">직함</label><input type="text" id="p1" value="'+esc(p.ti)+'"></div><div class="f"><label for="p2">한 줄 소개</label><input type="text" id="p2" value="'+esc(p.li)+'" placeholder="비워 두면 방문자 화면에 나오지 않습니다"></div></div></div>'+A.opin(p.k)+
 '<div class="sw" style="margin-top:0"><span id="pb-l"><b>방문자 화면에 공개</b><br><span class="dim sm">끄면 이끈 사람들 목록, 인물 화면, 통합검색에서 이 인물이 빠집니다. 승인된 뒤에 바뀝니다.</span></span><span style="margin-left:auto" id="pb-s">'+pub(p.pub)+'</span><button type="button" class="tg" style="margin-left:0" role="switch" aria-checked="'+!!p.pub+'" aria-labelledby="pb-l" id="pb"></button></div>'+
 (!IM[w]?'<div class="warn" style="margin-bottom:18px"><b>사진이 없습니다.</b> 방문자 화면에는 같은 크기의 빈 액자로 나옵니다. 사진을 찾으면 올려 주세요.</div>':'')+
 '<h3 class="side-h">재임 기간</h3><table style="margin-bottom:26px"><thead><tr><th>직함</th><th>대수</th><th>시작</th><th>끝</th></tr></thead><tbody>'+ts.map(t=>'<tr><td><b>'+t[0]+'</b></td><td>'+t[2]+'</td><td><input type="text" value="'+esc(t[3])+'" aria-label="'+t[0]+' '+t[2]+' 시작" data-t="'+t[5]+',2" placeholder="예: 1980.08"></td><td><input type="text" value="'+esc(t[4])+'" aria-label="'+t[0]+' '+t[2]+' 끝" data-t="'+t[5]+',3" placeholder="모르면 비움"></td></tr>').join('')+'</tbody></table><p class="dim sm" style="margin:-16px 0 26px">지금도 맡고 있으면 끝에 「현재」라고 적습니다. 빈칸은 끝난 때를 모른다는 뜻입니다.</p>'+
 '<h3 class="side-h">약력<span class="dim sm" style="font-weight:400;margin-left:10px">시기를 모르면 비워 둡니다. 나중에 대학에 확인해 채웁니다'+(p.bio.some(b=>b[1]&&!b[0])?'. 지금 비어 있는 시기 '+p.bio.filter(b=>b[1]&&!b[0]).length+'줄':'')+'</span></h3><ul class="lines src" id="bio">'+p.bio.map((b,i,a)=>'<li><input type="text" value="'+esc(b[0])+'" aria-label="시기" placeholder="모르면 비움" data-b="'+i+',0"><input type="text" value="'+esc(b[1])+'" aria-label="내용" data-b="'+i+',1">'+srcb(b,i)+'<button type="button" class="ic" data-m="'+i+',-1" aria-label="위로"'+(i?'':' disabled')+'>↑</button><button type="button" class="ic" data-m="'+i+',1" aria-label="아래로"'+(i<a.length-1?'':' disabled')+'>↓</button><button type="button" class="ic" data-x="'+i+'" aria-label="이 줄 지우기">×</button></li>').join('')+'</ul>'+(p.bio.length?'':'<p class="dim" style="margin-bottom:8px">아직 쓴 약력이 없습니다. 비어 있으면 방문자 화면에서 약력 자리가 빠집니다.</p>')+'<button type="button" class="t" id="addb">약력 한 줄 더하기</button>'+
 '<h3 class="side-h" style="margin-top:28px">근거 자료<span class="dim sm" style="font-weight:400;margin-left:10px">이름, 직함, 재임 기간을 확인한 자료</span></h3>'+A.evid(p.sr,'이 인물 정보를 뒷받침하는 자료를 아직 잇지 않았습니다.')+'<button type="button" class="b" id="evp">기록관 자료에서 고르기</button>'+
 '<h3 class="side-h" style="margin-top:28px">재임 기간의 순천향</h3><p class="dim sm" style="margin-bottom:6px">재임 기간 안의 주요 사건이 연혁에서 저절로 들어옵니다. 빼고 싶은 것만 표시를 끕니다.</p><ul>'+(auto.map(e=>'<li style="border-bottom:1px solid var(--line);padding:8px 0"><label style="display:flex;gap:12px;align-items:center"><input type="checkbox" checked><span class="dim" style="width:64px">'+e.d.slice(0,7)+'</span>'+esc(e.t)+'</label></li>').join('')||'<li class="dim">재임 기간 안에 주요 사건으로 정한 연혁이 없습니다.</li>')+'</ul>'+
 (p.rc.length?'<h3 class="side-h" style="margin-top:28px">관련 기록</h3><div class="row wrap">'+p.rc.map(r=>'<a href="item.html?id='+r+'" class="rcd">'+(rec(r).im?'<img src="img/'+r+'.webp" alt="">':'')+'<b style="font-weight:600">'+esc(rec(r).t)+'</b><br><span class="dim sm">'+esc(A.day(rec(r)))+'</span></a>').join('')+'</div>':'')+
 '<p style="display:flex;gap:10px;margin-top:28px"><button type="button" class="b" id="psv">저장</button>'+(S.role==='editor'||st!=='wait'?'<button type="button" class="b p" id="rq"'+(st==='wait'?' disabled>검토를 기다리고 있습니다':'>승인 요청 보내기')+'</button>':'<a class="b p" href="approvals.html?r='+p.k+'">승인 화면 열기</a>')+'</p>';
}
const go=A.tabs($('#tabs'),t=>{tab=t;if(!T.some(x=>x[0]===t&&x[1]===p.n))p=P.find(v=>v.n===T.find(x=>x[0]===t)[1]);all()});
function now(){const c=P.filter(A.pubP).length,b=P.filter(x=>!x.bio.length).length;$('#cnt').textContent='학장, 총장, 이사장으로 일한 '+P.length+'명, 방문자에게 공개 '+c+'명';
 $('#now').innerHTML='김정옥 이사장의 사진을 찾아 주세요.<small>공식 약력을 찾지 못한 인물이 '+b+'명 있습니다. 확인한 약력만 근거 자료와 함께 적습니다.</small>'}
function all(){lanes();list();det();now();$('#det').scrollTop=0}
const re=()=>{const s=$('#det').scrollTop;list();det();$('#det').scrollTop=s};
$('#lanes').onclick=e=>{const b=e.target.closest('[data-p]');if(b){p=P.find(v=>v.n===b.dataset.p);go(b.dataset.k)}};
$('#li').onclick=e=>{const b=e.target.closest('[data-p]');if(b){p=P.find(v=>v.n===b.dataset.p);all();$('#li [aria-current=true]').focus()}};
$('#now-r').innerHTML='<button type="button" class="b" id="kj">김정옥 열기</button>';$('#kj').onclick=()=>{p=P.find(v=>v.n==='김정옥');go('이사장')};
const okT=x=>!x||A.okWhen(x.replace(/\./g,'-'));
$('#det').addEventListener('input',e=>{const b=e.target.dataset.b;const t=e.target.dataset.t;if(t){const[i,j]=t.split(','),v=e.target.value.trim().replace(/-/g,'.');p.tm[i][j]=v;const g=okT(v)||j==='3'&&v===now_;e.target.classList.toggle('bad',!g);if(g){terms();lanes();list()}}if(b){const[i,j]=b.split(',');p.bio[i][j]=e.target.value}if(e.target.id==='p1')p.ti=e.target.value;if(e.target.id==='p2')p.li=e.target.value});
$('#det').addEventListener('change',e=>{if(e.target.id==='pb'){p.pub=e.target.getAttribute('aria-checked')==='true'?1:0;re();$('#pb').focus();A.toast((p.pub?'공개로':'비공개로')+' 골랐습니다. 승인된 뒤에 방문자 화면에 반영됩니다.')}});
$('#det').addEventListener('click',e=>{const d=e.target.dataset,b=p.bio,i=e.target.id,bs=e.target.closest('[data-bs]');
 if(i==='addb'){b.push(['','','']);re();$('#bio li:last-child input').focus()}
 if(i==='ph')A.pickRec({title:p.n+' 사진 고르기',only:r=>r.im&&r.ty==='사진'&&r.pe.includes(p.n)},v=>A.toast('「'+rec(v).t+'」을 골랐습니다. 이 화면에서는 사진이 바뀌지 않습니다.'));
 if(bs){const k=+bs.dataset.bs;A.pickRec({title:'약력의 근거 자료 고르기'},v=>{b[k][2]=v;re();$('[data-bs="'+k+'"]').focus()})}
 if(i==='evp')A.pickRec({title:'근거 자료 고르기',multi:1,sel:p.sr},l=>{p.sr=l;re();$('#evp').focus()});
 if(d.evx){p.sr=p.sr.filter(v=>v!==d.evx);re();$('#evp').focus()}
 if(d.x){b.splice(+d.x,1);re();$('#addb').focus()}
 if(d.m&&e.target.closest('#bio')){const[i,k]=d.m.split(',').map(Number);const x=b.splice(i,1)[0];b.splice(i+k,0,x);re();const f=$('[data-m="'+(i+k)+','+k+'"]');if(f&&!f.disabled)f.focus()}
 if((i==='psv'||i==='rq')&&p.tm.some(t=>!okT(t[2])||!okT(t[3])&&t[3]!==now_)){A.toast('재임 기간을 1980, 1980.08처럼 적어 주세요. 지금도 맡고 있으면 현재라고 적습니다.');const x=$('#det .bad');x&&x.focus();return}
 if(i==='psv'){const was=p.st,ch=A.diff(p,F).length;A.keep(p,p.k);let m='저장했습니다.';if(was==='open'&&ch){A.setSt(p.k,'draft');A.addLog('이끈 사람들',p.n,'open','draft','공개한 인물 정보를 고침',p.k);m='저장했습니다. 작성 중으로 돌아가 다시 승인받습니다.'}re();now();A.draw();A.toast(m)}
 if(i==='rq'){A.keep(p,p.k);const ch=A.diff(p,F),ns=b.filter(x=>x[1]&&!x[2]).length,bk=A.back(p.k);
  A.send({id:p.k,kind:'이끈 사람들',t:p.n,img:IM[p.n]?'p_'+IM[p.n]:'',link:'people.html?p='+p.n,ch,note:ch.length===1&&ch[0][0]==='공개 여부'?'공개 여부를 '+(p.pub?'공개로':'비공개로')+' 바꾸었습니다.':'인물 정보를 고쳤습니다.',past:bk?'지난 요청은 '+bk[0].slice(0,10)+'에 돌려보냈습니다. '+bk[6]:'',
   ok:[['직함과 재임 기간이 있습니다',1],[IM[p.n]?'사진이 있습니다':'사진이 없습니다',!!IM[p.n]],[p.sr.length?'근거 자료를 '+p.sr.length+'건 이었습니다':'근거 자료를 잇지 않았습니다',p.sr.length>0]].concat(ns?[['근거 자료를 잇지 않은 약력이 '+ns+'줄 있습니다',0]]:[])});list();det();now()}});
go(tab);document.addEventListener('role',det);document.addEventListener('down',()=>{re();now()});
})();
