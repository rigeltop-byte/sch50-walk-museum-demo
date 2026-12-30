/* ④ 이야기 편집 */
(function(){
const {$,$$,esc,S,mark,IC,ERA,rec}=A,off=i=>!A.seen(rec(i))||rec(i).vs!=='open';
const no=Math.min(50,Math.max(1,+(A.q.get('no')||5)||5)),s=D.stories[no-1],lib=no===5,key='story'+no;
const LIB='도서관 연혁, 순천향대학교 중앙도서관',BOOK='『순천향사람들 이야기』, 순천향대학교 출판부, 2010',AW='한국건축문화대상 수상작 정보, 건축공간연구원';
const REF=lib?D.body.refs:[];
/* 본문은 방문자 화면의 원고와 같은 값. 단락마다 고른 출처만 이 화면에서 정한다 */
const SRC=(id,x)=>id==='s4'?'':x.includes('한국건축문화대상')?AW:LIB,Z={small:'s',medium:'s',large:'w',wide:'w'},cap=i=>[i.when,i.holder].filter(Boolean).join(', ');
const body=()=>{const o=[{k:'cover',im:D.body.hero,q:D.body.question},{k:'lead',x:D.body.intro}];
 D.body.sections.forEach(c=>{let first=1;c.blocks.forEach(b=>{
  if(b.t==='text'){o.push({k:'para',h:first?c.title:'',x:b.text,s:SRC(c.id,b.text),sub:first?0:1});first=0}
  if(b.t==='image')o.push({k:'img',im:b.photo,z:Z[b.size]||'s',c:b.title,m:cap(b)});
  if(b.t==='images'){if(b.items.length===2)o.push({k:'two',im:b.items[0].photo,im2:b.items[1].photo,c:b.items[0].title,m:cap(b.items[0]),c2:b.items[1].title,m2:cap(b.items[1])});else b.items.forEach(i=>o.push({k:'img',im:i.photo,z:Z[i.size]||'s',c:i.title,m:cap(i)}))}
  if(b.t==='doc')o.push({k:'doc',h:b.head,x:b.lines.join('\n'),m:[b.title,cap(b)].filter(Boolean).join(', ')});
  if(b.t==='quote')o.push({k:'quote',x:b.text.replace(/^“|”$/g,''),m:b.by})})});return o};
let B=lib?body():[{k:'cover',im:s[5],q:''},{k:'lead',x:''}];
const NAME={cover:'첫 화면',lead:'여는 글',para:'단락',img:'사료 이미지',two:'이미지 두 장',doc:'문서 카드',quote:'인용'};
const PPL={서석조:'seoseokjo',홍종관:'hongjonggwan',오선환:'ohseonhwan',허금:'heogeum',서석균:'seoseokgyun',조태호:'jotaeho',이천수:'leecheonsu',서교일:'seogyoil',손풍삼:'sonpungsam',김승우:'kimseungwoo',송병국:'songbyeongguk',김부성:'kimbuseong',김성구:'kimseonggu'};
const year=(s[2].match(/\d{4}/)||['1978'])[0];
let LK=[['이 시기 연혁',year+'년','']];if(lib)LK.push(['이끈 사람들','서석조','p_seoseokjo']);
/* 시대는 방문자 화면의 값, 주제는 ERD의 여섯 값 가운데 담당자가 고른다 */
const TOPIC=['교육','연구','학생','국제화','지역사회','캠퍼스'],era0=ERA[s[4]][0];let topic='';
$('#er-s').innerHTML=ERA.map((x,i)=>'<option value="'+i+'"'+(i===+s[4]?' selected':'')+'>'+x[0]+' '+x[1]+'</option>').join('');
$('#tp-s').innerHTML='<option value="">고르지 않음</option>'+TOPIC.map(x=>'<option>'+x+'</option>').join('');
let view='w',wide='',pick=null;
Object.keys(PPL).forEach(n=>$('#lk-s').insertAdjacentHTML('beforeend','<option>'+n+'</option>'));
const ed=(i,f,t,c,ph)=>'<div class="ed '+(c||'')+'" contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="'+t+'" data-i="'+i+'" data-f="'+f+'" data-ph="'+(ph||'')+'">'+esc(B[i][f]||'')+'</div>';
const src=(i,im)=>'<img src="img/'+im+'.webp" alt="'+esc((rec(im)||{}).t)+'">';
function write(){
 let n=0;
 $('#cv').innerHTML=B.map((b,i)=>{
  const mv=i>1;let c='';
  if(b.k==='cover')c='<div class="pic">'+(b.im?src(i,b.im):'<div class="docc" style="height:140px">사진 없음<br><span class="dim sm">사진 없이 글만 나옵니다</span></div>')+'<div><p class="dim">'+ERA[s[4]][0]+' '+s[2]+'</p><p style="font-size:20px;font-weight:700;margin-bottom:10px">'+esc(s[1])+'</p>'+ed(i,'q','질문 한 줄','','질문 한 줄을 적어 주세요')+'<p class="srcl"><button type="button" class="t" data-pic="'+i+'">대표 사진 바꾸기</button></p></div></div>';
  if(b.k==='lead')c=ed(i,'x','여는 글','','두세 문장으로 이야기를 엽니다');
  if(b.k==='para'){if(!b.sub)n++;c=(b.sub?'':ed(i,'h','단락 제목','h','단락 제목'))+ed(i,'x','단락 본문','','본문을 적어 주세요')+'<p class="srcl"><label for="s'+i+'">출처</label><select id="s'+i+'" data-src="'+i+'"'+(b.s?'':' class="bad"')+'><option value="">고르지 않음</option>'+REF.map(r=>'<option'+(r===b.s?' selected':'')+'>'+r+'</option>').join('')+'</select>'+(b.s?'':'<span class="miss">이 단락은 어디에서 확인했는지 적혀 있지 않습니다</span>')+'</p>'}
  if(b.k==='img')c='<div class="pic">'+src(i,b.im)+'<div>'+ed(i,'c','자료명')+ed(i,'m','날짜와 소장처','dim')+'<p class="srcl"><span class="seg" role="group" aria-label="이미지 크기와 자리">'+[['s','작게 왼쪽'],['r','작게 오른쪽'],['w','넓게']].map(z=>'<button type="button" data-z="'+i+','+z[0]+'" aria-pressed="'+(b.z===z[0])+'">'+z[1]+'</button>').join('')+'</span><button type="button" class="t" data-pic="'+i+'">다른 이미지</button></p>'+(rec(b.im)&&rec(b.im).sc?'<p class="sm dim" style="margin-top:8px">책에서 옮긴 사진이라 넓게 쓰면 인쇄 점이 보입니다.</p>':'')+(rec(b.im)&&off(b.im)?'<p style="margin-top:8px">'+A.vmark(rec(b.im).vs)+' <span class="sm dim">공개 자료가 아니어서 방문자 화면에 나오지 않습니다</span></p>':'')+'</div></div>';
  if(b.k==='two')c='<div class="row">'+[['im','c','m'],['im2','c2','m2']].map(f=>'<div><div class="pic" style="grid-template-columns:120px 1fr;gap:12px"><img src="img/'+b[f[0]]+'.webp" alt="" style="width:120px;height:84px"><div>'+ed(i,f[1],'자료명')+ed(i,f[2],'날짜와 소장처','dim sm')+'</div></div></div>').join('')+'</div>';
  if(b.k==='doc')c='<div class="docc">'+ed(i,'h','문서 이름','b6','문서 이름')+ed(i,'x','옮긴 내용','','문서에서 옮길 내용')+'</div>'+'<div style="margin-top:12px">'+ed(i,'m','문서 정보','dim sm','문서 이름, 시기, 소장처')+'</div>';
  if(b.k==='quote')c=ed(i,'x','인용 문장','q','인용할 한 문장')+ed(i,'m','말한 사람과 출처','dim','말한 사람과 출처');
  return '<section class="blk" id="b'+i+'" data-n="'+i+'"'+(mv?' draggable="true"':'')+' aria-label="'+NAME[b.k]+'"><div class="g"><b>'+NAME[b.k]+(b.k==='para'?(b.sub?' 이어서':' '+n):'')+'</b>'+(mv?'<div><button type="button" class="ic" data-m="'+i+',-1" aria-label="위로 옮기기"'+(i===2?' disabled':'')+'>↑</button><button type="button" class="ic" data-m="'+i+',1" aria-label="아래로 옮기기"'+(i===B.length-1?' disabled':'')+'>↓</button><button type="button" class="ic" data-del="'+i+'" aria-label="이 칸 지우기">×</button></div>':'<span>자리 고정</span>')+'</div><div class="c">'+c+'</div></section>'}).join('')+
 (REF.length?'<section class="blk"><div class="g"><b>참고 자료</b><span>자동</span></div><div class="c"><ol style="list-style:decimal;padding-left:18px">'+REF.map(r=>'<li>'+esc(r)+'</li>').join('')+'</ol></div></section>':'');
}
function prev(){
 const fig=(im,c,m,z)=>'<figure class="'+(z||'')+'"><img src="img/'+im+'.webp" alt=""'+(z==='w'?' style="width:100%"':'')+'><figcaption><b style="color:#e8eef8;font-weight:600">'+esc(c)+'</b><br>'+esc(m)+'</figcaption></figure>';
 let n=0;const hs=B.filter(b=>b.k==='para'&&!b.sub).map((b,i)=>'<li>'+(i+1)+' '+esc(b.h.split(',')[0])+'</li>').join('');
 $('#cv').innerHTML='<article class="pv dark '+wide+'"><div class="cv">'+(B[0].im?'<img src="img/'+B[0].im+'.webp" alt="">':'')+'<div><p>'+ERA[s[4]][0]+' '+s[2]+'</p><h2>'+esc(s[1])+'</h2><p>'+esc(B[0].q||s[3])+'</p></div></div><div class="in"><nav aria-label="목차 미리보기"><ul>'+hs+'</ul></nav><div class="bd">'+(B[1].x?'<p class="ld">'+esc(B[1].x)+'</p>':'<p>이 이야기는 원고를 준비하고 있습니다.</p>')+B.slice(2).map(b=>b.k==='para'?(b.sub?'':'<h3>'+(++n)+' '+esc(b.h)+'</h3>')+'<p>'+esc(b.x)+'</p>':b.k==='img'?fig(b.im,b.c,b.m,b.z):b.k==='two'?'<div class="two">'+fig(b.im,b.c,b.m)+fig(b.im2,b.c2,b.m2)+'</div>':b.k==='doc'?'<div class="dc"><b>'+esc(b.h)+'</b><p style="white-space:pre-line">'+esc(b.x)+'</p><p class="sm dim">'+esc(b.m)+'</p></div>':'<blockquote>“'+esc(b.x)+'”<footer>'+esc(b.m)+'</footer></blockquote>').join('')+(REF.length?'<h3>참고 자료</h3><ol class="sm" style="list-style:decimal;padding-left:18px">'+REF.map(r=>'<li>'+esc(r)+'</li>').join('')+'</ol>':'')+'</div></div><div class="rel">'+LK.map(l=>'<p><small>'+l[0]+'</small><b>'+esc(l[1])+' →</b>'+'</p>').join('')+'</div></article>';
}
function side(){
 const ps=B.map((b,i)=>[b,i]).filter(x=>x[0].k==='para'&&!x[0].sub);
 $('#toc').innerHTML=ps.map((x,i)=>'<li><button type="button" data-j="'+x[1]+'"><span class="dim">'+(i+1)+'</span>'+esc(x[0].h||'제목 없음')+(x[0].s?'':'<span class="miss" style="margin-left:auto">출처 없음</span>')+'</button></li>').join('')||'<li class="dim" style="padding:10px 0">단락을 쓰면 목차가 저절로 만들어집니다.</li>';
 $('#lk').innerHTML=LK.map((l,i)=>'<li>'+(l[2]?'<img src="img/'+l[2]+'.webp" alt="">':'')+'<span><span class="dim sm">'+l[0]+'</span><br><b style="font-weight:600">'+esc(l[1])+'</b>'+'</span><button type="button" class="ic" data-u="'+i+'" aria-label="'+esc(l[1])+' 연결 빼기">×</button></li>').join('');
 const L=A.order(),at=L.indexOf(no),p=D.stories[(L[at-1]||0)-1],n=D.stories[(L[at+1]||0)-1];
 $('#nos').innerHTML='<dt>번호</dt><dd><b>'+no+'</b></dd><dt>주소</dt><dd>story.html?no='+no+'</dd><dt>순서</dt><dd><b>'+(at+1)+'</b>번째</dd>';$('#pbx').innerHTML=A.pubbox(key);
 $('#pn').innerHTML=(p?'이전 <a href="story.html?no='+p[0]+'">'+esc(p[1])+'</a><br>':'')+(n?'다음 <a href="story.html?no='+n[0]+'">'+esc(n[1])+'</a>':'');
}
function state(){
 const ps=B.filter(b=>b.k==='para'),hd=ps.filter(b=>!b.sub),nos=ps.filter(b=>!b.s).map(b=>hd.indexOf(b.sub?hd.filter(h=>B.indexOf(h)<B.indexOf(b)).pop():b)+1),no_=[...new Set(nos)],st=S.st['story'+no]||'draft';
 const im=B.flatMap(b=>[b.im,b.im2]).filter(Boolean);
 const ck=[['대표 사진',!!B[0].im],['질문 한 줄',!!B[0].q],['주제',!!topic],['여는 글',!!B[1].x],['단락 '+hd.length+'개',ps.length>0],['단락마다 출처',ps.length>0&&!no_.length],['이미지마다 자료명과 소장처',B.every(b=>b.k!=='img'&&b.k!=='two'||b.c&&b.m)],['공개 자료만 씀',!im.some(off)]];
 const bad=ck.filter(x=>!x[1]).length,bk=A.back('story'+no);
 $('#ck').innerHTML=ck.map(x=>'<li'+(x[1]?'':' class="x"')+'>'+(x[1]?IC.ok:IC.no)+x[0]+'</li>').join('');
 $('#ck-t').textContent=bad?'보완하면 좋은 곳이 '+bad+'곳 있습니다. 비워 둔 채로도 승인을 요청할 수 있습니다':'빈 칸 없이 모두 채웠습니다';
 const wk=st==='wait'&&S.role!=='editor';$('#rq').hidden=wk;$('#ap').hidden=!wk;$('#ap').href='approvals.html?r=story'+no;$('#rq').disabled=st==='wait';$('#rq').textContent=st==='wait'?'검토를 기다리고 있습니다':'승인 요청 보내기';
 $('#tp-s').classList.toggle('bad',!topic);$('#hst').innerHTML=mark(st);$('#h1').textContent=s[1];$('#opin').innerHTML=A.opin('story'+no);
 const f=B.findIndex(b=>b.k==='para'&&!b.s);
 $('#now').innerHTML=st==='wait'?'승인 담당자가 검토하고 있습니다.':!ps.length?'여는 글과 첫 단락을 써 주세요.<small>'+(s[3]?'방문자에게는 제목과 한 줄 요약만 보입니다. “'+esc(s[3])+'”':'한 줄 요약도 비어 있어 방문자에게는 제목만 보입니다.')+'</small>':no_.length?no_.join(', ')+'번 단락의 출처를 골라 주세요.<small>출처를 고르지 않은 단락은 승인 담당자에게도 표시됩니다.</small>':st==='open'?'승인을 마친 이야기입니다.<small>고친 내용은 다시 승인받은 뒤 방문자 화면에 나옵니다.</small>':'모두 채웠습니다. 미리보기로 한 번 보고 승인을 요청해 주세요.';
 $('#now-r').innerHTML=st==='wait'?'':no_.length?'<button type="button" class="b" data-j="'+f+'">그 단락으로 가기</button>':'';
 return ck;
}
const draw=()=>{view==='w'?write():prev();side();state();$('#add').hidden=$('#tip').hidden=view!=='w';$('#wd').hidden=view==='w'};
const move=(a,b)=>{if(b<2||b>=B.length+0&&b>B.length-1)return;const x=B.splice(a,1)[0];B.splice(b,0,x);draw()};
const jump=i=>{if(view!=='w'){view='w';press();draw()}const e=$('#b'+i);e.scrollIntoView({block:'center'});const x=$('select.bad',e)||$('.ed',e);x.focus({preventScroll:true})};
const press=()=>{$$('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===view));$$('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===wide))};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.v){view=d.v;press();draw()}
 if(d.w!==undefined){wide=d.w;press();draw()}
 if(d.m){const[i,k]=d.m.split(',').map(Number);move(i,i+k);const f=$('[data-m="'+(i+k)+','+k+'"]');f&&(f.disabled?$('[data-m="'+(i+k)+','+(-k)+'"]'):f).focus();A.toast(k<0?'한 칸 위로 옮겼습니다.':'한 칸 아래로 옮겼습니다.')}
 if(d.del){B.splice(+d.del,1);draw();A.toast('칸을 지웠습니다.')}
 if(d.z){const[i,z]=d.z.split(',');B[i].z=z;draw();$('[data-z="'+d.z+'"]').focus()}
 if(d.j)jump(+d.j);
 if(d.u){LK.splice(+d.u,1);draw();A.toast('연결을 뺐습니다. 방문자 화면에서 그 카드가 빠집니다.')}
 if(d.add){const n={k:d.add,h:'',x:'',m:'',c:'',s:''};if(d.add==='img'){pick=-1;$('#pk').showModal();return}B.push(n);draw();jump(B.length-1)}
 if(d.pic){pick=+d.pic;$('#pk').showModal()}
 if(d.im){const r=rec(d.im);if(pick<0){B.push({k:'img',im:r.id,z:'s',c:r.t,m:A.day(r)+(r.ho||r.so?', '+(r.ho||r.so):'')});pick=B.length-1}else if(B[pick].k==='cover')B[pick].im=r.id;else Object.assign(B[pick],{im:r.id,c:r.t,m:A.day(r)+(r.ho||r.so?', '+(r.ho||r.so):'')});$('#pk').close();draw();jump(pick)}
});
$('#cv').addEventListener('input',e=>{const d=e.target.dataset;if(d.f){B[d.i][d.f]=e.target.textContent;side();state()}});
$('#cv').addEventListener('change',e=>{const i=e.target.dataset.src;if(i){B[i].s=e.target.value;draw()}});
/* 칸 이름을 잡아 끌어 순서 바꾸기 */
let from=null,grip=false;
$('#cv').addEventListener('mousedown',e=>{grip=!!e.target.closest('.g')});
$('#cv').addEventListener('dragstart',e=>{const b=e.target.closest('.blk[draggable]');if(!b||!grip){e.preventDefault();return}from=+b.dataset.n;b.classList.add('drag');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','')});
$('#cv').addEventListener('dragover',e=>{if(from===null)return;const b=e.target.closest('.blk[draggable]');$$('.over').forEach(x=>x.classList.remove('over'));if(b){e.preventDefault();b.classList.add('over')}});
$('#cv').addEventListener('drop',e=>{const b=e.target.closest('.blk[draggable]');if(!b||from===null)return;e.preventDefault();let to=+b.dataset.n;if(to>from)to--;const f=from;from=null;move(f,to);A.toast('순서를 바꾸었습니다. 목차 번호도 함께 바뀝니다.')});
$('#cv').addEventListener('dragend',()=>{from=null;$$('.drag,.over').forEach(x=>x.classList.remove('drag','over'))});
$('#er-s').onchange=e=>{s[4]=+e.target.value;draw()};$('#tp-s').onchange=e=>{topic=e.target.value;state()};
$('#lk-s').onchange=e=>{const n=e.target.value;if(n&&!LK.some(l=>l[1]===n)){LK.splice(1,0,['이끈 사람들',n,'p_'+PPL[n]]);draw();A.toast(A.jo(n,'을','를')+' 연결했습니다.')}e.target.value=''};
const list=()=>{const q=$('#sq').value.trim(),L=A.order();$('#sl').innerHTML=L.map((k,i)=>[D.stories[k-1],i]).filter(x=>x[0][1].includes(q)).map(([x,i])=>'<tr><td class="odr"><b>'+(i+1)+'</b><button type="button" class="ic" data-o="'+i+',-1" aria-label="'+esc(x[1])+' 앞으로"'+(i&&!q?'':' disabled')+'>↑</button><button type="button" class="ic" data-o="'+i+',1" aria-label="'+esc(x[1])+' 뒤로"'+(i<L.length-1&&!q?'':' disabled')+'>↓</button></td><td>'+x[0]+'</td><td><a class="n" href="story.html?no='+x[0]+'">'+esc(x[1])+'</a></td><td>'+x[2]+'</td><td>'+ERA[x[4]][0]+'</td><td>'+(x[0]===5?'<span class="tag a">쓰는 중</span>':'<span class="dim">없음</span>')+'</td></tr>').join('')};
$('#sq').oninput=list;list();
/* 순서만 바꾼다. 번호와 주소는 그대로다 */
$('#sl').onclick=e=>{const o=e.target.dataset.o;if(!o)return;const[i,k]=o.split(',').map(Number),L=A.order().slice(),x=L.splice(i,1)[0];L.splice(i+k,0,x);S.so=L;A.save();list();side();const f=$('[data-o="'+(i+k)+','+k+'"]');(f&&!f.disabled?f:$('[data-o="'+(i+k)+','+(-k)+'"]')).focus();A.toast('순서를 바꾸었습니다. 번호와 주소는 그대로입니다.')};
let so0=(S.so||[]).join();$('#dl').addEventListener('close',()=>{const c=(S.so||[]).join();if(c!==so0){so0=c;A.addLog('이야기','50개 이야기 순서','','','순서를 바꿈. 번호와 주소는 그대로')}});
$('#odr').onclick=$('#open-l').onclick=()=>$('#dl').showModal();if(location.hash==='#list')$('#dl').showModal();
$('#pkg').innerHTML=D.recs.filter(r=>r.im&&!off(r.id)).map(r=>'<button type="button" data-im="'+r.id+'"><img src="img/'+r.id+'.webp" alt="" loading="lazy">'+esc(r.t)+'<br><span class="dim">'+esc(A.day(r))+'</span></button>').join('');
$('#rq').onclick=()=>{const k='story'+no,ck=state(),bk=A.back(k),cnt=t=>B.filter(b=>b.k===t).length;
 A.send({id:k,kind:'이야기',t:s[1],img:B[0].im,link:'story.html?no='+no,ch:[['질문','비어 있음',B[0].q||'비어 있음'],['시대와 주제',era0+', 주제 고르지 않음',ERA[s[4]][0]+', '+(topic||'주제 고르지 않음')],['본문','비어 있음','단락 '+B.filter(b=>b.k==='para'&&!b.sub).length+'개, 사료 이미지 '+(cnt('img')+cnt('two')*2)+'장, 문서 카드 '+cnt('doc')+'개, 인용 '+cnt('quote')+'개']],
  note:ck.every(x=>x[1])?'모든 단락에 출처를 적었습니다.':'원고를 확인해 주세요.',past:bk?'지난 요청은 '+bk[0].slice(0,10)+'에 돌려보냈습니다. '+bk[6]:'',ok:ck.map(x=>[x[0]+(x[1]?'':': 보완할 것이 있습니다'),x[1]])});state()};
if(A.q.get('v')==='p'){view='p';press()}
draw();document.addEventListener('role',()=>{state();side()});document.addEventListener('down',draw);
})();
