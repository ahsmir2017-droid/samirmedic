const T = DB.t;
document.querySelectorAll('img.me').forEach(i=>i.src=document.getElementById('heroImg').src);
/* ---------- helpers ---------- */
const norm = s => (s||'').toString().toLowerCase()
  .replace(/[ً-ٰٟـ]/g,'')
  .replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
  .replace(/[()\-_,.،/]/g,' ').replace(/\s+/g,' ').trim().replace(/(^| )شارع(?= |$)/g,'$1ش');
const esc = s => (s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = id => document.getElementById(id);
const has = (f,k) => { if(k.length>=4 || /^\d+$/.test(k)) return f.includes(k); const p=' '+f; return p.includes(' '+k)||p.includes(' ال'+k)||p.includes(' وال'+k)||p.includes(' بال'+k); };

/* ---------- rows ---------- */
const R = DB.r.map((r,i)=>{
  const o={i,name:r[0],type:T.type[r[1]],svc:T.svc[r[2]],spec:T.spec[r[3]],addr:r[4],area:T.area[r[5]],gov:T.gov[r[6]],
    tel:r[7],mail:r[8],specEn:T.specEn[r[9]],areaEn:T.areaEn[r[10]],govEn:T.govEn[r[11]],nameEn:r[12],main:r[13]};
  o.nSpec = norm(o.spec+' '+o.type+' '+o.specEn+' '+o.svc);
  o.nPlace = norm(o.area+' '+o.areaEn+' '+o.gov+' '+o.govEn+' '+o.addr);
  o.nName = norm(o.name+' '+o.nameEn);
  o.nAll = o.nName+' '+o.nSpec+' '+o.nPlace;
  o.multi = /متعدد|multidisciplinary/i.test(o.spec+o.specEn) || o.type==='مستشفيات' && /متعدد|مستشفيات/.test(o.spec);
  return o;
});

/* ---------- disease → specialty map ---------- */
const DISEASES = [
 ['السكر / السكري','سكر سكري diabetes انسولين غدد','غدد|سكر|باطنه'],
 ['الغدة الدرقية','غده درقيه درقية thyroid هرمونات','غدد|باطنه'],
 ['ضغط الدم','ضغط hypertension','قلب|باطنه'],
 ['أمراض القلب','قلب ذبحه جلطه قلبيه قسطره صمامات خفقان heart cardio','قلب'],
 ['جلطات / دوالي الساقين','دوالي جلطه الساق اوعيه varicose','دوالي|اوعيه'],
 ['الربو / حساسية الصدر','ربو حساسيه صدر كحه سعال ضيق تنفس asthma chest','صدر|صدريه'],
 ['تسوس / ألم الأسنان','اسنان سنه ضرس تسوس لثه تقويم زراعه dental teeth','اسنان'],
 ['ضعف النظر / المياه البيضاء','عين عيون نظر مياه بيضاء زرقاء جلوكوما ليزك قرنيه شبكيه eye','عيون'],
 ['نظارات وعدسات','نظاره نظارات عدسات لاصقه optics','بصريات'],
 ['خشونة / كسور / غضروف','عظام كسر كسور خشونه غضروف انزلاق ركبه مفاصل عمود فقري ظهر رقبه ortho','عظام|عمود فقري|علاج طبيعي'],
 ['إصابات الملاعب / تأهيل','علاج طبيعي تأهيل اصابه ملاعب شد عضلي physio','علاج طبيعي|اصابات'],
 ['حصوات الكلى / المسالك','كلى كليه حصوات حصوه مسالك بروستاتا مثانه urology kidney','كلى|مسالك'],
 ['الفشل الكلوي / الغسيل','غسيل كلوي فشل dialysis','غسيل|كلى'],
 ['الأمراض الجلدية','جلد جلديه حب شباب اكزيما صدفيه حساسيه جلد شعر تساقط derma','جلديه'],
 ['الحمل والولادة','حمل ولاده نسا نساء توليد تأخر انجاب رحم gyne','نسا|توليد'],
 ['أمراض الأطفال','طفل اطفال رضيع حديثي الولاده تطعيم pediatric','اطفال'],
 ['الصداع / الصرع / الأعصاب','صداع صرع تشنجات اعصاب مخ جلطه دماغيه شلل تنميل نوم شخير neuro','مخ|اعصاب'],
 ['القلق / الاكتئاب','نفسي اكتئاب قلق توتر psych','نفسي'],
 ['اللوز / الجيوب الأنفية / السمع','لوز لوزتين جيوب انفيه اذن انف حنجره سمع طنين زور ent','انف|اذن'],
 ['المعدة / القولون / الكبد','معده قولون كبد مرارة مراره هضم حموضه قرحه بواسير مناظير gastro liver','هضمي|كبد|مناظير|باطنه'],
 ['الأورام','ورم اورام سرطان كيماوي oncology','اورام'],
 ['الفتق / الزائدة / عمليات','فتق زائده عمليه جراحه surgery','جراح'],
 ['الأنيميا / تحاليل الدم','انيميا فقر دم تحاليل تحليل صوره دم فيتامين lab','تحاليل'],
 ['أشعة / سونار / رنين','اشعه سونار رنين مقطعيه سينيه ماموجرام xray scan','اشعه|scan|radiology'],
 ['الأدوية / الصيدلية','دواء ادويه علاج صيدليه pharmacy','صيدليه'],
 ['أمراض الذكورة','ذكوره عقم رجال تناسليه','ذكوري|تناسليه|مسالك'],
].map(([label,kw,tg])=>({label,kw:norm(kw).split(' '),tg:tg.split('|').map(norm)}));

function matchDiseases(q){
  const nq=norm(q); if(!nq) return [];
  const toks=nq.split(' ');
  return DISEASES.filter(d=> norm(d.label).includes(nq) || toks.some(t=>t.length>1 && d.kw.some(k=>k.startsWith(t)||(k.length>2&&t.startsWith(k)))));
}

/* ---------- lookups ---------- */
const count = (arr,key)=>arr.reduce((m,o)=>(m[o[key]]=(m[o[key]]||0)+1,m),{});
const govCount = count(R,'gov'), typeCount = count(R,'type'), specCount=count(R,'spec');
const govs = Object.keys(govCount).sort((a,b)=>govCount[b]-govCount[a]);
const areasByGov = {}; R.forEach(o=>{(areasByGov[o.gov]=areasByGov[o.gov]||{})[o.area]=(areasByGov[o.gov][o.area]||0)+1});
const allAreas = []; Object.entries(areasByGov).forEach(([g,a])=>Object.entries(a).forEach(([ar,c])=>allAreas.push({g,ar,c,n:norm(ar)})));
const specs = Object.keys(specCount).filter(Boolean).map(s=>({s,c:specCount[s],n:norm(s)}));

const ICON = {'صيدليات':'💊','معامل التحاليل':'🧪','مستشفيات':'🏥','مراكز الأسنان':'🦷','مراكز البصريات':'👓','مراكز علاج طبيعي':'🦵','مراكز الأشعة':'☢️','هيئة أطباء':'👨‍⚕️','مجمع عيادات':'🏢','مراكز طبية متخصصة':'🩺','مراكز الأشعة والتحاليل':'🔬','مورد أجهزة طبية':'🦻'};

/* ---------- build UI ---------- */
$('stats').innerHTML = [[R.length,'مقدم خدمة'],[govs.length,'محافظة'],[allAreas.length,'منطقة'],[specs.length,'تخصص']]
  .map(([n,l])=>`<div class="stat"><b>${n.toLocaleString('ar-EG')}</b><span>${l}</span></div>`).join('');
$('gov').innerHTML = '<option value="">كل المحافظات</option>'+govs.map(g=>`<option value="${esc(g)}">${esc(g)} (${govCount[g]})</option>`).join('');
$('type').innerHTML = '<option value="">كل الأنواع</option>'+Object.keys(typeCount).sort((a,b)=>typeCount[b]-typeCount[a]).map(t=>`<option value="${esc(t)}">${ICON[t]||''} ${esc(t)} (${typeCount[t]})</option>`).join('');
function fillAreas(){
  const g=$('gov').value, src = g? Object.entries(areasByGov[g]) : allAreas.map(a=>[a.ar,a.c]);
  const merged={}; src.forEach(([a,c])=>merged[a]=(merged[a]||0)+c);
  $('area').innerHTML='<option value="">كل المناطق</option>'+Object.keys(merged).sort((a,b)=>a.localeCompare(b,'ar')).map(a=>`<option value="${esc(a)}">${esc(a)} (${merged[a]})</option>`).join('');
}
fillAreas();
$('cond').innerHTML='<option value="">كل التخصصات والأمراض</option>'
  +'<optgroup label="🤒 الأمراض">'+DISEASES.map((d,i)=>`<option value="d:${i}">${esc(d.label)}</option>`).join('')+'</optgroup>'
  +'<optgroup label="🩺 التخصصات الطبية">'+specs.slice().sort((a,b)=>b.c-a.c).map(s=>`<option value="s:${esc(s.s)}">${esc(s.s)} (${s.c})</option>`).join('')+'</optgroup>';
function condInfo(){
  const v=$('cond').value; if(!v) return null;
  if(v[0]==='d'){const d=DISEASES[+v.slice(2)];return {label:d.label,test:o=>d.tg.some(k=>o.nSpec.includes(k))?1:(o.multi?2:0)}}
  const s=v.slice(2);return {label:s,test:o=>o.spec===s?1:0};
}
$('cats').innerHTML = Object.keys(typeCount).filter(t=>typeCount[t]>1).sort((a,b)=>typeCount[b]-typeCount[a])
  .map(t=>`<div class="cat" data-t="${esc(t)}"><div class="e">${ICON[t]||'🩺'}</div><b>${esc(t)}</b><small>${typeCount[t]} مقدم خدمة</small></div>`).join('');
$('govs').innerHTML = govs.map(g=>`<div class="gov" data-g="${esc(g)}">${esc(g)}<small>${govCount[g]}</small></div>`).join('');
['سكر','قلب','أسنان','عيون','خشونة الركبة','حصوات الكلى','أطفال','حساسية صدر','تحاليل','مدينة نصر','المعادي','سموحة']
  .forEach(w=>{const b=document.createElement('button');b.className='chip';b.textContent=w;b.onclick=()=>{$('q').value=w;setMode(/مدينة|المعادي|سموحة/.test(w)?'place':'all');run(true)};$('quick').appendChild(b)});

/* ---------- state ---------- */
let mode='all', results=[], shown=0, PAGE=24;
function setMode(m){mode=m;document.querySelectorAll('.mode').forEach(b=>b.classList.toggle('on',b.dataset.m===m));
  $('q').placeholder={all:'مثال: سكر، قلب، أسنان، مدينة نصر، اسم مستشفى…',disease:'اكتب اسم المرض: سكر، ضغط، ربو، حصوات…',spec:'اكتب التخصص: عظام، باطنة، جلدية، أطفال…',place:'اكتب المنطقة أو العنوان: المهندسين، شارع فيصل…'}[m];}
document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>{setMode(b.dataset.m);$('q').focus();if($('q').value)run()});

