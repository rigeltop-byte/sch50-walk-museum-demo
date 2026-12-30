/* ⑧ 메인 구성 */
(function(){
const {$,$$,esc,S,vmark,ERA,rec}=A,off=i=>!A.seen(R(i))||R(i).vs!=='open';
/* 메인 첫 사진과 연혁 대표 사진. 방문자 화면과 같은 값 */
const MP=['ceremony_1978','jefferson_1990','anniversary_2008','commencement_2022','campus_2023'],R=rec;
/* 저장하는 곳은 ERD의 화면 설정(설정 이름, 설정값, 고친 사람, 고친 일시). 고친 적이 없으면 처음 값을 쓴다 */
const set=(k,d)=>(S.set[k]||[d])[0],FN=[['n','이름'],['s','한 줄 설명'],['m','메인 사진'],['h','연혁 대표 사진']],SK='메인 이야기 순서';
const X=D.eras.map((e,i)=>{const d={n:e[0],y:e[1],m:MP[i],h:e[2],s:e[3]};FN.forEach(f=>d[f[0]]=set('시대 '+(i+1)+' '+f[1],d[f[0]]));return d});
const Y0=['1978','1990','2000','2014','2023'];
let k=0,slot='m',O=(S.set[SK]?S.set[SK][0].split(', ').map(Number):D.home).slice(),dirty=false;
const st=n=>D.stories[n-1],hold=()=>X.filter(x=>[x.m,x.h].some(off)).length;
function era(){
 $('#strip').innerHTML=X.map((x,i)=>'<button type="button" data-k="'+i+'" aria-pressed="'+(i===k)+'"><img src="img/'+x.m+'.webp" alt=""><span><b>'+Y0[i]+'</b>'+esc(x.n)+'</span></button>').join('');
 const x=X[k],fig=(s,t)=>{const r=R(x[s]);return '<figure><b class="side-h" style="display:block;margin-bottom:6px;font-size:15px">'+t+'</b><img src="img/'+r.id+'.webp" alt=""><figcaption><span>'+esc(r.t)+(off(r.id)?'<br>'+vmark(r.vs):'')+'</span></figcaption><button type="button" class="b s" data-s="'+s+'">사진 바꾸기</button></figure>'};
 $('#ef').innerHTML='<div><div class="row"><div class="f"><label for="en">시대 이름<em>필수</em></label><input type="text" id="en" maxlength="12" value="'+esc(x.n)+'"></div><div class="f" style="flex:.6"><span class="l">연도</span><p style="padding:8px 0">'+x.y+'</p></div></div><div class="f"><label for="es">한 줄 설명<em>필수</em></label><textarea id="es" rows="2">'+esc(x.s)+'</textarea><span class="h">연혁 화면의 시대 사진 위에 나옵니다. 이름은 메인, 연혁, 이야기 필터에 함께 쓰입니다.</span></div></div>'+fig('m','메인 사진')+fig('h','연혁 대표 사진');
}
function ord(){
 $('#sn').textContent='지금 '+O.length+'편, 위에서부터 차례로 나옵니다';
 $('#ord').innerHTML=O.map((n,i)=>{const s=st(n);return '<li><i>'+(i+1)+'</i>'+(s[5]?'<img class="th" src="img/'+s[5]+'.webp" alt="">':'<span class="th doc">사진 없음</span>')+'<span class="dim">'+s[2]+'</span><span><b style="font-weight:600">'+esc(s[1])+'</b>'+(s[5]?'':'<br><span class="sm dim">사진 없이 글만 나옵니다</span>')+'</span><span class="a"><button type="button" class="ic" data-m="'+i+',-1" aria-label="'+esc(s[1])+' 위로"'+(i?'':' disabled')+'>↑</button><button type="button" class="ic" data-m="'+i+',1" aria-label="'+esc(s[1])+' 아래로"'+(i<O.length-1?'':' disabled')+'>↓</button><button type="button" class="ic" data-x="'+i+'" aria-label="'+esc(s[1])+' 빼기">×</button></span></li>'}).join('');
 const q=$('#sq').value.trim();$('#more').innerHTML=D.stories.filter(s=>!O.includes(s[0])&&s[1].includes(q)).map(s=>'<li style="display:flex;gap:10px;align-items:center;padding:8px 14px;border-bottom:1px solid var(--line)"><span style="min-width:0"><b style="font-weight:600">'+esc(s[1])+'</b><br><span class="sm dim">'+s[2]+', '+ERA[s[4]][0]+'</span></span><button type="button" class="b s" style="margin-left:auto" data-a="'+s[0]+'" aria-label="'+esc(s[1])+' 메인에 올리기">올리기</button></li>').join('');
}
function now(){
 const ed=S.role==='editor',h=hold();$('#fs').disabled=ed;
 $('#now').innerHTML=ed?'메인은 승인 담당자와 전체 관리자가 고칩니다.<small>지금 역할에서는 구성을 보기만 할 수 있습니다.</small>':dirty?'고친 내용을 메인에 반영해 주세요.<small>반영하기 전까지 방문자에게는 이전 구성이 보입니다.</small>':h?'공개 자료가 아닌 사진을 쓰는 시대가 '+h+'곳 있습니다.<small>상태와 공개 수준이 모두 공개인 사진만 방문자 화면에 나옵니다.</small>':'다섯 시대의 이름, 사진, 설명이 모두 채워져 있습니다.';
 $('#ap').disabled=!dirty;
}
const now2=()=>[...X.flatMap((x,i)=>FN.map(f=>['시대 '+(i+1)+' '+f[1],x[f[0]]])),[SK,O.join(', ')]];
let first=now2();
function sets(){$('#st').innerHTML=now2().map(([k,v])=>{const w=S.set[k],p=/사진$/.test(k)?rec(v):0,c=first.find(f=>f[0]===k)[1]!==v;return '<tr><td><b>'+k+'</b></td><td>'+esc(p?p.no+' '+p.t:v)+(c?' <span class="miss">아직 반영하지 않음</span>':'')+'</td><td>'+(w?w[1]:'<span class="dim">처음 값</span>')+'</td><td>'+(w?w[2]:'<span class="dim">없음</span>')+'</td></tr>'}).join('')}
const touch=()=>{dirty=true;now();sets()},all=()=>{era();ord();now();sets()};
$('#strip').onclick=e=>{const b=e.target.closest('[data-k]');if(b){k=+b.dataset.k;era();$('#strip [aria-pressed=true]').focus({preventScroll:true})}};
$('#ef').addEventListener('input',e=>{if(e.target.id==='en'){X[k].n=e.target.value;$$('#strip button')[k].querySelector('span').innerHTML='<b>'+Y0[k]+'</b>'+esc(X[k].n)}if(e.target.id==='es')X[k].s=e.target.value;touch()});
$('#ef').addEventListener('click',e=>{const s=e.target.dataset.s;if(s){slot=s;$('#pk').showModal()}});
$('#pkg').innerHTML=D.recs.filter(r=>r.im&&r.ty==='사진'&&!off(r.id)&&!r.sc).map(r=>'<button type="button" data-im="'+r.id+'"><img src="img/'+r.id+'.webp" alt="" loading="lazy">'+esc(r.t)+'<br><span class="dim">'+esc(A.day(r))+'</span></button>').join('');
$('#pkg').onclick=e=>{const b=e.target.closest('[data-im]');if(!b)return;X[k][slot]=b.dataset.im;$('#pk').close();era();touch();A.toast('사진을 바꾸었습니다.')};
$('#ord').onclick=e=>{const d=e.target.dataset;if(d.x){O.splice(+d.x,1)}else if(d.m){const[i,j]=d.m.split(',').map(Number);const x=O.splice(i,1)[0];O.splice(i+j,0,x);ord();const f=$('#ord [data-m="'+(i+j)+','+j+'"]');f&&!f.disabled&&f.focus();touch();return}else return;ord();touch()};
$('#more').onclick=e=>{const a=e.target.dataset.a;if(a){O.push(+a);ord();touch();A.toast('메인 이야기 끝에 올렸습니다.')}};
$('#sq').oninput=ord;
$('#ap').onclick=()=>{const ch=now2().filter(([k,v])=>first.find(f=>f[0]===k)[1]!==v);dirty=false;ch.forEach(([k,v])=>S.set[k]=[v,A.ROLE[S.role],A.nowT()]);first=now2();
 A.addLog('메인 구성',ch.length===1?ch[0][0]:'화면 설정 '+ch.length+'가지','','',ch.length?ch.map(c=>c[0]).join(', ')+' 바꿈':'바뀐 값 없이 반영함');now();sets();A.toast('메인에 반영했습니다.')};
all();document.addEventListener('role',now);
})();
