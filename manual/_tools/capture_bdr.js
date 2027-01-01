// 건축 설계검토 매뉴얼 화면 캡처 — usage: node capture_bdr.js <repoDir> <outDir>
// 2026-11-26 Ver-6.1(v6.1.1) 첫 작성 — 편의시설 capture_bff.js 규격: 1440×900 · DSF 1.25 · _marks.json(번호 배지 % 좌표) · _example.json(예제 검증값) · 날짜 고정 2026-11-26
// 쇼츠용 좁은 화면: MM_VW=720 MM_VH=1280 MM_DSF=2 MM_NOMOBILE=1
const {chromium}=require(process.env.MM_PW||'playwright');const fs=require('fs');const path=require('path');const {setup,server}=require('./serve');
const MMC=require('./mm_cover_hide.js');   // MM-MANUAL v1.5(72 원본) — 갑지는 기본 보임, A4 한 장 통째 그림만 cover:false 로 숨김
const repo=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);fs.mkdirSync(out,{recursive:true});
const VW=+(process.env.MM_VW||1440),VH=+(process.env.MM_VH||900),DSF=+(process.env.MM_DSF||1.25),PORT=+(process.env.MM_PORT||8923);
/* 예제 A = 앱 초기값: 지하 1층 주차 600㎡ · 1층 제1종 근생 · 2층 제2종 근생 · 3~8층 업무 각 500㎡ · 내화 · 연면적 4,600㎡
   예제 B = 업무 고층: 지하 2층 주차 · 1층 제1종 근생 · 2~12층 업무 각 1,500㎡(거실 1,200) · 내화 · 자동식 소화설비 · 실내 불연 마감
   예제 C = 아파트 20층: 지하 1층 주차 3,000㎡ · 1~20층 공동주택(아파트) 각 500㎡(거실 420) · 내화 · 자동식 소화설비 · 각 세대 2개 직통계단 사용 불가(대피공간) */
const FREEZE="(()=>{const T=new Date(2026,10,26,10,0,0).getTime();const D=Date;class F extends D{constructor(...a){if(a.length)super(...a);else super(T);}static now(){return T;}}window.Date=F;window.alert=()=>{};window.confirm=()=>true;try{localStorage.clear()}catch(e){}})()";
const HELP=String.raw`window.__vis=e=>e&&e.getClientRects().length>0;
window.__set=(id,v)=>{const e=document.getElementById(id);if(e.type==='checkbox'){e.checked=!!v;e.dispatchEvent(new Event('change',{bubbles:true}));return;}e.value=String(v);e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}));};
window.__card=(t)=>{const h=[...document.querySelectorAll('.card-title')].find(e=>__vis(e)&&e.textContent.trim()===t);return h?h.closest('.card'):null;};
window.__ref=(i)=>[...document.querySelectorAll('#tab-reference .ref-block')][i]||null;
window.__find=(sel)=>{
 if(sel.startsWith('card:'))return __card(sel.slice(5));
 if(sel.startsWith('ref:'))return __ref(+sel.slice(4));
 if(sel.startsWith('wrap:')){const e=document.getElementById(sel.slice(5));return e?(e.closest('label')||e.parentElement):null;}
 if(sel.startsWith('a4tbl:')){return document.querySelectorAll('#a4Page table')[+sel.slice(6)]||null;}
 if(sel.startsWith('a4sub:')){return [...document.querySelectorAll('#a4Page .a4-sub')].filter(__vis)[+sel.slice(6)]||null;}
 if(sel.startsWith('itab:')){return [...document.querySelectorAll('.fml-itab')][+sel.slice(5)]||null;}
 if(sel.startsWith('egrow:')){return [...document.querySelectorAll('#egTbl tbody tr')].find(r=>r.cells[0].innerText.trim()===sel.slice(6))||null;}
 if(sel.startsWith('strow:')){return [...document.querySelectorAll('#stTbl tbody tr')].find(r=>r.cells[0].innerText.trim()===sel.slice(6))||null;}
 for(const s of sel.split(',')){const e=[...document.querySelectorAll(s)].find(__vis);if(e)return e;}return null;};
window.__rows=(from,to,u,a,r)=>{const o=[];for(let f=from;f<=to;f++){if(f===0)continue;o.push({fl:f,u,a,r});}return o;};
window.__B=()=>{ROWS=[...__rows(-2,-1,'parking',1800,0),{fl:1,u:'neigh1',a:1500,r:1200},...__rows(2,12,'office',1500,1200)];renderRows();
 __set('fireOn',1);__set('spOn',1);__set('noncombOn',1);__set('p8',4);__set('p16',0);__set('e1',1);
 __set('projectName','만민타워 신축공사');__set('client','(주)만민개발');__set('siteLoc','전북특별자치도 익산시 만민동 200');__set('siteRaw',4000);__set('bWall',1600);__set('evacFl',1);recalc();};
window.__C=()=>{ROWS=[{fl:-1,u:'parking',a:3000,r:0},...__rows(1,20,'apt',500,420)];renderRows();
 __set('spOn',1);__set('noncombOn',0);__set('aptTwo',1);__set('p8',3);__set('p16',0);__set('e1',1);
 __set('projectName','만민아파트 신축공사');__set('client','만민주택조합');__set('siteLoc','전북특별자치도 익산시 만민동 300');__set('siteRaw',4000);__set('bWall',600);recalc();};`;