/* ---------- search ---------- */
function run(scroll){
  hideSug();
  const q=$('q').value.trim(), nq=norm(q), toks=nq?nq.split(' ').filter(Boolean):[];
  const g=$('gov').value, a=$('area').value, t=$('type').value, withMulti=$('multi').checked, ci=condInfo();
  $('clear').style.display=q?'block':'none';
  if(!q && !g && !a && !t && !ci){ $('results').style.display='none'; $('browse').style.display=''; return; }
  let dz=[], targets=[];
  if(q && (mode==='disease'||mode==='all')){ dz=matchDiseases(q); dz.forEach(d=>targets.push(...d.tg)); }
  const base = R.filter(o=>(!g||o.gov===g)&&(!a||o.area===a)&&(!t||o.type===t));
  let direct=[], viaDisease=[], multi=[];
  if(!q){ direct=base; }
  else base.forEach(o=>{
    let hit=false;
    if(mode==='spec') hit=toks.every(k=>has(o.nSpec,k));
    else if(mode==='place') hit=toks.every(k=>has(o.nPlace,k));
    else if(mode==='all') hit=toks.every(k=>has(o.nAll,k));
    if(hit){direct.push(o);return}
    if(targets.length && targets.some(k=>o.nSpec.includes(k))){viaDisease.push(o);return}
    if(withMulti && (mode==='disease'||mode==='spec'||(mode==='all'&&dz.length)) && o.multi) multi.push(o);
  });
  const sorter=(x,y)=>(y.main===1)-(x.main===1);
  results=[...direct.sort(sorter),...viaDisease.sort(sorter),...multi].map((o,k)=>(o._via=k<direct.length?'':(k<direct.length+viaDisease.length?'d':'m'),o));
  if(ci){ const sc=new Map(); results.forEach(o=>sc.set(o,ci.test(o)));
    results=results.filter(o=>sc.get(o)===1||(sc.get(o)===2&&withMulti));
    results.sort((x,y)=>sc.get(x)-sc.get(y)); results.forEach(o=>{if(sc.get(o)===2)o._via='m'}); }
  // notice
  const n=$('notice');
  if(dz.length){n.style.display='block';n.innerHTML=`🔎 تم ربط بحثك <b>«${esc(q)}»</b> بـ: `+dz.map(d=>`<span class="tag">${esc(d.label)}</span>`).join('')+` — وتم عرض التخصصات المناسبة${withMulti?' ثم المستشفيات متعددة التخصصات':''}.`}
  else if(mode==='disease' && q){n.style.display='block';n.innerHTML='لم نتعرف على المرض بدقة — جرّب كلمة أبسط مثل: سكر، ضغط، قلب، كلى، عظام، جلدية… أو ابحث بالتخصص.'}
  else n.style.display='none';
  if(ci){n.style.display='block';n.innerHTML=(dz.length?n.innerHTML+'<br>':'')+`🩺 فلتر التخصص / المرض: <span class="tag">${esc(ci.label)}</span>`+($('cond').value[0]==='d'&&withMulti?' — مع المستشفيات متعددة التخصصات في آخر النتائج':'')}
  $('multiWrap').style.display = (q && mode!=='place') || (ci && $('cond').value[0]==='d') ? '' : 'none';
  const where=[a,g].filter(Boolean).join(' – ');
  const qLabel=[q,ci&&ci.label].filter(Boolean).join(' + ');
  $('resTitle').innerHTML=`<em>${results.length.toLocaleString('ar-EG')}</em> نتيجة ${qLabel?`لـ «${esc(qLabel)}»`:''} ${where?`في ${esc(where)}`:''}`;
  $('grid').innerHTML=''; shown=0; renderMore();
  $('results').style.display=''; $('browse').style.display='none';
  if(scroll) $('results').scrollIntoView({behavior:'smooth',block:'start'});
}
const svgPin='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const svgTel='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"/></svg>';
const svgSvc='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg>';
const svgMail='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
function phones(t){return (t||'').split(/\s*[-\/,،]\s*|\s+/).map(x=>x.replace(/[^\d+]/g,'')).filter(x=>x.length>=5)}
function card(o){
  const ps=phones(o.tel).slice(0,3);
  const mq=encodeURIComponent([o.name,o.addr,o.area,o.gov].join(' '));
  return `<article class="card">
    <div class="card-top"><div class="type-ic">${ICON[o.type]||'🩺'}</div><div>
      <h4>${esc(o.name)}</h4>
      <div class="badges"><span class="badge">${esc(o.type)}</span>${o.spec?`<span class="badge spec">${esc(o.spec)}</span>`:''}${o._via==='m'?'<span class="badge multi">متعدد التخصصات</span>':''}${o.main===1?'<span class="badge main">الفرع الرئيسي</span>':''}</div>
    </div></div>
    <div class="row loc">${svgPin}<div><b>${esc(o.area)} – ${esc(o.gov)}</b><br>${esc(o.addr)}</div></div>
    ${o.svc?`<div class="row">${svgSvc}<div>${esc(o.svc)}</div></div>`:''}
    ${o.mail?`<div class="row">${svgMail}<div style="direction:ltr;text-align:right;word-break:break-all"><a href="mailto:${esc(o.mail)}">${esc(o.mail)}</a></div></div>`:''}
    <div class="card-actions">
      ${ps.map(p=>`<button class="btn call" data-tel="${p}" title="اضغط لنسخ الرقم">${svgTel}<span>${p}</span></button>`).join('')}
      <a class="btn map" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${mq}">${svgPin} الخريطة</a>
      <button class="btn copy" data-i="${o.i}">📋 نسخ البيانات</button>
    </div></article>`;
}
function renderMore(){
  if(!results.length){$('grid').innerHTML=`<div class="empty" style="grid-column:1/-1"><div class="big">🔍</div><h4>مفيش نتائج مطابقة</h4><p>جرّب كلمة أبسط، أو غيّر نوع البحث، أو اختار «كل المحافظات».</p></div>`;$('more').style.display='none';return}
  $('grid').insertAdjacentHTML('beforeend',results.slice(shown,shown+PAGE).map(card).join(''));
  shown=Math.min(shown+PAGE,results.length);
  $('more').style.display=shown<results.length?'':'none';
  $('more').textContent=`عرض المزيد (${(results.length-shown).toLocaleString('ar-EG')} متبقي)`;
}
$('more').onclick=renderMore;
function copyText(txt){
  if(navigator.clipboard&&window.isSecureContext) return navigator.clipboard.writeText(txt);
  return new Promise((res,rej)=>{const ta=document.createElement('textarea');ta.value=txt;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();
    try{document.execCommand('copy')?res():rej()}catch(e){rej(e)}finally{ta.remove()}});
}
$('grid').addEventListener('click',e=>{const p=e.target.closest('.call');if(!p)return;const n=p.dataset.tel,s=p.querySelector('span');
  copyText(n).then(()=>{toast('تم نسخ الرقم '+n+' ✅');p.classList.add('copied');s.textContent='تم النسخ ✓';setTimeout(()=>{p.classList.remove('copied');s.textContent=n},1500)}).catch(()=>toast('تعذّر النسخ'))});
