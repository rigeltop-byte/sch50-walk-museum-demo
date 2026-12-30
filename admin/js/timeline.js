/* ⑤ 연혁 관리. 확정한 연표만 올린다 */
(function(){
const {$,$$,esc,S,mark,ERA,eraOf,LIST,rec,E}=A,CAT=LIST.cat;
const F=[['d','날짜'],['dn','추정 범위'],['t','사건'],['ti','짧은 제목'],['c','분류'],['mj','주요 사건',x=>x?'예':'아니오'],['bd','해설'],['im','대표 사진',x=>x&&x.length?rec(x).t:''],['sr','근거 자료',x=>x.map(i=>rec(i).t).join(', ')],['sty','관련 이야기',x=>x.map(n=>(D.stories[n-1]||[])[1]).join(', ')],['pp','관련 인물'],['og','관련 조직'],['sp','관련 장소'],['dept','학과 변천 보기',x=>x?'넣기':'넣지 않음']];
let cat='',qk='',sel=E.find(e=>e.d==='1978.03.01');
const dq=A.q.get('d'),kq=A.q.get('k');if(dq)sel=E.find(e=>e.d===dq)||sel;if(kq)sel=E.find(e=>e.k===kq)||sel;if(['maj','noe','nob'].includes(A.q.get('f')))qk=A.q.get('f');
function ruler(){
 const cnt={};E.forEach(e=>{if(e.y)cnt[e.y]=(cnt[e.y]||0)+1});const mx=Math.max(...Object.values(cnt));
 let R='';for(let y=1964;y<=2026;y++)R+='<button type="button" data-y="'+y+'"'+(cnt[y]?'':' disabled')+' aria-label="'+y+'년 연혁 '+(cnt[y]||0)+'건" title="'+y+'년 '+(cnt[y]||0)+'건"><i style="height:'+(cnt[y]?6+cnt[y]/mx*46:0)+'px"></i></button>';
 $('#ruler').innerHTML=R;
}
$('#eras').innerHTML=ERA.map(e=>'<span><b>'+e[0]+'</b>'+e[1]+'</span>').join('');
$('#cat').innerHTML=['모든 분류'].concat(CAT).map((c,i)=>'<option value="'+(i?c:'')+'">'+c+' '+(i?E.filter(e=>e.c===c).length:E.length)+'건</option>').join('');
const hit=e=>{const q=$('#q').value.trim();return (!cat||e.c===cat)&&(!qk||(qk==='maj'?e.mj:qk==='noe'?!e.sr.length:e.mj&&!e.bd))&&(!q||(e.t+(e.ti||'')+e.no).includes(q))};
function list(){
 const l=E.filter(hit).sort((a,b)=>(a.y||9999)-(b.y||9999));let y=0,h='';
 l.forEach(e=>{if(e.y!==y){y=e.y;h+='<p class="yr" id="y'+y+'">'+(y||'날짜 없음')+'<small>'+l.filter(x=>x.y===y).length+'건</small></p>'}
  h+='<button type="button" class="pick evr'+(e.mj?' maj':'')+'" data-i="'+E.indexOf(e)+'" aria-current="'+(e===sel)+'"><span class="dim">'+(e.d.slice(5)||'')+'</span><span class="tt">'+esc(e.t||'새 연혁')+'<span class="dim sm eno">'+e.no+'</span></span>'+(e.st!=='open'?mark(e.st):e.mj?'<span class="tag a">주요</span>':'')+'</button>'});
 $('#li').innerHTML=h||'<p class="empty">조건에 맞는 연혁이 없습니다.</p>';$('#res').textContent=l.length+'건';
 $('#cat').value=cat;$$('#qk button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.q===qk));
}
const heads=()=>{const m=E.filter(e=>e.mj),nb=m.filter(e=>!e.bd).length,ne=E.filter(e=>!e.sr.length).length,mn=m.filter(e=>!e.sr.length).length;$('#cnt').textContent='모두 '+E.length+'건, 주요 사건 '+m.length+'건';
 $('#now').innerHTML=(nb?'해설이 없는 주요 사건 '+nb+'건을 써 주세요.':mn?'주요 사건 '+mn+'건에 근거 자료를 이어 주세요.':'주요 사건의 해설과 근거를 모두 채웠습니다.')+'<small>역사관에는 확정한 연표만 올립니다. '+(ne?'근거 자료를 잇지 않은 연혁은 모두 '+ne+'건입니다.':'모든 연혁에 근거 자료를 이었습니다.')+'</small>'};
const cur=()=>$$('#ruler button').forEach(b=>b.setAttribute('aria-current',+b.dataset.y===sel.y));
const notes=e=>[[!e.sr.length,'근거 자료가 없음'],[e.mj&&!e.bd,'주요 사건인데 해설이 비어 있음'],[e.im&&!(A.seen(rec(e.im))&&rec(e.im).vs==='open'),'대표 사진이 공개 자료가 아니어서 방문자 화면에 나오지 않음']].filter(x=>x[0]).map(x=>x[1]);
function det(){
 const e=sel,er=ERA[eraOf(e.y)],opt=(a,v)=>a.map(x=>'<option'+(x===v?' selected':'')+'>'+x+'</option>').join('');
 $('#det').innerHTML='<div style="display:flex;gap:16px;align-items:baseline;margin-bottom:16px"><h2>'+(e.d||'새 연혁')+'</h2><span class="dim">'+(er?er[0]+' '+er[1]:'')+'</span><span class="num-id" style="margin-left:auto">'+e.no+'</span>'+mark(e.st)+'</div>'+A.opin(e.k)+(e.k&&(e.t||!e._new)?A.pubbox(e.k):'')+
 '<div class="row"><div class="f"><label for="ed">날짜<em>필수</em></label><input type="text" id="ed" value="'+esc(e.d)+'" placeholder="1978.03.01"><span class="h">아는 만큼만 적습니다. 예: 1978, 1978.03</span></div><div class="f"><label for="en">추정 범위</label><input type="text" id="en" value="'+esc(e.dn)+'" placeholder="예: 1978년 상반기"><span class="h">확정했지만 날짜를 정확히 알 수 없을 때만 적습니다.</span></div></div>'+
 '<div class="f"><label for="et">사건<em>필수</em></label><textarea id="et" rows="2">'+esc(e.t)+'</textarea></div>'+
 '<div class="f"><label for="ei">짧은 제목</label><input type="text" id="ei" maxlength="30" value="'+esc(e.ti||'')+'"><span class="h">방문자 화면에 크게 보일 제목입니다. 필요한 사건에만 적습니다. 비어 있으면 사건의 원문을 보여 줍니다.</span></div>'+
 '<div class="f"><label for="ec">분류<em>필수</em></label><div style="display:flex;gap:12px;align-items:center"><select id="ec" style="width:200px">'+opt(CAT,e.c)+'</select>'+(e.ok?'<span class="tag a">사람이 확인함</span>':'<span class="miss">자동으로 나눈 값</span><button type="button" class="b s" id="cok">분류가 맞습니다</button>')+'</div></div>'+
 '<h3 class="side-h" style="margin-top:22px">근거 자료</h3><div id="evi">'+A.evid(e.sr,'이 연혁을 뒷받침하는 자료를 아직 잇지 않았습니다.')+'</div><button type="button" class="b" id="evp">기록관 자료에서 고르기</button>'+
 '<div class="sw" style="margin-top:22px"><span id="mj-l"><b>주요 사건으로 크게 보이기</b><br><span class="dim sm">사진과 해설이 함께 나옵니다. 나머지는 날짜와 한 줄만 나옵니다.</span></span><button type="button" class="tg" role="switch" aria-checked="'+!!e.mj+'" aria-labelledby="mj-l" id="mj"></button></div>'+
 (e.mj?'<div class="f"><label for="eb">해설</label><textarea id="eb" rows="4" class="'+(e.bd?'':'bad')+'">'+esc(e.bd)+'</textarea><span class="h" id="el"></span></div>'+
 '<div class="f"><span class="l">대표 사진</span><div style="display:flex;gap:14px;align-items:center">'+(e.im?'<img src="img/'+e.im+'.webp" alt="" style="width:132px;height:88px;object-fit:cover"><span style="flex:1">'+esc(rec(e.im).t)+'<br><span class="dim sm">'+rec(e.im).no+'</span> '+A.vmark(rec(e.im).vs)+'</span>':'<span class="dim" style="flex:1">사진 없이 제목과 해설만 나옵니다.</span>')+'<span class="stk"><button type="button" class="b s" id="imp">'+(e.im?'사진 바꾸기':'사진 고르기')+'</button>'+(e.im?'<button type="button" class="t sm" id="imx">사진 빼기</button>':'')+'</span></div></div>':'')+
 '<div class="f"><label for="es">관련 이야기</label><select id="es"><option value="">연결하지 않음</option>'+D.stories.map(s=>'<option value="'+s[0]+'"'+(e.sty[0]===s[0]?' selected':'')+'>'+esc(s[1])+'</option>').join('')+'</select></div>'+
 '<div class="row"><div class="f" id="l-pe"></div><div class="f" id="l-og"></div></div><div class="f" id="l-sp"></div>'+
 '<div class="f"><label class="ckl"><input type="checkbox" id="edp"'+(e.dept?' checked':'')+'>학과와 조직 화면으로 가는 「학과 변천 보기」 넣기</label></div>'+
 '<div id="nt"></div><p style="display:flex;gap:10px;margin-top:18px"><button type="button" class="b" id="esv">저장</button>'+(S.role==='editor'||e.st!=='wait'?'<button type="button" class="b p" id="erq"'+(e.st==='wait'?' disabled>검토를 기다리고 있습니다':'>승인 요청 보내기')+'</button>':'<a class="b p" href="approvals.html?r='+e.k+'">승인 화면 열기</a>')+'</p>';
 A.links($('#l-pe'),'pe',e);A.links($('#l-og'),'og',e);A.links($('#l-sp'),'sp',e);len();
}
const len=()=>{const b=$('#eb'),n=notes(sel);if(b)$('#el').textContent=b.value.length?b.value.length+'자. 100자 안팎이 읽기 좋습니다.':'해설이 비어 있습니다. 비워 두면 제목만 굵게 나옵니다.';
 $('#nt').innerHTML=n.length?'<div class="warn"><b>보완하면 좋은 곳</b> '+n.join(', ')+'. 비워 둔 채로도 승인을 요청할 수 있습니다.</div>':''};
const go=y=>{const h=$('#y'+y);if(h)$('#li').scrollTop=h.offsetTop-$('#li').offsetTop};
const redo=()=>{const a=$('#li').scrollTop,b=$('#det').scrollTop;list();det();heads();$('#li').scrollTop=a;$('#det').scrollTop=b};
/* 저장. 공개한 연혁을 고치면 작성 중으로 돌아가 다시 승인받는다 */
function store(){
 if(!A.okWhen(sel.d.replace(/\./g,'-'))){$('#ed').classList.add('bad');$('#ed').focus();A.toast('날짜를 1978, 1978.03, 1978.03.01처럼 적어 주세요.');return false}
 if(!sel.t.trim()){$('#et').classList.add('bad');$('#et').focus();A.toast('사건을 적어야 저장할 수 있습니다.');return false}
 sel.y=+sel.d.slice(0,4);if(sel._new&&!S.addE.some(x=>x.k===sel.k))S.addE.push(A.own(sel));
 A.keep(sel,sel.k);return true;
}
$('#li').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;sel=E[b.dataset.i];$$('#li .pick').forEach(x=>x.setAttribute('aria-current',x===b));det();cur();$('#det').scrollTop=0});
$('#ruler').onclick=e=>{const b=e.target.closest('[data-y]');if(!b||b.disabled)return;cat=qk='';$('#q').value='';sel=E.find(x=>x.y==b.dataset.y);list();det();cur();go(sel.y)};
$('#cat').onchange=e=>{cat=e.target.value;list();$('#li').scrollTop=0};
$('#qk').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;qk=qk===b.dataset.q?'':b.dataset.q;list();$('#li').scrollTop=0;const f=E.find(hit);if(f&&qk){sel=f;list();det();cur()}};
$('#q').oninput=list;
const D_=$('#det');
D_.addEventListener('input',e=>{const i=e.target.id;if(i==='eb'){sel.bd=e.target.value;e.target.classList.toggle('bad',!sel.bd);len()}if(i==='et')sel.t=e.target.value;if(i==='ei')sel.ti=e.target.value.trim();if(i==='ed')sel.d=e.target.value.trim().replace(/-/g,'.');if(i==='en')sel.dn=e.target.value});
D_.addEventListener('change',e=>{const i=e.target.id;if(i==='mj'){sel.mj=e.target.getAttribute('aria-checked')==='true';redo();$('#mj').focus()}if(i==='ec'){sel.c=e.target.value;sel.ok=true;redo();$('#ec').focus()}if(i==='es')sel.sty=e.target.value?[+e.target.value]:[];if(i==='edp')sel.dept=e.target.checked?1:0});
D_.addEventListener('click',e=>{const i=e.target.id,x=e.target.dataset.evx;
 if(x){sel.sr=sel.sr.filter(v=>v!==x);redo();$('#evp').focus()}
 if(i==='evp')A.pickRec({title:'근거 자료 고르기',multi:1,sel:sel.sr},l=>{sel.sr=l;redo();$('#evp').focus();A.toast('근거 자료 '+l.length+'건을 이었습니다. 저장하면 남습니다.')});
 if(i==='imp')A.pickRec({title:'대표 사진 고르기',only:r=>r.im&&r.ty==='사진'},v=>{sel.im=v;redo();$('#imp').focus()});
 if(i==='imx'){sel.im='';redo();$('#imp').focus()}
 if(i==='cok'){sel.ok=true;redo();A.toast('분류를 확인했다고 남겼습니다.')}
 if(i==='esv'){const was=sel.st,ch=A.diff(sel,F).length;if(!store())return;let m='저장했습니다.';
  if(was==='open'&&ch){A.setSt(sel.k,'draft');A.addLog('연혁',sel.t,'open','draft','공개한 연혁을 고침',sel.k);m='저장했습니다. 작성 중으로 돌아가 다시 승인받습니다.'}
  ruler();cur();redo();A.draw();A.toast(m)}
 if(i==='erq'){if(!store())return;const ch=A.diff(sel,F),bk=A.back(sel.k);
  A.send({id:sel.k,kind:'연혁',t:sel.t,img:sel.im,link:'timeline.html?k='+sel.k,ch,note:sel.d+' 연혁'+(sel._new?'을 새로 썼습니다.':'을 고쳤습니다.'),past:bk?'지난 요청은 '+bk[0].slice(0,10)+'에 돌려보냈습니다. '+bk[6]:'',
   ok:[['내용과 날짜를 적었습니다',1],['분류를 사람이 확인했습니다',!!sel.ok],[sel.sr.length?'근거 자료를 '+sel.sr.length+'건 이었습니다':'근거 자료를 잇지 않았습니다',sel.sr.length>0]].concat(sel.mj?[[sel.bd?'주요 사건에 해설이 있습니다':'주요 사건인데 해설이 비어 있습니다',!!sel.bd]]:[])});ruler();cur();redo()}});
$('#new').onclick=()=>{let e=E.find(x=>x._new&&!x.t&&!x.d);if(!e){e={i:E.length,k:'evn'+(++S.seq),no:A.nextEv(),d:'',dn:'',t:'',ti:'',c:CAT[0],mj:false,bd:'',st:'draft',ok:true,sty:[],pp:[],og:[],sp:[],sr:[],im:'',dept:0,y:0,_new:1};e._b={};E.push(e)}sel=e;cat=qk='';$('#q').value='';list();det();cur();heads();go(0);$('#ed').focus()};
ruler();heads();list();if(qk&&!dq&&!kq){sel=E.find(hit)||sel;list()}det();cur();go(sel.y);
document.addEventListener('role',det);document.addEventListener('down',redo);
})();