const SHOTS=[
 {id:'s01_overview',tab:'area',clip:'viewport',m:[['.tab-bar-inner','작업 탭'],['.sum-bar-wrap','요약 스트립'],['#tab-area .law-strip','근거 안내'],['#tab-area .total-banner','결과 배너'],['card:사업 정보','사업 정보'],['#fab-group','오른쪽 아래 단추']]},
 {id:'s02_tabs',tab:'area',clip:'.app-header',union:'.tab-bar',m:[['.tb:nth-of-type(1)','개요 · 면적'],['.tb:nth-of-type(2)','피난 · 방화'],['.tb:nth-of-type(3)','승강기'],['.tb:nth-of-type(4)','검토서 미리보기'],['.tb:nth-of-type(5)','법적 근거'],['.tb-manual','매뉴얼'],['.hdr-right','근거 법령']]},
 {id:'s03_project',tab:'area',clip:'card:사업 정보',m:[['#projectName','사업명'],['#client','건축주'],['#siteLoc','위치'],['#structure','구조'],['#author','작성자'],['#reportDate','작성일']]},
 {id:'s04_cond',tab:'area',clip:'card:구조 · 설비 조건',m:[['wrap:fireOn','주요구조부 내화 · 불연'],['wrap:spOn','자동식 소화설비'],['wrap:noncombOn','실내 마감 불연']]},
 {id:'s05_site',tab:'area',clip:'card:대지 · 건축면적',m:[['#siteRaw','대지 수평투영면적'],['#setback','건축선 후퇴'],['#cityPlan','도시 · 군계획시설'],['#bWall','외벽 중심선 면적'],['#eavesList','처마 · 차양 돌출'],['#bExList','산입 제외 부분']]},
 {id:'s06_height',tab:'area',clip:'card:높이 · 층수',m:[['#h1','1층 층고'],['#hs','기준층 층고'],['wrap:hAuto','높이 자동 계산'],['#phA','옥탑 수평투영면적'],['#phF','옥탑 층수'],['#hInfo','높이 · 층수 결과']]},
 {id:'s07_floors',tab:'area',clip:'card:층별 용도 · 면적',m:[['#fl0','층'],['#u0','용도'],['#a0','바닥면적'],['#r0','거실면적'],['#bkFrom','일괄 추가']]},
 {id:'s08_balc',tab:'area',clip:'card:노대(발코니) 바닥면적',m:[]},
 {id:'s09_farex',tab:'area',clip:'card:용적률 산정용 연면적 제외',m:[['wrap:parkAux','지상 부속 주차 제외'],['#refuge','피난안전구역'],['#slopeRefuge','경사지붕 대피공간'],['#aInfo','용적률 산정 결과']]},
 {id:'s10_banner',tab:'area',clip:'.sum-bar-wrap',union:'#tab-area .total-banner',m:[['#sb-gfa','연면적'],['#sb-ratio','건폐율 · 용적률'],['#sb-st2','직통계단 2개소'],['#sb-el','승용'],['#sb-em','비상용'],['#banner-total','연면적'],['#banner-sub','건폐율 · 용적률']]},
 {id:'s11_egcond',tab:'egress',clip:'card:직통계단 조건',m:[['#evacFl','피난층'],['wrap:plant','지정 공장'],['#walkPlan','계획 보행거리'],['#diag','최대 대각선'],['#stairDist','출입구 간 거리']]},
 {id:'s12_stcond',tab:'egress',clip:'card:피난계단 · 특별피난계단 조건',m:[['wrap:comp200','5층 이상 200㎡ 구획'],['wrap:gallery','갓복도식']]},
 {id:'s13_relax',tab:'egress',clip:'card:아파트 대피공간 · 방화구획 완화',m:[['wrap:aptTwo','2개 이상 직통계단'],['#refShare','대피공간 설치 방식'],['#relaxList','적용 제외 · 완화']]},
 {id:'s14_egtbl',tab:'egress',clip:'card:직통계단 판정 (층별)',m:[['#egTbl','층별 판정'],['#egInfo','2개소 · 이격 거리']]},
 {id:'s15_stair',tab:'egress',clip:'card:피난계단 · 특별피난계단',m:[['#stTbl','피난계단 판정']]},
 {id:'s16_fc',tab:'egress',clip:'card:방화구획',m:[['#fcInfo','대상 여부'],['#fcTbl','층별 한도'],['#refInfo','대피공간']]},
 {id:'s17_elev',tab:'elev',clip:'card:승용승강기',m:[['wrap:ex89','영 제89조 6층 예외'],['#p8','8~15인승 계획'],['#p16','16인승 이상 계획'],['#elInfo','대상 · 필요 대수']]},
 {id:'s18_em',tab:'elev',clip:'card:비상용 승강기',m:[['wrap:ex90','영 제90조제1항 단서'],['#e1','계획 대수'],['wrap:ex9c','규칙 제9조제3호'],['#emInfo','대상 · 필요 대수']]},
 {id:'s19_a4',tab:'result',clip:'viewport',m:[['.mm-btn-print','인쇄 / PDF 저장'],['.mm-btn-jpg','JPG 저장'],['#a4Page','A4 검토서']]},
 {id:'s20_a4page',tab:'result',clip:'#a4Page',m:[['a4tbl:0','사업 개요'],['a4sub:0','1. 면적 · 높이 · 층수'],['a4sub:1','2. 직통계단'],['a4sub:2','3. 피난계단'],['a4sub:3','4. 방화구획 · 대피공간'],['a4sub:4','5. 승강기'],['a4sub:5','유의사항'],['a4sub:6','적용 법령']]},
 {id:'s21_reference',tab:'reference',clip:'ref:0',union:'ref:2',m:[['ref:0','면적 · 높이 · 층수'],['ref:1','피난 · 방화'],['ref:2','승강기']]},
 {id:'s22_help_howto',tab:'area',pre:"openModal()",wait:1500,fixed:true,clip:'#fmlBox',m:[['itab:0','이용방법'],['itab:1','판정 구조'],['itab:2','핵심 주의사항']]},
 {id:'s23_help_method',tab:null,pre:"document.querySelectorAll('.fml-itab')[1].click();document.querySelector('.fml-bd').scrollTop=0",wait:1500,fixed:true,clip:'#fmlBox',m:[]},
 {id:'s24_help_caution',tab:null,pre:"document.querySelectorAll('.fml-itab')[2].click();document.querySelector('.fml-bd').scrollTop=0",wait:1500,fixed:true,post:"closeModal()",clip:'#fmlBox',m:[]},
 {id:'s25_varB_area',tab:'area',pre:"__B()",clip:'viewport',m:[['.sum-bar-wrap','요약 스트립'],['#tab-area .total-banner','결과 배너']]},
 {id:'s26_varB_stair',tab:'egress',clip:'card:피난계단 · 특별피난계단',m:[['strow:지상 12층','특별피난계단(11층 이상)'],['strow:지상 5층','피난계단(5층 이상)'],['strow:지하 2층','피난계단(지하 2층)']]},
 {id:'s27_varB_fc',tab:'egress',clip:'card:방화구획',m:[['#fcTbl','자동식 소화설비 · 불연 마감 한도']]},
 {id:'s28_varB_em',tab:'elev',clip:'card:비상용 승강기',m:[['#emInfo','31m 넘는 층 · 필요 대수']]},
 {id:'s29_varB_elev',tab:'elev',clip:'card:승용승강기',m:[['#elInfo','6층 이상 거실 · 필요 대수']]},
 {id:'s30_varC_eg',tab:'egress',pre:"__C()",clip:'card:직통계단 판정 (층별)',m:[['egrow:지상 16층','16층 이상 40m'],['egrow:지상 15층','15층 이하 50m']]},
 {id:'s31_varC_stair',tab:'egress',clip:'card:피난계단 · 특별피난계단',m:[['strow:지상 16층','공동주택 16층 이상 특별피난'],['strow:지상 15층','15층 피난계단']]},
 {id:'s32_varC_fc',tab:'egress',clip:'card:방화구획',m:[['#refInfo','아파트 대피공간']]},
 {id:'s33_neg',tab:'area',pre:"ROWS=[{fl:-1,u:'parking',a:600,r:0},{fl:0,u:'office',a:500,r:430},{fl:2,u:'office',a:-100,r:430},{fl:3,u:'office',a:500,r:600}];renderRows();recalc();window.scrollTo(0,0)",clip:'#inWarn',m:[]},
];
(async()=>{
 const s=await server(repo,PORT);const b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:VW,height:VH},deviceScaleFactor:DSF,serviceWorkers:'block'});await setup(ctx);
 const pg=await ctx.newPage();await MMC.init(pg);const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.addInitScript(FREEZE);
 await pg.goto(`http://127.0.0.1:${PORT}/index.html`);await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(3000);
 await pg.addStyleTag({content:'#toast,.toast,.mm-toast{display:none!important}'});
 await pg.evaluate(HELP);
 const readEx=()=>pg.evaluate(()=>{const q=id=>((document.getElementById(id)||{}).innerText||'').replace(/\s+/g,' ').trim();const s=window._s||{};const R=s.R||{};const A=R.A||{},E=R.E||{},L=R.L||{};
  return {banner:q('banner-total'),desc:q('banner-desc'),sub:q('banner-sub'),strip:['gfa','ratio','st2','el','em'].map(k=>q('sb-'+k)),rows:ROWS,
   A:{site:A.site,bldg:A.bldg,gfa:A.gfa,farGfa:A.farGfa,bcr:A.bcr,far:A.far,h0:A.h0,height:A.height,floors:A.floors,minF:A.minF,maxF:A.maxF,under:A.under,parkAbove:A.parkAbove},
   E:{need2:E.need2,out:(E.out||[]).map(o=>({fl:o.fl,R:o.R,st:o.st,walk:o.walk,evac:o.evac,hits:(o.hits||[]).map(h=>h.h+' '+h.t)})),st:(E.st||[]).map(x=>({fl:x.fl,A:x.A,k:x.k,add:x.add,why:x.why})),fcTarget:E.fcTarget,fc:(E.fc||[]).map(c=>({fl:c.fl,A:c.A,lim:c.lim,n:c.n})),refuge:E.refuge||null},
   L:{elev:L.elev?{target:L.elev.target,need:L.elev.need,plan:L.elev.plan,ok:L.elev.ok,g:L.elev.g,how:L.elev.how}:null,em:L.em?{hi:L.em.hi,unk:!!L.em.unk,need:L.em.need,needRaw:L.em.needRaw,maxA:L.em.maxA,over:L.em.over,ex:L.em.ex,plan:L.em.plan,ok:L.em.ok}:null},
   W:R.W||[],nw:s.nw||[],info:{eg:q('egInfo'),el:q('elInfo'),em:q('emInfo'),fc:q('fcInfo'),ref:q('refInfo'),h:q('hInfo'),a:q('aInfo'),warn:q('inWarn')}};});
 const ex={A:await readEx()};const meta={};
 for(const S of SHOTS){await MMC.set(pg,S.cover!==false);
  if(S.tab){await pg.evaluate(t=>{switchTab(t);window.scrollTo(0,0);},S.tab);await pg.waitForTimeout(600);}
  if(S.pre){try{await pg.evaluate(S.pre);}catch(e){errs.push(S.id+' pre '+e.message);}}
  await pg.waitForTimeout(S.wait||700);
  if(S.id==='s25_varB_area')ex.B=await readEx();
  if(S.id==='s30_varC_eg')ex.C=await readEx();
  if(S.id==='s33_neg')ex.NEG=await readEx();
  if(S.id==='s20_a4page')ex.A_a4=await pg.evaluate(()=>[...document.querySelectorAll('#a4Page table tr')].map(r=>r.innerText.replace(/\s+/g,' ').trim()));
  const info=await pg.evaluate(({S,VW,VH})=>{
   const abs=e=>{const r=e.getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height};};
   let clip;
   if(S.clip==='viewport'){clip={x:0,y:scrollY,width:VW,height:VH};}
   else{const el=__find(S.clip);if(!el)return {err:'clip '+S.clip};if(!S.fixed)el.scrollIntoView({block:'start'});const a=abs(el);clip={x:a.x,y:a.y,width:a.w,height:a.h};
     if(S.union){const e2=__find(S.union);if(e2){const a2=abs(e2);const x0=Math.min(clip.x,a2.x),y0=Math.min(clip.y,a2.y),x1=Math.max(clip.x+clip.width,a2.x+a2.w),y1=Math.max(clip.y+clip.height,a2.y+a2.h);clip={x:x0,y:y0,width:x1-x0,height:y1-y0};}}}
   const marks=[];(S.m||[]).forEach(([sel,label],i)=>{const e=__find(sel);if(!e){marks.push({n:i+1,label,miss:sel});return;}const a=abs(e);
     marks.push({n:i+1,label,x:+((a.x-clip.x)/clip.width*100).toFixed(2),y:+((a.y-clip.y)/clip.height*100).toFixed(2),w:+(a.w/clip.width*100).toFixed(2),h:+(Math.min(a.h,clip.y+clip.height-a.y)/clip.height*100).toFixed(2)});});
   return {clip,marks};},{S,VW,VH});
  if(info.err){errs.push(S.id+' '+info.err);continue;}
  const c=info.clip;const cl={x:Math.max(0,c.x),y:Math.max(0,c.y),width:Math.min(c.width,VW),height:c.height};
  if(S.clip==='viewport'){await pg.screenshot({path:path.join(out,S.id+'.png'),clip:{x:0,y:0,width:VW,height:VH}});}
  else if(S.fixed){const sx=await pg.evaluate(()=>scrollX),sy=await pg.evaluate(()=>scrollY);await pg.screenshot({path:path.join(out,S.id+'.png'),clip:{x:c.x-sx,y:c.y-sy,width:c.width,height:Math.min(c.height,VH)}});}
  else{await pg.screenshot({path:path.join(out,S.id+'.png'),clip:cl,fullPage:true});}
  meta[S.id]={w:Math.round(cl.width),h:Math.round(cl.height),marks:info.marks};
  if(S.post){try{await pg.evaluate(S.post);}catch(e){errs.push(S.id+' post '+e.message);}await pg.waitForTimeout(500);}
 }
 if(!process.env.MM_NOMOBILE){
 const mctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block',isMobile:true,hasTouch:true});await setup(mctx);
 const mp=await mctx.newPage();await MMC.init(mp);await mp.addInitScript(FREEZE);
 await mp.goto(`http://127.0.0.1:${PORT}/index.html`);await mp.waitForTimeout(3000);
 await mp.screenshot({path:path.join(out,'s34_mobile_main.png')});meta['s34_mobile_main']={w:390,h:844,marks:[]};
 await mp.evaluate(()=>{const h=[...document.querySelectorAll('.card-title')].find(e=>e.textContent.trim()==='층별 용도 · 면적').closest('.card');window.scrollTo(0,h.getBoundingClientRect().top+scrollY-120);});await mp.waitForTimeout(600);
 await mp.screenshot({path:path.join(out,'s35_mobile_input.png')});meta['s35_mobile_input']={w:390,h:844,marks:[]};
 await mp.evaluate(()=>{switchTab('result');window.scrollTo(0,0);});await mp.waitForTimeout(900);
 await mp.screenshot({path:path.join(out,'s36_mobile_a4.png')});meta['s36_mobile_a4']={w:390,h:844,marks:[]};
 }
 fs.writeFileSync(path.join(out,'_marks.json'),JSON.stringify(meta,null,1));fs.writeFileSync(path.join(out,'_example.json'),JSON.stringify(ex,null,1));
 const miss=[];Object.entries(meta).forEach(([k,v])=>v.marks.forEach(m=>{if(m.miss)miss.push(k+':'+m.miss);else if(m.x<0||m.y<0||m.x+m.w>100.5||m.y+m.h>100.5)miss.push(k+':OUT '+m.label+' '+m.x+','+m.y+','+m.w+','+m.h);}));
 console.log(JSON.stringify({A:{banner:ex.A.banner,strip:ex.A.strip},B:ex.B&&{banner:ex.B.banner,strip:ex.B.strip,em:ex.B.L.em,el:ex.B.L.elev},C:ex.C&&{banner:ex.C.banner,strip:ex.C.strip},NEG:ex.NEG&&ex.NEG.info.warn,sizes:Object.fromEntries(Object.entries(meta).map(([k,v])=>[k,v.w+'x'+v.h])),miss,errs:errs.slice(0,15)},null,1));
 await b.close();s.close();
})();
