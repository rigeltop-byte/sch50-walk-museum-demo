/* 운영 통계. 숫자는 모두 시연용 예시다. 날짜를 씨앗으로 계산하므로 새로 고쳐도 같다.
   하루치를 먼저 정하고 자료, 이야기, 검색어에 나누어 담는다. 그래서 요약, 그림, 표, CSV의 합이 언제나 같다 */
(function(){
const {$,$$,esc,S,ROLE,rec}=A;
const DAY=864e5,END=Date.UTC(2026,11,23),YEAR=Date.UTC(2026,0,1);
const PER={7:'최근 7일',30:'최근 30일',90:'최근 90일',365:'최근 12개월'},UNIT={day:'일별',month:'월별'};
const KEYS=['v','r','s','q','d'],NAME={v:'방문',r:'자료 열람',s:'이야기 열람',q:'검색',d:'내려받기',z:'결과 없던 검색'},ALL=['v','r','s','q','z','d'];
const W='일월화수목금토',p2=n=>String(n).padStart(2,'0'),n=x=>x.toLocaleString('ko-KR');
const dt=t=>{const d=new Date(t);return{y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),w:d.getUTCDay()}};
const ymd=t=>{const d=dt(t);return d.y+'.'+p2(d.m)+'.'+p2(d.d)},long=t=>{const d=dt(t);return d.m+'월 '+d.d+'일'};

/* 씨앗이 같으면 언제나 같은 0~1 사이 값 */
function rnd(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;h=Math.imul(h,3266489917);h^=h>>>16;return(h>>>0)/4294967296}

/* 많이 볼 만한 것에 무게를 더 준다. 이름은 관리자 자료(data.js)에서 읽어 다른 화면과 언제나 같다 */
const HEAVY={ceremony_1978:9,library_front:6,plan:7,hospital_1974:6.5,gate_1979:5.5,campus_2023:5,graduates_1st:4.6,cherry_road:4.2,reservoir_1978:3.9,doc_library_1970s:3.4,degree_1963:3,metaverse_2022:3.6,village_1978:2.8,pub_medical_2014:2.4};
const LIKED={1:8,2:9,5:7.5,3:6,4:6.6,27:5.6,12:4.4,26:4.8,33:3.6,45:4,50:3.2,20:3};
const RECS=D.recs.filter(r=>r.vs==='open').map(r=>[r.id,HEAVY[r.id]||.7+rnd('r'+r.id)]);
/* 내려받기는 허락한 자료에서만 나온다 */
const DOWN=RECS.filter(r=>rec(r[0]).dl);
const STYS=D.stories.map(s=>[s[0],LIKED[s[0]]||.6+rnd('s'+s[0])]);
const WORDS=[['도서관',10],['서석조',8.4],['입학식',7.4],['의과대학',6.6],['순천향병원',5.6],['벚꽃',4.9],['조감도',4],['기숙사',3.6],['총장',3.3],['글로컬',3],['메타버스',2.7],['정문',2.4],['영어마을',1.9],['봉사',1.8],['창업',1.6],['몽골',1.6,.3],['졸업앨범',2.6],['교가',2.2],['응원가',1.9,.5],['체육대회',2,.65],['학생증',2.2,.75]];
/* 결과 건수: 올라와 있는 자료, 이야기, 연혁, 인물(역대 학장, 총장, 이사장)에서 실제로 센다 */
const PEOPLE='서석조 홍종관 오선환 허금 서석균 조태호 이천수 서교일 손풍삼 김승우 송병국 김정옥 김부성 김성구'.split(' ');
const TEXT=[].concat(D.recs.filter(r=>r.vs==='open').map(r=>[r.t,r.de,r.pl].join(' ')),D.stories.map(s=>s[1]+' '+s[3]),D.events.map(e=>e[1]),PEOPLE);
const HIT={};WORDS.forEach(w=>HIT[w[0]]=TEXT.filter(t=>t.includes(w[0])).length);

/* 하루 합계를 무게대로 나누되 나머지는 큰 것부터 채워 합이 꼭 맞게 한다 */
/* list의 셋째 값은 그날 한 번도 찾지 않을 비율이다 */
function split(total,list,seed){
 const w=list.map(x=>x[1]*(.45+1.1*rnd(seed+x[0]))*(x[2]&&rnd('o'+seed+x[0])<x[2]?0:1)),sum=w.reduce((a,b)=>a+b,0),raw=w.map(x=>x/sum*total),o=raw.map(Math.floor);
 let left=total-o.reduce((a,b)=>a+b,0);
 raw.map((x,i)=>[x-o[i],i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,left).forEach(x=>o[x[1]]++);
 return o}
const MONTH=[.74,.8,1.12,1.16,1.2,.98,.78,.76,1.08,1.18,1.14,1.02],WEEK=[.62,1.1,1.14,1.12,1.08,1,.66];
const DAYS=[];
for(let t=YEAR;t<=END;t+=DAY){
 const k=ymd(t),d=dt(t),x={t};
 x.v=Math.round(168*MONTH[d.m-1]*WEEK[d.w]*(.86+.28*rnd('v'+k)));
 x.r=Math.round(x.v*(1.75+.5*rnd('r'+k)));x.s=Math.round(x.v*(.8+.3*rnd('s'+k)));
 x.q=Math.round(x.v*(.42+.16*rnd('q'+k)));x.d=Math.round(x.r*(.05+.03*rnd('d'+k)));
 x.R=split(x.r,RECS,'R'+k);x.S=split(x.s,STYS,'S'+k);x.Q=split(x.q,WORDS,'Q'+k);x.D=split(x.d,DOWN,'D'+k);DAYS.push(x)}
/* 하루마다 결과 없이 끝난 검색 */
DAYS.forEach(x=>x.z=WORDS.reduce((a,w,i)=>a+(HIT[w[0]]?0:x.Q[i]),0));

const V=S.stats=Object.assign({p:30,u:'day'},S.stats);if(!PER[V.p])V.p=30;if(!UNIT[V.u])V.u='day';
const add=(l,k)=>l.reduce((a,x)=>a+x[k],0),addAt=(l,k,i)=>l.reduce((a,x)=>a+x[k][i],0);
let M;
function model(){
 const l=V.p==365?DAYS:DAYS.slice(-V.p),m={l,a:l[0].t,b:END,tot:{}};
 KEYS.concat('z').forEach(k=>m.tot[k]=add(l,k));
 if(V.u==='day')m.pts=l.map(x=>{const d=dt(x.t);return Object.assign({},x,{name:d.m+'월 '+d.d+'일 '+W[d.w]+'요일',cell:p2(d.m)+'.'+p2(d.d)+' '+W[d.w],csv:ymd(x.t).replace(/\./g,'-'),note:''})});
 else{const g={};l.forEach(x=>{const d=dt(x.t);(g[d.y+'.'+p2(d.m)]=g[d.y+'.'+p2(d.m)]||[]).push(x)});
  m.pts=Object.keys(g).map(k=>{const q=g[k],a=dt(q[0].t),b=dt(q[q.length-1].t),last=new Date(Date.UTC(b.y,b.m,0)).getUTCDate(),o={t:q[0].t,name:a.m+'월',cell:k,csv:k.replace('.','-')};
   o.note=a.d===1&&b.d===last?'':a.d===1?b.d+'일까지':b.d===last?a.d+'일부터':a.d+'일~'+b.d+'일';
   KEYS.concat('z').forEach(c=>o[c]=add(q,c));return o})}
 const rank=(list,k,fn)=>list.map((x,i)=>fn(x[0],addAt(l,k,i),i)).sort((a,b)=>b.c-a.c);
 m.recs=rank(RECS,'R',(id,c)=>({id,c,t:rec(id).t,ty:rec(id).ty}));
 m.stys=rank(STYS,'S',(no,c)=>({no,c,t:D.stories.find(s=>s[0]===no)[1]}));
 const q=rank(WORDS,'Q',(t,c,i)=>{const f=l.filter(x=>x.Q[i]).pop();return{t,c,h:HIT[t],last:f?f.t:0}}).filter(x=>x.c);
 m.wrds=q.filter(x=>x.h);m.zero=q.filter(x=>!x.h);
 m.types=Object.entries(m.recs.reduce((o,r)=>(o[r.ty]=(o[r.ty]||0)+r.c,o),{})).sort((a,b)=>b[1]-a[1]);
 return m}
const cnt=l=>l.reduce((a,x)=>a+x.c,0);
const span=()=>{const a=dt(M.a);return a.y+'년 '+long(M.a)+'부터 '+long(M.b)+'까지'};
const can=()=>S.role!=='editor';

/* 그림: 막대는 방문, 선은 자료 열람 */
let at=0,G;
function nice(x){const e=Math.pow(10,Math.floor(Math.log10(x)));return[1,1.5,2,3,4,5,6,8,10].map(k=>k*e).find(k=>k>=x)}
function chart(){
 const box=$('#plot'),w=box.clientWidth,h=w<600?250:320,L=w<600?50:56,R=w<600?62:84,T=18,B=34,P=M.pts,c=P.length;
 const top=nice(Math.max(...P.map(p=>Math.max(p.r,p.v)))),iw=w-L-R,ih=h-T-B,bw=iw/c,X=i=>L+bw*(i+.5),Y=v=>T+ih*(1-v/top),bar=bw<5?bw:Math.min(44,bw*.62);
 G={X,Y,bw,L,w,h,T,B};
 let o='';
 [0,top/2,top].forEach(v=>o+='<line class="gr'+(v?'':' z')+'" x1="'+L+'" x2="'+(w-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text x="'+(L-8)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+n(v)+'</text>');
 o+='<path class="ba" d="'+P.map((p,i)=>'M'+(X(i)-bar/2).toFixed(2)+' '+Y(0)+'V'+Y(p.v).toFixed(1)+'h'+bar.toFixed(2)+'V'+Y(0)+'z').join('')+'"/>';
 const d='M'+P.map((p,i)=>X(i).toFixed(1)+' '+Y(p.r).toFixed(1)).join('L');
 o+='<path class="li ha" d="'+d+'"/><path class="li'+(c>120?' thin':'')+'" d="'+d+'"/>';
 if(c<=31)P.forEach((p,i)=>o+='<circle class="do" cx="'+X(i)+'" cy="'+Y(p.r)+'" r="'+(c>12?3:4)+'"/>');
 /* 가로 눈금은 적게 */
 const small=w<600;let tick=[];
 if(V.u==='month')P.forEach((p,i)=>{if(!small||c<7||i%2===(c-1)%2)tick.push([i,dt(p.t).m+'월'])});
 else if(c<=7)P.forEach((p,i)=>tick.push([i,dt(p.t).m+'.'+dt(p.t).d]));
 else if(c<=31)for(let i=c-1;i>=0;i-=small?10:5)tick.push([i,dt(P[i].t).m+'.'+dt(P[i].t).d]);
 else P.forEach((p,i)=>{const q=dt(p.t);if(q.d===1&&(c<100||!small||q.m%2))tick.push([i,q.m+'월'])});
 tick.forEach(t=>o+='<line class="tk" x1="'+X(t[0])+'" x2="'+X(t[0])+'" y1="'+Y(0)+'" y2="'+(Y(0)+5)+'"/><text x="'+X(t[0])+'" y="'+(h-10)+'" text-anchor="middle">'+t[1]+'</text>');
 /* 이름은 마지막 값 옆에 바로 붙인다 */
 const e=P[c-1],yr=Y(e.r),yv=Math.max(Y(e.v),yr+20);
 o+='<text class="n1" x="'+(w-R+8)+'" y="'+(yr+4)+'">자료 열람</text><text class="n2" x="'+(w-R+8)+'" y="'+(yv+4)+'">방문</text>';
 o+='<g id="cur" hidden><line class="cu"/><circle class="do on" r="5"/></g>';
 box.innerHTML='<svg width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+o+'</svg>';
 aria()}
function aria(){const b=$('#plot'),p=M.pts[at];b.setAttribute('aria-label','방문과 자료 열람 추이, '+(V.u==='day'?'날짜':'달')+' 고르기');b.setAttribute('aria-valuemin',1);b.setAttribute('aria-valuemax',M.pts.length);b.setAttribute('aria-valuenow',at+1);b.setAttribute('aria-valuetext',p.name+(p.note?' '+p.note:'')+', 방문 '+n(p.v)+'회, 자료 열람 '+n(p.r)+'회')}
function show(i){
 at=Math.max(0,Math.min(M.pts.length-1,i));const p=M.pts[at],g=$('#cur'),t=$('#tip'),x=G.X(at);
 g.removeAttribute('hidden');const l=g.firstChild,c=g.lastChild;l.setAttribute('x1',x);l.setAttribute('x2',x);l.setAttribute('y1',G.T);l.setAttribute('y2',G.h-G.B);c.setAttribute('cx',x);c.setAttribute('cy',G.Y(p.r));
 t.innerHTML='<b>'+p.name+(p.note?' <span>'+p.note+'</span>':'')+'</b><dl><dt>자료 열람</dt><dd>'+n(p.r)+'</dd><dt>방문</dt><dd>'+n(p.v)+'</dd></dl>';
 t.hidden=false;const tw=t.offsetWidth,off=$('#plot').offsetLeft;t.style.left=off+(x+14+tw>G.w?x-14-tw:x+14)+'px';aria()}
const hide=()=>{$('#tip').hidden=true;const g=$('#cur');if(g)g.setAttribute('hidden','')};
const near=e=>Math.floor((e.clientX-$('#plot').getBoundingClientRect().left-G.L)/G.bw);
/* 마우스가 가만히 있는데 화면만 움직인 때는 넘긴다 */
$('#plot').addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.movementX||e.movementY)show(near(e))});$('#plot').addEventListener('pointerdown',e=>show(near(e)));
$('#plot').addEventListener('pointerleave',()=>{if(document.activeElement!==$('#plot'))hide()});
$('#plot').addEventListener('focus',()=>show(at));$('#plot').addEventListener('blur',hide);
$('#plot').addEventListener('keydown',e=>{const c=M.pts.length,big=V.u==='day'?7:3,k={ArrowRight:at+1,ArrowUp:at+1,ArrowLeft:at-1,ArrowDown:at-1,PageUp:at+big,PageDown:at-big,Home:0,End:c-1}[e.key];if(e.key==='Escape')return hide();if(k===undefined)return;e.preventDefault();show(k)});

const row=(a,h)=>'<tr>'+a.map((x,i)=>(i?'<td>':'<th scope="row">')+x+(i?'</td>':'</th>')).join('')+'</tr>';
function draw(){
 M=model();at=M.pts.length-1;hide();
 const T=M.tot,days=M.l.length,z=cnt(M.zero);
 $('#per').innerHTML=Object.keys(PER).map(k=>'<button type="button" data-p="'+k+'" aria-pressed="'+(k==V.p)+'">'+PER[k]+'</button>').join('');
 $('#unit').innerHTML=Object.keys(UNIT).map(k=>'<button type="button" data-u="'+k+'" aria-pressed="'+(k===V.u)+'">'+UNIT[k]+'</button>').join('');
 $('#now').innerHTML=M.zero.length?'결과가 없던 검색어 '+M.zero.length+'개를 살펴봐 주세요.<small>자료를 더 모아 등록하면 다음 방문자는 찾을 수 있습니다.</small>':'이 기간에는 결과가 없던 검색어가 없습니다.';
 $('#sum-h').innerHTML=PER[V.p]+'<small>'+span()+'</small>';
 $('#tot').innerHTML=[['방문',T.v],['자료 열람',T.r],['검색 횟수',T.q],['내려받기',T.d]].map(x=>'<div><dt>'+x[0]+'</dt><dd><b>'+n(x[1])+'</b>회<small>하루 평균 '+n(Math.round(x[1]/days))+'회</small></dd></div>').join('');
 $('#ch-d').textContent='막대는 방문, 선은 자료 열람입니다. 그림에 마우스를 올리거나 손가락으로 누르면 그 '+(V.u==='day'?'날':'달')+'의 값이 나옵니다. 키보드로는 좌우 화살표를 씁니다.';
 $('#dh').textContent=V.u==='day'?'날짜':'달';
 $('#rows').innerHTML=M.pts.map(p=>row([p.cell+(p.note?'<small>'+p.note+'</small>':'')].concat(ALL.map(k=>n(p[k]))))).join('');
 $('#foot').innerHTML=row(['합계'].concat(ALL.map(k=>n(T[k]))));
 const a=M.recs.slice(0,10),b=M.stys.slice(0,10),c=M.wrds.slice(0,10),rc=M.wrds.slice(10);
 $('#rec-d').textContent='유형별로는 '+M.types.map(t=>t[0]+' '+n(t[1])+'회').join(', ')+'입니다.';
 $('#rec').innerHTML=a.map(r=>row(['<a class="n" href="item.html?id='+r.id+'">'+esc(r.t)+'</a>',r.ty,n(r.c)])).join('');
 $('#rec-f').innerHTML=row(['그 밖의 자료 '+(M.recs.length-10)+'건','',n(T.r-cnt(a))])+row(['합계','',n(T.r)]);
 $('#sty').innerHTML=b.map(r=>row(['<a class="n" href="story.html?no='+r.no+'">'+esc(r.t)+'</a>',n(r.c)])).join('');
 $('#sty-f').innerHTML=row(['그 밖의 이야기 '+(M.stys.length-10)+'편',n(T.s-cnt(b))])+row(['합계',n(T.s)]);
 $('#wrd').innerHTML=c.map(r=>row([esc(r.t),n(r.c),n(r.h)+'건'])).join('');
 $('#wrd-f').innerHTML=(rc.length?row(['그 밖의 검색어 '+rc.length+'개',n(cnt(rc)),'']):'')+row(['결과가 없던 검색어 '+M.zero.length+'개',n(z),'0건'])+row(['합계',n(T.q),'']);
 $('#zero-d').textContent='모든 검색 '+n(T.q)+'회 가운데 '+n(z)+'회('+(z/T.q*100).toFixed(1)+'%)가 결과 없이 끝났습니다.';
 $('#zr').innerHTML=M.zero.map(r=>row([esc(r.t),n(r.c),ymd(r.last)])).join('');
 $('#zr-f').innerHTML=row(['합계',n(z),'']);
 role();chart()}
function role(){const o=can();$('#csv').disabled=$('#raw').disabled=!o;
 $('#csv-d').textContent=o?PER[V.p]+'의 '+UNIT[V.u]+' 추이와 자료, 이야기, 검색어 순위를 모두 담습니다.':'내려받기는 '+A.jo(ROLE.approver,'과','와')+' '+A.jo(ROLE.chief,'이','가')+' 할 수 있습니다.'}
const pick=(k,e,q)=>{const b=e.target.closest('button');if(!b)return;V[k]=k==='p'?+b.dataset.p:b.dataset.u;A.save();draw();$(q+' [aria-pressed=true]').focus();$('#say').textContent=PER[V.p]+', '+UNIT[V.u]+'로 바꾸었습니다. 방문 '+n(M.tot.v)+'회, 자료 열람 '+n(M.tot.r)+'회입니다.'};
$('#per').onclick=e=>pick('p',e,'#per');$('#unit').onclick=e=>pick('u',e,'#unit');
$('.now .b').onclick=e=>{e.preventDefault();$('#zero').scrollIntoView({block:'start'});$('#zero').focus({preventScroll:true})};

/* CSV: 엑셀에서 한글이 깨지지 않게 맨 앞에 BOM을 넣는다 */
$('#csv').onclick=()=>{if(!can())return;
 const T=M.tot,l=[['화면 구성을 보여 주는 숫자이며, 실제 방문 기록이 아닙니다.'],['기간',ymd(M.a).replace(/\./g,'-')+'~'+ymd(M.b).replace(/\./g,'-')],['단위',UNIT[V.u]],[],
  [V.u==='day'?'날짜':'달',...ALL.map(k=>NAME[k]),'참고'],...M.pts.map(p=>[p.csv,...ALL.map(k=>p[k]),p.note]),['합계',...ALL.map(k=>T[k]),''],[],
  ['자료명','유형','열람 수'],...M.recs.map(r=>[r.t,r.ty,r.c]),['합계','',T.r],[],
  ['이야기 제목','열람 수'],...M.stys.map(r=>[r.t,r.c]),['합계',T.s],[],
  ['검색어','횟수','결과 건수'],...M.wrds.concat(M.zero).map(r=>[r.t,r.c,r.h]),['합계',T.q,''],[],
  ['결과가 없던 검색어','횟수','마지막으로 찾은 날'],...M.zero.map(r=>[r.t,r.c,ymd(r.last).replace(/\./g,'-')]),['합계',cnt(M.zero),'']];
 const q=x=>'"'+String(x).replace(/"/g,'""')+'"',a=document.createElement('a'),f='운영통계_예시_'+PER[V.p].replace(' ','')+'_'+UNIT[V.u]+'_20261223.csv';
 a.href=URL.createObjectURL(new Blob(['\ufeff'+l.map(x=>x.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=f;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 A.toast('CSV를 내려받았습니다. 실제 방문 기록은 아닙니다.')};

/* 저장하는 모양 그대로: 날짜, 종류, 대상, 횟수, 결과 없던 횟수. 대상은 자료번호, 이야기 번호, 검색어이고 방문은 비운다 */
$('#raw').onclick=()=>{if(!can())return;const o=[['날짜','종류','대상','횟수','결과 없던 횟수']];
 M.l.forEach(x=>{const d=ymd(x.t).replace(/\./g,'-');o.push([d,'방문','',x.v,0]);
  RECS.forEach((r,i)=>x.R[i]&&o.push([d,'자료 열람',rec(r[0]).no,x.R[i],0]));STYS.forEach((r,i)=>x.S[i]&&o.push([d,'이야기 열람',r[0],x.S[i],0]));
  WORDS.forEach((w,i)=>x.Q[i]&&o.push([d,'검색',w[0],x.Q[i],HIT[w[0]]?0:x.Q[i]]));DOWN.forEach((r,i)=>x.D[i]&&o.push([d,'내려받기',rec(r[0]).no,x.D[i],0]))});
 A.csv('운영통계_예시_날짜별원본_'+PER[V.p].replace(' ','')+'_20261223.csv',o);A.toast('날짜별 원본 '+n(o.length-1)+'줄을 내려받았습니다. 실제 방문 기록은 아닙니다.')};

/* 좁은 폭에서 메뉴를 접는다. 공용 화면 틀에 이미 있으면 그것을 쓴다 */
if(!$('.mn')){$('.brand').insertAdjacentHTML('afterend','<button type="button" class="mn" aria-expanded="false">메뉴</button>');$('.mn').onclick=e=>{const o=document.body.classList.toggle('mo');e.target.setAttribute('aria-expanded',o)}}
draw();document.addEventListener('role',role);
let ww=$('#plot').clientWidth;addEventListener('resize',()=>{const w=$('#plot').clientWidth;if(w!==ww){ww=w;hide();chart()}});
document.fonts&&document.fonts.ready.then(()=>{if($('#plot').clientWidth!==ww){ww=$('#plot').clientWidth;chart()}});
})();
