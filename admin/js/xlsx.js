/* 엑셀(.xlsx) 읽기. 라이브러리 없이 브라우저 기능만 쓴다. 파일은 이 컴퓨터 안에서만 읽고 어디에도 보내지 않는다.
   A.readXlsx(파일) → {시트 이름: [[엑셀 줄 번호, [칸 값, ...]], ...]}. 빈 줄은 뺀다. 날짜 서식인 숫자는 2026-12-25 꼴로 바꾼다 */
(function(){
const LE=true,dec=new TextDecoder();
async function unzip(buf){
 const v=new DataView(buf),n=buf.byteLength;let e=-1;
 for(let i=n-22;i>=Math.max(0,n-65558);i--)if(v.getUint32(i,LE)===0x06054b50){e=i;break}
 if(e<0)throw Error('zip');
 const F={};let p=v.getUint32(e+16,LE);
 for(let k=v.getUint16(e+10,LE);k>0;k--){
  if(v.getUint32(p,LE)!==0x02014b50)throw Error('zip');
  const m=v.getUint16(p+10,LE),size=v.getUint32(p+20,LE),a=v.getUint16(p+28,LE),b=v.getUint16(p+30,LE),c=v.getUint16(p+32,LE),at=v.getUint32(p+42,LE),name=dec.decode(new Uint8Array(buf,p+46,a));
  F[name]=async()=>{const s=at+30+v.getUint16(at+26,LE)+v.getUint16(at+28,LE),d=new Uint8Array(buf,s,size);
   if(m===0)return dec.decode(d);if(m!==8)throw Error('zip');
   return new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()};
  p+=46+a+b+c}
 return F}
const xml=t=>{const d=new DOMParser().parseFromString(t,'application/xml');if(d.getElementsByTagName('parsererror').length)throw Error('xml');return d};
const all=(d,t)=>[...d.getElementsByTagNameNS('*',t)];
/* 글자 칸: 소리 표시(rPh)는 빼고 잇는다 */
const text=n=>all(n,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join('');
const colNo=r=>{let n=0;for(const c of r.replace(/\d+/g,''))n=n*26+c.charCodeAt(0)-64;return n-1};
const p2=n=>String(n).padStart(2,'0'),day=x=>{const d=new Date(Math.round((x-25569)*864e5));return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate())};
A.readXlsx=async file=>{
 const F=await unzip(await file.arrayBuffer()),get=async p=>F[p]?xml(await F[p]()):null;
 const wb=await get('xl/workbook.xml'),rl=await get('xl/_rels/workbook.xml.rels');if(!wb||!rl)throw Error('xlsx');
 const to=Object.fromEntries(all(rl,'Relationship').map(r=>[r.getAttribute('Id'),r.getAttribute('Target')]));
 const ss=await get('xl/sharedStrings.xml'),SS=ss?all(ss,'si').map(text):[];
 const sy=await get('xl/styles.xml'),dates=new Set();
 if(sy){const f=Object.fromEntries(all(sy,'numFmt').map(x=>[x.getAttribute('numFmtId'),x.getAttribute('formatCode')])),x=all(sy,'cellXfs')[0];
  if(x)all(x,'xf').forEach((q,i)=>{const id=+q.getAttribute('numFmtId');if(id>=14&&id<=22||/[yd]/i.test((f[id]||'').replace(/"[^"]*"|\[[^\]]*\]/g,'')))dates.add(i)})}
 const O={};
 for(const s of all(wb,'sheet')){
  const t=to[s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')]||'',d=await get(t[0]==='/'?t.slice(1):'xl/'+t),R=[];if(!d)continue;
  let last=0;
  for(const r of all(d,'row')){last=+r.getAttribute('r')||last+1;const c=[];let any=false,j=-1;
   for(const x of all(r,'c')){const ref=x.getAttribute('r');j=ref?colNo(ref):j+1;const ty=x.getAttribute('t'),v=all(x,'v')[0];let y=ty==='inlineStr'?text(x):v?v.textContent:'';
    if(ty==='s'&&v)y=SS[+y]||'';else if(ty==='b')y=y==='1'?'예':'아니오';else if(ty==='e')y='';else if((!ty||ty==='n')&&y!==''&&dates.has(+x.getAttribute('s')))y=day(+y);
    y=y.trim();if(y){c[j]=y;any=true}}
   if(any)R.push([last,Array.from(c,x=>x||'')])}
  O[s.getAttribute('name')]=R}
 return O};
})();