$('wx').onclick=()=>{$('welcome').classList.add('hide');setTimeout(()=>$('welcome').remove(),400)};
$('grid').addEventListener('click',e=>{const b=e.target.closest('.copy');if(!b)return;const o=R[b.dataset.i];
  const txt=`${o.name}\n${o.type} - ${o.spec}\n${o.addr}، ${o.area}، ${o.gov}\nتليفون: ${o.tel}`;
  copyText(txt).then(()=>toast('تم نسخ البيانات ✅')).catch(()=>toast('تعذّر النسخ'))});
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1800)}

/* ---------- suggestions ---------- */
let sugItems=[], sugIdx=-1;
function suggest(){
  const nq=norm($('q').value); if(nq.length<2){hideSug();return}
  const out=[];
  if(mode==='all'||mode==='disease') matchDiseases($('q').value).slice(0,4).forEach(d=>out.push({k:'d',label:d.label,sub:'مرض ← '+d.tg.slice(0,2).join(' / '),val:d.label.split('/')[0].trim()}));
  if(mode==='all'||mode==='spec') specs.filter(s=>s.n.includes(nq)).sort((a,b)=>b.c-a.c).slice(0,4).forEach(s=>out.push({k:'s',label:s.s,sub:s.c+' مقدم خدمة',val:s.s}));
  if(mode==='all'||mode==='place') allAreas.filter(a=>a.n.includes(nq)).sort((a,b)=>b.c-a.c).slice(0,5).forEach(a=>out.push({k:'p',label:a.ar,sub:a.g+' • '+a.c,val:a.ar,g:a.g}));
  sugItems=out; sugIdx=-1;
  if(!out.length){hideSug();return}
  $('suggest').innerHTML=out.map((s,i)=>`<div class="sg" data-i="${i}"><div class="ic ${s.k}">${{d:'🤒',s:'🩺',p:'📍'}[s.k]}</div><b>${esc(s.label)}</b><small>${esc(s.sub)}</small></div>`).join('');
  $('suggest').classList.add('show');
}
function hideSug(){$('suggest').classList.remove('show')}
function pick(s){
  if(s.k==='p'){ $('gov').value=s.g; fillAreas(); $('area').value=s.label; $('q').value=''; setMode('place'); }
  else { $('q').value=s.val; setMode(s.k==='d'?'disease':'spec'); }
  run(true);
}
$('suggest').addEventListener('mousedown',e=>{const el=e.target.closest('.sg');if(el){e.preventDefault();pick(sugItems[el.dataset.i])}});
let tm;
$('q').addEventListener('input',()=>{suggest();clearTimeout(tm);tm=setTimeout(()=>run(false),260)});
$('q').addEventListener('keydown',e=>{
  const els=[...document.querySelectorAll('.sg')];
  if(e.key==='ArrowDown'&&els.length){e.preventDefault();sugIdx=(sugIdx+1)%els.length}
  else if(e.key==='ArrowUp'&&els.length){e.preventDefault();sugIdx=(sugIdx-1+els.length)%els.length}
  else if(e.key==='Enter'){e.preventDefault(); if(sugIdx>=0&&$('suggest').classList.contains('show')) pick(sugItems[sugIdx]); else run(true); return}
  else if(e.key==='Escape'){hideSug();return}
  els.forEach((el,i)=>el.classList.toggle('act',i===sugIdx));
});
$('q').addEventListener('blur',()=>setTimeout(hideSug,150));
$('go').onclick=()=>run(true);
$('clear').onclick=()=>{$('q').value='';$('q').focus();run()};
$('gov').onchange=()=>{fillAreas();run()};
$('area').onchange=()=>run();
$('cond').onchange=()=>run(true);
$('type').onchange=()=>run();
$('multi').onchange=()=>run();
$('cats').onclick=e=>{const c=e.target.closest('.cat');if(!c)return;$('type').value=c.dataset.t;run(true)};
$('govs').onclick=e=>{const c=e.target.closest('.gov');if(!c)return;$('gov').value=c.dataset.g;fillAreas();run(true)};
window.addEventListener('scroll',()=>$('toTop').classList.toggle('show',scrollY>600));
$('toTop').onclick=()=>scrollTo({top:0,behavior:'smooth'});
