/* Fabrika masasi: bin/desk'in verdigi /api/state'i gosterir, sahibin aksiyonlarini POST eder.
   Ajan metni veridir: ekrana yalnizca esc() ve txt() uzerinden girer. */
const PH=['tasarım','kod','test','ci','cd'],MK={ok:'✓',cur:'▶',warn:'!',fail:'✕',na:'·'},KIND={BILGI:'BİLGİ',HATA:'HATA',ONAY:'ONAY',OZET:'ÖZET'};
const $=s=>document.querySelector(s),tr=n=>String(n).replace('.',','),lg=(t,c='')=>`<span class="lg ${c}">${t}</span>`;
const esc=t=>String(t??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const sc=`<i class="sc" style="left:6px;top:6px"></i><i class="sc" style="right:6px;top:6px;--r:70deg"></i><i class="sc" style="left:6px;bottom:6px;--r:110deg"></i><i class="sc" style="right:6px;bottom:6px;--r:10deg"></i>`;
const hhmm=iso=>(iso||'').slice(11,16);
const ago=iso=>{const m=Math.max(0,Math.round((Date.now()-new Date(iso))/60000));return m<1?'şimdi':m<60?m+' dk':m<1440?Math.round(m/60)+' sa':Math.round(m/1440)+' gün';};
const tone=t=>['hot','wht','dim'].includes(t)?t:'';
let ST={projects:[],decisions:[],messages:[],counters:{},owner:''},P=[],D=[],MSG=[],NOW=null,SEL=null,SIG={},LASTID=null,NM='new',RM='gh',RV='public',AG='on',slugTouched=false,GHI=null,GHT=0;

/* ---- veri ---- */
const bySlug=s=>P.find(p=>p.slug===s);
function adopt(st){ST=st;D=st.decisions;
 P=st.projects.map((p,i)=>({...p,i,no:String(i+1).padStart(2,'0'),g:D.filter(d=>d.slug===p.slug).length,evst:p.ev?(p.ev.exit?'fail':'ok'):'na',evAge:p.ev?ago(p.ev.at):'yok',
  min:p.agent.since?Math.max(0,Math.round((Date.now()-new Date(p.agent.since))/60000)):0}));
 MSG=[summary(),...st.messages.filter(m=>m.kind!=='SEN').map(m=>({...m,k:KIND[m.kind]||'BİLGİ',t:m.title}))];}
const agentTxt=p=>p.busy?`${p.busy} sürüyor`:p.agent.state==='fail'?'takıldı':p.g>0?`onay bekliyor · ${p.g}`:p.agent.state==='run'?`çalışıyor · ${p.min} dk`:'kapalı';
const agentSt=p=>p.agent.state==='fail'?'fail':p.g>0?'warn':p.agent.state==='run'||p.busy?'ok':'na';
const curPh=p=>p.ph.findIndex(s=>s!=='ok'&&s!=='na');
const relNote=p=>!p.rel?'WordPress.org\'da kayıt yok':p.rel.ver==='warn'?`WordPress.org'da ${p.rel.listed}, burada ${p.v}`:p.rel.wpst==='fail'?`tested up to ${p.rel.wp}, eski`:p.rel.sup?`${p.rel.sup} yanıtsız destek`:p.rel.wpst==='warn'?`tested up to ${p.rel.wp}, bir sürüm geride`:'sorun yok';
const issues=p=>[...p.kit.map(k=>'kit: '+k),...(p.evst==='fail'?[`son kanıt başarısız: ${p.ev.command}`]:[]),...(p.rel&&relNote(p)!=='sorun yok'?[relNote(p)]:[]),...(p.rel&&/not released/.test(p.version_text||'')?[`status.md "not released" diyor, WordPress.org'da ${p.rel.listed} yayında`]:[]),...(p.agent.state==='fail'?['ajan takıldı: '+(p.agent.error||'')]:[])];

/* ---- grafikler ---- */
const G={
 bars:r=>`<div class="g-bars">${r.map(x=>`<span>${esc(x[0])}</span><i class="${tone(x[3])}" style="--v:${Math.max(0,Math.min(1,+x[1]||0))}"></i><b class="${tone(x[3])}">${esc(x[2])}</b>`).join('')}</div>`,
 stack:p=>`<div class="g-stack">${p.filter(x=>x[0]>0).map(x=>`<i class="${tone(x[1])}" style="flex:${+x[0]}">${+x[0]} ${esc(x[2])}</i>`).join('')}</div>`,
 spark:(v,l,r)=>{v=v.map(Number).filter(isFinite);if(v.length<2)return'';const mx=Math.max(...v)||1,w=300,h=72,pts=v.map((y,i)=>`${(i/(v.length-1)*w).toFixed(1)},${(h-4-y/mx*(h-12)).toFixed(1)}`).join(' ');return`<figure class="g-fig"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path class="ax" d="M0 ${h-.5}H${w}"/><polyline points="${pts}"/></svg><figcaption><span>${esc(l)}</span><span>${esc(r)}</span></figcaption></figure>`;},
 pipe:ph=>`<div class="g-pipe">${ph.map((c,k)=>`<i class="${c}">${PH[k]} ${MK[c]||'·'}</i>`).join('')}</div>`,
 diff:(a,b)=>`<div class="g-diff"><div><u>${esc(a[0])}</u>${esc(a[1])}</div><b class="hot">≠</b><div><u>${esc(b[0])}</u>${esc(b[1])}</div></div>`,
 tries:t=>`<div class="g-tries">${t.map(x=>`<i class="${tone(x[1])}"><u>${esc(x[0])}</u>${esc(x[2])}</i>`).join('')}</div>`,
 /* gorsel anlatim: ajanin ne yaptigi, hangi dosya, hangi satir, hangi sayi */
 steps:t=>`<div class="g-steps">${t.map(x=>{const st=['ok','fail','skip','wait'].includes(x.state)?x.state:'ok';return`<i class="${st}"><b>${{ok:'✓',fail:'✕',skip:'-',wait:'…'}[st]}</b><span>${esc(x.text)}</span>${x.detail?`<u title="${esc(x.detail)}">${esc(x.detail)}</u>`:'<u></u>'}</i>`;}).join('')}</div>`,
 files:t=>{const n=x=>Math.max(0,+x||0),mx=Math.max(1,...t.map(x=>n(x.added)+n(x.removed)));return`<div class="g-files">${t.map(x=>`<span title="${esc(x.path)}">${esc(x.path)}</span><i><em style="flex:${n(x.added)}"></em><em class="hot" style="flex:${n(x.removed)}"></em><em class="nil" style="flex:${mx-n(x.added)-n(x.removed)}"></em></i><b>+${n(x.added)} <u>-${n(x.removed)}</u></b>`).join('')}</div>`;},
 checks:t=>`<div class="g-checks">${t.map(x=>`<i class="${x.done?'done':''}"><b>${x.done?'[x]':'[ ]'}</b><span>${esc(x.text)}</span><u>${esc(x.evidence||'')}</u></i>`).join('')}</div>`,
 facts:t=>`<div class="g-facts">${t.slice(0,5).map(x=>`<i class="${tone(x.tone)}"><b>${esc(x.text)}</b><u>${esc(x.label)}</u></i>`).join('')}</div>`,
 /* oran halkasi: ilerleme, gecen test, dolan butce */
 meter:t=>`<div class="g-meter">${t.slice(0,4).map(x=>{const v=Math.max(0,Math.min(1,+x.value||0)),c=2*Math.PI*26;return`<i class="${tone(x.tone)}"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" class="bg"/><circle cx="32" cy="32" r="26" class="fg" stroke-dasharray="${(v*c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"/></svg><b>${esc(x.text||Math.round(v*100)+'%')}</b><u>${esc(x.label||'')}</u></i>`;}).join('')}</div>`,
 /* akis: bir seyin gectigi duraklar, soldan saga */
 flow:t=>`<div class="g-flow">${t.slice(0,6).map(x=>{const st=['ok','fail','skip','wait'].includes(x.state)?x.state:'ok';return`<i class="${st}"><b>${esc(x.text)}</b>${x.detail?`<u title="${esc(x.detail)}">${esc(x.detail)}</u>`:''}</i>`;}).join('<s>→</s>')}</div>`,
 code:(title,text)=>`<figure class="g-code">${title?`<figcaption>$ ${esc(title)}</figcaption>`:''}<pre>${esc(text)}</pre></figure>`,
};
function chart(c,m){try{const p=bySlug(m.slug);
 if(['steps','files','checks','facts','meter','flow'].includes(c.type))return (c.items||[]).length?G[c.type](c.items):'';
 if(c.type==='code')return c.text?G.code(c.title,c.text):'';
 if(c.type==='bars')return G.bars((c.rows||[]).map(r=>[r.label,r.value,r.text,r.tone]));
 if(c.type==='stack')return G.stack((c.parts||[]).map(r=>[r.n,r.tone,r.label]));
 if(c.type==='spark')return G.spark(c.values||[],c.left||'',c.right||'');
 if(c.type==='diff')return G.diff([c.a?.label,c.a?.text],[c.b?.label,c.b?.text]);
 if(c.type==='tries')return G.tries((c.items||[]).map(r=>[r.at,r.tone,r.text]));
 if(c.type==='pipe'&&p)return G.pipe(p.ph);}catch(e){}return'';}
const charts=(list,m)=>(list||[]).map(c=>c.html||chart(c,m)).join('');
/* duz metin: bos satir paragraf, "- " madde */
function txt(s){let out='',ul=[];const flush=()=>{if(ul.length){out+=`<ul>${ul.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`;ul=[];}};
 String(s||'').split('\n').forEach(l=>{l=l.trim();if(l.startsWith('- '))ul.push(l.slice(2));else{flush();if(l)out+=`<p>${esc(l)}</p>`;}});flush();return out;}

/* ---- mesajlar ---- */
function summary(){const c=ST.counters,bad=P.filter(p=>issues(p).length),wait=P.filter(p=>p.g&&!bad.includes(p)),run=P.filter(p=>p.agent.state==='run'&&!bad.includes(p)&&!wait.includes(p)),calm=P.length-bad.length-wait.length-run.length;
 const stack={html:G.stack([[bad.length,'hot','sorun'],[wait.length,'wht','onay'],[run.length,'','çalışıyor'],[calm,'dim','sakin']])};
 const phase={html:G.bars([...PH.map((n,k)=>[n,P.length?P.filter(p=>curPh(p)===k).length/P.length:0,String(P.filter(p=>curPh(p)===k).length),P.some(p=>curPh(p)===k&&p.ph[k]==='fail')?'hot':'']),['döngü bitti',P.length?P.filter(p=>curPh(p)<0).length/P.length:0,String(P.filter(p=>curPh(p)<0).length)]])};
 const res={html:G.bars([['bütçe',c.budget?c.cost/c.budget:0,`$${tr(c.cost)} / $${c.budget}`,c.cost/c.budget>.8?'hot':''],['disk',c.disk/100,'%'+c.disk,c.disk>90?'hot':''],['token',Math.min(1,c.tokens/50),tr(c.tokens)+' M']])};
 const look=P.flatMap(p=>issues(p).map(t=>`- ${p.name}: ${t}`)),dirty=P.filter(p=>p.dirty).map(p=>`- ${p.name}: ${p.dirty} commit edilmemiş değişiklik`);
 return{id:0,k:'ÖZET',slug:null,who:'fabrika',at:ST.now,t:P.length?`${P.length} ürün: ${bad.length} sorunlu, ${D.length} onay bekliyor, ${c.running||0} ajan çalışıyor.`:'Henüz kayıtlı ürün yok.',
  lead:bad.length?bad.map(p=>p.name).join(', ')+' bakılmalı.'+(dirty.length?` ${dirty.length} üründe commit edilmemiş değişiklik var.`:''):dirty.length?`Sorun yok. ${dirty.length} üründe commit edilmemiş değişiklik var.`:'Sorun yok, her şey sakin.',charts:[stack,phase],
  sections:[{heading:'DURUM',charts:[stack],text:`${P.length} ürünün ${bad.length} tanesi sorunlu, ${wait.length} tanesi onayını bekliyor, ${run.length} ajan çalışıyor, ${calm} ürün sakin.`},{heading:'ÜRÜNLER HANGİ FAZDA',charts:[phase]},{heading:'KAYNAKLAR',charts:[res],text:'Bütçe ve token yalnızca masadan başlatılan ajanları sayar.'},
   {heading:'ÖNCE BAK',text:look.join('\n')||'Bakılacak sorun yok.'},{heading:'ÇALIŞMA AĞACI',text:dirty.join('\n')||'Bütün ürünler temiz.'},{heading:'SENDEN BEKLENEN',text:D.map(d=>`- ${d.title} · ${bySlug(d.slug)?.name||d.slug} · ${ago(d.at)}`).join('\n')||'Bekleyen karar yok.'}]};}
function prodMsg(p){const is=issues(p),work={html:G.pipe(p.ph)+G.bars([['checklist',p.tot?p.done/p.tot:0,p.tot?`${p.done}/${p.tot}`:'satır yok'],['değişiklik',Math.min(1,p.dirty/10),String(p.dirty),p.dirty?'wht':''],['harcama',ST.counters.budget?p.cost/ST.counters.budget:0,'$'+tr(p.cost)]])};
 return{id:'p-'+p.slug,k:is.length?'HATA':p.g?'ONAY':'BİLGİ',slug:p.slug,who:p.name,at:ST.now,t:`${p.name} v${p.v}`,lead:(p.task?`Sırada: ${p.task} `:'')+(is.length?`Sorun: ${is[0]}.`:`Ajan: ${agentTxt(p)}.`),charts:[work],decision:D.find(d=>d.slug===p.slug)?.id,
  sections:[{heading:'DÖNGÜ',charts:[{html:G.pipe(p.ph)}],text:p.summary+(p.task?'\n\nSırada: '+p.task:'')},{heading:'İŞ',charts:[work]},
   {heading:'YAYIN SAĞLIĞI',charts:p.rel?[{html:G.bars([['sürüm',1,p.rel.ver==='ok'?'eşit':`${p.rel.listed} ≠ ${p.v}`,p.rel.ver==='ok'?'':'hot'],['WP uyumu',1,p.rel.wp,p.rel.wpst==='fail'?'hot':p.rel.wpst==='warn'?'wht':''],['kurulum',Math.min(1,p.rel.inst/1000),String(p.rel.inst)],['destek',p.rel.sup?1:0,p.rel.sup+' yanıtsız',p.rel.sup?'wht':'']])}]:[],text:p.rel?'':'WordPress.org\'da kayıt yok ya da henüz okunamadı.'},
   {heading:'KAYITLAR',text:[`- sürüm: ${p.version_text||'status.md yok'}`,`- son commit ${p.commit}`,`- çalışma ağacı: ${p.dirty?p.dirty+' değişiklik':'temiz'}`,`- kit: ${p.kit.length?p.kit.length+' sorun':'ok'}`,`- son kanıt: ${p.ev?`${p.ev.id} · ${p.ev.command} · exit ${p.ev.exit}`:'yok'}`,`- repo: ${p.repo||'yok'}`,`- klasör: ${p.path}`].join('\n')},
   {heading:'SORUNLAR',text:is.map(t=>'- '+t).join('\n')||'Sorun yok.'},{heading:'FABRİKA KAYDI · .factory/project.env',text:Object.entries(p.env||{}).map(([k,v])=>`- ${k}=${v}`).join('\n')||'Henüz dolu alan yok.'}]};}
const gate=d=>`<div class="gt" data-g="${d.id}">□ ${esc(d.options&&d.options.length?d.question:d.title)}<br><span class="m">${esc(bySlug(d.slug)?.name||d.slug)} · bekliyor ${ago(d.at)}</span>${d.irr?' · <i>GERİ ALINAMAZ</i>':''}${d.command?`<div class="cmdl">${esc(d.command)}</div>`:''}${d.grants&&d.grants.length?`<div class="grs">${d.grants.map(g=>`<details class="gr"><summary><b>${esc(g.tool)}</b><span>${esc(g.path||g.command)}</span>${g.tool==='Bash'?'':`<u>${g.tool==='Write'?'yaz':'düzenle'} · ${g.lines} satır</u>`}</summary>${g.tool==='Bash'?'':`${g.old?`<pre class="del">${esc(g.old)}</pre>`:''}<pre class="add">${esc(g.preview)}</pre>`}</details>`).join('')}</div><div class="cps"><button class="cp" data-a="approve">İZİN VER VE UYGULA</button><button class="cp" data-a="reject">VERME</button></div><span class="m">Onaylarsan masa bu işlemleri ajanın yazdığı haliyle yapar. Satıra tıkla: içeriği gör.</span>`:d.options&&d.options.length?`<div class="ops">${d.options.map(o=>`<button class="cp op${o.rec?' rec':''}" data-a="choose" data-o="${esc(o.label)}"><b>${esc(o.label)}</b><span>${esc(o.text)}</span>${o.rec?'<em>ÖNERİ</em>':''}</button>`).join('')}</div><div class="cps"><button class="cp" data-a="evidence">ÖNCE KANIT</button><button class="cp" data-a="reject">HİÇBİRİ</button></div><span class="m">Başka bir yanıt için ajana yaz.</span>`:`<div class="cps"><button class="cp" data-a="approve">ONAYLA</button><button class="cp" data-a="evidence">KANIT</button><button class="cp" data-a="reject">RET</button></div>`}<span class="stp"></span></div>`;
const ask=m=>{const d=D.find(x=>x.id===m.decision);return d?gate(d):'';};
const head=m=>{const i=MSG.findIndex(x=>x.id===m.id);return`<div class="h"><span><b class="k ${m.k==='HATA'?'hot':''}">${m.k}</b>${esc(m.who).toLocaleUpperCase('tr')} · ${hhmm(m.at)}</span><span class="dim">${i<0?'ürün':`${i+1}/${MSG.length}`}</span></div>`;};
const compact=m=>`<div class="pg">${head(m)}<h3>${esc(m.t)}</h3><p>${esc(m.lead)}</p><div class="gx">${charts((m.charts||[]).slice(0,2),m)}</div>${ask(m)}<div class="f"><button class="sb" data-nav="-1" aria-label="Önceki mesaj">◀</button><button class="sb" data-nav="1" aria-label="Sonraki mesaj">▶</button><span class="dim cur" style="flex:1">kompakt sürüm</span><button class="sb" data-full>TAM SÜRÜM ⤢</button></div></div>`;
const fullHTML=m=>`<div class="pg">${head(m)}<h3>${esc(m.t)}</h3><div class="cols">${(m.sections?.length?m.sections:[{heading:'MESAJ',text:m.lead,charts:m.charts}]).slice(0,6).map(s=>`<section><h5>${esc(s.heading)}</h5>${charts(s.charts,m)}${txt(s.text)}${s.pre?`<pre>${esc(s.pre)}</pre>`:''}</section>`).join('')}</div><div class="f"><div style="flex:1;max-width:720px">${ask(m)}</div><span style="flex:1"></span><button class="sb" data-close>KAPAT · ESC</button></div></div>`;
function draw(){if(!NOW)NOW=MSG[0];$('#scr').innerHTML=compact(NOW);if($('#full').classList.contains('on'))$('#fscr').innerHTML=fullHTML(NOW);}

/* ---- tablo, fisler, sayaclar ---- */
function row(p){const c=curPh(p),bs=c>=0&&p.ph[c]==='fail'?'fail':'';
 const rel=p.rel?`<span class="s-${p.rel.ver}">v${esc(p.rel.listed)} ${p.rel.ver==='ok'?'=':'≠'}</span><span class="s-${p.rel.wpst}">WP ${esc(p.rel.wp)}</span><span>${p.rel.inst} kur.</span><span class="s-${p.rel.sup?'warn':'ok'}">${p.rel.sup} destek</span>`:`<span class="s-na">WP.org'da kayıt yok</span>`;
 return`<div class="rw ${p.slug===SEL?'sel':''}" tabindex="0" data-p="${p.slug}">${lg(p.no)}<div class="pr"><b>${esc(p.name)}</b><i>v${esc(p.v)} · ${esc(p.commit)}</i></div><div class="win rd">${rel}</div>
 <div class="win rd" title="${esc(p.task)}">${p.ph.map((s,k)=>`<span class="s-${s}">${PH[k]} ${MK[s]}</span>`).join('')}</div>
 <div class="cl"><i class="bar ${bs} ${p.agent.state==='run'?'live':''}" style="--v:${p.tot?p.done/p.tot:0}"></i><span class="val">${p.tot?`${p.done}/${p.tot}${p.tot-p.done?` · ${p.tot-p.done} açık`:''}`:'satır yok'}</span></div>
 <span class="val ${p.dirty?'warn':'dim'}">${p.dirty?p.dirty+' değ.':'temiz'}</span><i class="lp ${p.kit.length?'warn':'ok'}" title="${esc(p.kit.join('\n')||'kit ok')}"></i><span class="val ${p.evst==='fail'?'fail':p.evst==='na'?'dim':''}" title="${esc(p.ev?p.ev.command:'')}">${p.evAge}</span>
 <div class="win ag s-${agentSt(p)}" title="${esc(p.agent.doing||p.agent.error||'')}">${esc(agentTxt(p))}</div><i class="sw ${p.agent.state==='run'||p.agent.state==='wait'?'on':''}" data-sw role="switch" aria-label="Ajanı çalıştır"></i></div>`;}
const tick=d=>`<div class="tk ${NOW&&NOW.decision===d.id?'sel':''}" tabindex="0" data-d="${d.id}"><span>${esc(d.title)}</span><small><span>${esc(bySlug(d.slug)?.name||d.slug)} · ${ago(d.at)}</span>${d.irr?'<em>GERİ ALINAMAZ</em>':''}</small></div>`;
const num=(id,l)=>`<div class="num">${lg(l)}<div class="win s-ok" id="n-${id}"><b>--</b></div>${id==='saat'?'':`<i class="bar" id="b-${id}" style="--v:0"></i>`}</div>`;
function setNum(id,v,bar,cls='ok'){const w=$('#n-'+id);if(!w)return;w.className='win s-'+cls;const b=$('#b-'+id);if(b){b.style.setProperty('--v',Math.max(0,Math.min(1,bar||0)));b.className='bar '+(cls==='ok'?'':cls);}
 if(w.firstChild.textContent===String(v))return;w.innerHTML=`<b>${v}</b>`;w.classList.remove('roll');void w.offsetWidth;w.classList.add('roll');}
function render(force){const c=ST.counters,minute=P.some(p=>p.agent.state==='run')?Math.floor(Date.now()/60000):0;
 const sig={rows:JSON.stringify([ST.projects,D.length,minute,SEL]),tix:JSON.stringify([D,NOW&&NOW.decision]),msg:JSON.stringify([ST.messages,D,ST.projects])};
 if(force||sig.rows!==SIG.rows){const box=$('#rows');box.style.setProperty('--rh',Math.max(46,Math.min(64,Math.floor(box.clientHeight/Math.max(1,P.length))))+'px');
  box.innerHTML=P.map(row).join('')||'<div class="empty">Henüz kayıtlı ürün yok. Sağ üstteki "+ Yeni proje" ile başla.</div>';$('#pcount').textContent=`${P.length} ürün · ${P.filter(p=>p.rel).length} üründe yayın çıktısı`;}
 if(force||sig.tix!==SIG.tix)$('#tix').innerHTML=D.map(tick).join('')||'<div class="empty" style="padding:14px 6px;color:#8a8478">Bekleyen karar yok.</div>';
 if(force||sig.msg!==SIG.msg){const newest=ST.messages.find(m=>m.kind!=='SEN')?.id||0;
  if(LASTID!==null&&newest>LASTID&&!$('#new').classList.contains('on')){NOW=MSG[1];SEL=NOW.slug||SEL;}else if(NOW)NOW=NOW.id==='diff'?NOW:MSG.find(m=>m.id===NOW.id)||(String(NOW.id).startsWith('p-')&&bySlug(NOW.slug)?prodMsg(bySlug(NOW.slug)):MSG[0]);
  LASTID=newest;draw();}
 SIG=sig;setNum('but','$'+tr(c.cost),c.budget?c.cost/c.budget:0,c.cost>=c.budget?'fail':c.cost/c.budget>.8?'warn':'ok');setNum('onay',c.pending,Math.min(1,c.pending/10),c.pending?'warn':'ok');setNum('ajan',c.running,Math.min(1,c.running/Math.max(1,P.length)));
 setNum('disk','%'+c.disk,c.disk/100,c.disk>90?'fail':c.disk>80?'warn':'ok');setNum('tok',tr(c.tokens),Math.min(1,c.tokens/50));who();}
function who(){const p=bySlug(SEL);$('#who').textContent=p?`${p.no} ${p.name.toLocaleUpperCase('tr')}`:'ÜRÜN SEÇ';const k=$('[data-act=agent]'),on=!!p&&(p.agent.state==='run'||p.agent.state==='wait');k.classList.toggle('on',on);k.setAttribute('aria-pressed',on);}
function show(key){if(!key){NOW=MSG[0];SEL=null;}else if(key[0]==='p'){const p=bySlug(key.slice(1));if(!p)return;const last=MSG.find(m=>m.slug===p.slug&&typeof m.id==='number'&&m.id>0);
  /* ayni satira yeniden tiklamak: son mesaj, urun karti, ozet sirasiyla doner */
  if(SEL===p.slug&&NOW&&NOW.slug===p.slug){if(last&&NOW.id===last.id)NOW=prodMsg(p);else if(NOW.id==='p-'+p.slug)return show('');else NOW=last||prodMsg(p);}else{SEL=p.slug;NOW=last||prodMsg(p);}}
 else{const d=D.find(x=>x.id===+key.slice(1));if(!d)return;SEL=d.slug;NOW=MSG.find(m=>m.decision===d.id)||{...prodMsg(bySlug(d.slug)),k:'ONAY',t:d.title,lead:'Bu adım senin onayını bekliyor. '+(d.irr?'Yapılınca geri dönüşü yok.':'Sonradan geri alınabilir.'),decision:d.id};}
 render(true);}

/* ---- sunucu ---- */
const say=t=>{const i=$('#cmdin');i.placeholder=t;const d=$('#d-say');if(d)d.textContent=t;};
async function post(path,body){try{const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json','X-Desk':'1'},body:JSON.stringify(body)});const j=await r.json();if(j.error)say('✕ '+j.error);setTimeout(poll,150);return j;}catch(e){say('✕ masa sunucusuna ulaşılamadı');return{error:String(e)};}}
async function poll(){try{const r=await fetch('/api/state');adopt(await r.json());$('#live').classList.remove('off');render();detTick();}catch(e){$('#live').classList.add('off');}}
const CMD={check:s=>`bin/factory check ${s}`,sync:s=>`bin/factory sync ${s}`,exec:(s,c)=>`bin/factory exec ${s} -- ${c||`php -l ${s}.php`}`,zip:s=>`${s}/bin/build-zip.sh`,svn:s=>`${s}/bin/svn-stage.sh`};
async function act(a){const p=bySlug(SEL),inp=$('#cmdin'),text=inp.value.trim();if(!p)return say('önce bir satır seç, sonra bir tuşa bas');
 if(a==='detail')return openDetail(p.slug);
 if(a==='agent')return toggle(p,text);
 const j=await post('/api/action',{slug:p.slug,act:a,cmd:a==='exec'?text:''});if(!j.error){say(`${CMD[a](p.slug,text)} → çalışıyor, sonuç ekrana gelecek`);if(a==='exec')inp.value='';}}
async function toggle(p,text=''){const on=!(p.agent.state==='run'||p.agent.state==='wait'),j=await post('/api/agent',{slug:p.slug,on,task:text});
 if(!j.error){say(on?`claude -p (${p.slug}) başladı${text?': '+text:', görev: sıradaki açık adım'}`:`${p.slug} ajanı durduruldu`);if(on)$('#cmdin').value='';}}
async function decide(g,answer,pick){const stamp=answer==='choose'?`SEÇİLDİ: ${pick}`:{approve:'ONAYLANDI',evidence:'KANIT İSTENDİ',reject:'REDDEDİLDİ'}[answer];document.querySelectorAll(`.gt[data-g="${g.dataset.g}"]`).forEach(x=>{x.querySelector('.stp').textContent=stamp;x.classList.add('done');});
 const t=$(`.tk[data-d="${g.dataset.g}"]`);if(t)t.classList.add('gone');await post('/api/decide',{id:+g.dataset.g,answer,note:pick||''});say(`karar: ${stamp.toLocaleLowerCase('tr')}`);}
function openFull(on){$('#full').classList.toggle('on',on);if(on)$('#fscr').innerHTML=fullHTML(NOW);}

/* ---- yeni proje ---- */
const slugify=s=>s.toLocaleLowerCase('tr').replace(/[çğıöşü]/g,c=>({ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u'})[c]).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const seg=(k,opts,cur)=>`<div class="seg">${opts.map(o=>`<button class="key ${o[0]===cur?'on':''}" data-${k}="${o[0]}">${o[1]}</button>`).join('')}</div>`;
const newHTML=()=>`<div id="new"><section class="pn">${sc}<h2>YENİ PROJE</h2>
 <div class="fi">${lg('Tür')}${seg('mode',[['new','Yeni klasör'],['adopt','Var olan klasörü devral']],NM)}</div>
 <div class="fi">${lg('Ad')}<input id="f-name" placeholder="Broken Link Lamp" autocomplete="off"></div>
 <div class="fi" id="f-dirrow">${lg('Klasör · tam yol')}<input id="f-dir" placeholder="/Users/sen/code/my-plugin" autocomplete="off" spellcheck="false"><small>Var olan klasörün tam yolu; fabrika klasörünün dışında olabilir. Boşsa fabrikadaki &lt;slug&gt;/ devralınır.</small></div>
 <div class="fi">${lg('Klasör · slug')}<input id="f-slug" placeholder="broken-link-lamp" autocomplete="off"><small id="f-path"></small></div>
 <div class="fi">${lg('Tek cümle')}<input id="f-sum" placeholder="A WordPress plugin that ..." autocomplete="off"><small>Ürünün ne yaptığı, tek cümle. projects.json ve SKILL.md'ye yazılır.</small></div>
 <div class="fi">${lg('Repo')}${seg('repo',[['gh','GitHub\'da aç'],['none','Yalnızca yerel git']],RM)}</div>
 <div id="rset"><div class="fi">${lg('Repo adı')}<div class="pre"><span id="f-owner"></span><input id="f-repo" autocomplete="off" spellcheck="false"></div><small id="f-repohint"></small><small id="f-gh"></small></div>
 <div class="fi">${lg('Görünürlük')}<div class="seg"><button class="key on" data-vis="public">Public</button><button class="key" data-vis="private">Private</button><small id="f-vis"></small></div></div>
 <div class="fi">${lg('Repo açıklaması')}<input id="f-desc" placeholder="Tek cümle ile aynı" autocomplete="off"></div></div>
 <div class="fi">${lg('Ajan')}<div class="seg"><button class="key on" data-ag="on">Hemen başlat</button><button class="key" data-ag="off">Sonra başlatırım</button><small>ilk görev: SKILL.md, design.md, status.md</small></div></div>
 <div class="win" id="ncmd"></div><ul id="nsteps"></ul>
 <div class="f"><span class="lg s" style="margin-right:auto" id="f-note"></span><button class="key" data-nclose>Vazgeç</button><button class="key go" data-create>Oluştur</button></div></section></div>`;
function openNew(on){$('#new').classList.toggle('on',on);if(on){slugTouched=false;GHI=null;$('#f-gh').textContent='';['name','dir','slug','sum','repo','desc'].forEach(k=>$('#f-'+k).value='');$('#nsteps').innerHTML='';$('[data-create]').disabled=false;newCmd();$('#f-name').focus();}}
function newCmd(msg){const s=$('#f-slug').value||'<slug>',n=$('#f-name').value||'<Ad>',o=$('#f-sum').value||'<Tek cümle>',r=$('#f-repo').value||s,de=$('#f-desc').value||o,gh=RM==='gh',ow=ST.owner||'OWNER',ad=NM==='adopt',dir=ad?$('#f-dir').value.trim():'';$('#f-dirrow').classList.toggle('off',!ad);
 const ex=gh&&GHI&&GHI.exists;$('#f-repohint').textContent=ad?'Klasörde git remote varsa repo bilgisi oradan okunur ve fiş düşmez; bu alanlar yalnızca remote yoksa kullanılır.':'Ad, sahip/ad ya da github.com adresi. Yazınca GitHub\'a sorulur; repo varsa alanlar oradan dolar. Boşsa slug ile aynı olur.';
 $('#f-path').textContent=`${dir||s+'/'} · slug: küçük harf, rakam ve tire`;$('#f-owner').textContent=/[\/:]/.test($('#f-repo').value)?'':`github.com/${ow}/`;$('#rset').classList.toggle('off',!gh);$('#f-repo').disabled=$('#f-desc').disabled=!gh;$('#f-repo').placeholder=$('#f-slug').value||'broken-link-lamp';
 $('#f-vis').textContent=RV==='public'?'fabrikanın kuralı: her ürün kendi public reposunda':'kural dışı: fabrikadaki diğer repolar public';
 $('#f-note').textContent=ex?'repo zaten var: açılmaz, onay fişiyle origin olarak bağlanır':gh?(ad?'remote varsa git\'ten okunur; yoksa onay fişi düşer':'repo hemen açılmaz: onay fişi düşer, sen onaylayınca açılır'):'repo açılmaz; commit ve push ayrıca onay ister';
 $('#ncmd').innerHTML=msg?`<span class="s-fail">${esc(msg)}</span>`:`<span class="s-na">$</span> bin/factory ${NM} ${esc(s)} "${esc(n)}" "${esc(o)}"${dir?' "'+esc(dir)+'"':''}`+(ex?`<br><span class="s-na">onaydan sonra $</span> git remote add origin ${esc(GHI.url)}.git`:gh?`<br><span class="s-na">${ad?'remote yoksa, ':''}onaydan sonra $</span> gh repo create ${esc(ow)}/${esc(r)} --${RV} --description "${esc(de)}" --source . --remote origin`:'');}
async function create(){const name=$('#f-name').value.trim(),slug=$('#f-slug').value.trim(),summary=$('#f-sum').value.trim(),path=NM==='adopt'?$('#f-dir').value.trim():'';
 if(!name||!slug||!summary)return newCmd('Üç alan da gerekli: ad, slug, tek cümle.');
 if(!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(slug))return newCmd('Slug küçük harfle başlar; yalnızca küçük harf, rakam ve tire içerir.');
 $('[data-create]').disabled=true;const j=await post('/api/new',{mode:NM,name,slug,summary,path,agent:AG==='on',repo:{mode:RM,name:GHI&&GHI.exists?GHI.full:$('#f-repo').value.trim(),exists:!!(GHI&&GHI.exists),visibility:RV,description:$('#f-desc').value.trim()}});
 if(j.error){$('[data-create]').disabled=false;return newCmd(j.error);}
 $('#nsteps').innerHTML=j.steps.slice(0,14).map(s=>`<li class="ok"><i class="lp"></i>${esc(s)}</li>`).join('');setTimeout(async()=>{openNew(false);await poll();SEL=slug;NOW=MSG.find(m=>m.slug===slug)||NOW;render(true);},1400);}
/* repo alani doldurulunca GitHub'a sorulur; repo varsa ad, tek cumle, aciklama ve gorunurluk oradan gelir */
function ghLookup(){clearTimeout(GHT);const v=$('#f-repo').value.trim(),out=$('#f-gh');GHI=null;if(!v||RM!=='gh'){out.textContent='';return;}
 out.textContent='GitHub\'a soruluyor…';GHT=setTimeout(async()=>{let j;try{j=await(await fetch('/api/github?repo='+encodeURIComponent(v))).json();}catch(e){j={error:'masa yanıt vermedi'};}
  if($('#f-repo').value.trim()!==v)return;
  if(j.error){out.textContent=j.error;return newCmd();}
  if(!j.exists){out.textContent=`${j.full} GitHub'da yok: onaydan sonra açılır.`;return newCmd();}
  GHI=j;const set=(id,val)=>{if(val&&!$('#'+id).value.trim())$('#'+id).value=val;};
  set('f-name',j.name);set('f-sum',j.description);if(j.description)$('#f-desc').value=j.description;
  if(!slugTouched&&NM!=='adopt'&&!$('#f-slug').value.trim())$('#f-slug').value=slugify(j.name);
  if(j.visibility==='public'||j.visibility==='private'){RV=j.visibility;document.querySelectorAll('[data-vis]').forEach(x=>x.classList.toggle('on',x.dataset.vis===RV));}
  out.textContent=`Repo var: ${j.full} · ${j.visibility||'?'}${j.language?' · '+j.language:''}${j.branch?' · '+j.branch:''}${j.empty?' · boş':''}. Boş alanlar oradan dolduruldu; repo açılmaz, bağlanır.`;newCmd();},600);}

/* ---- kurulum ---- */
function boot(){const pn=(c,inner)=>`<section class="pn ${c}">${sc}${inner}</section>`;
 document.body.innerHTML=`<div id="stage" class="fl">${pn('tbl',`<div class="top"><span class="brand">FAB<b>·</b>RİKA</span><span style="display:flex;gap:14px;align-items:center"><span class="lg s"><i id="live"></i><span id="pcount"></span> · kaynak: bin/factory status</span><button class="key go" data-new>+ Yeni proje</button></span></div>
  <div class="hd">${['No','Ürün · sürüm · commit','Yayın sağlığı · WP.org','Geliştirme döngüsü','<span lang="en">Checklist</span>','Ağaç','<span lang="en">Kit</span>','Kanıt','Ajan','Çalış'].map(h=>lg(h,'s')).join('')}</div><div class="rows" id="rows"></div>
  <div class="cmd"><div class="win who" id="who"></div>${[['check','<span lang="en">Check</span>'],['sync','<span lang="en">Sync</span>'],['exec','Kanıt al'],['zip','<span lang="en">Zip</span>'],['svn','SVN hazırla'],['agent','Ajan ▶ ■'],['detail','Detay ⤢']].map(k=>`<button class="key ${k[0]==='agent'?'go':''}" data-act="${k[0]}">${k[1]}</button>`).join('')}<label class="win line"><u>$</u><input id="cmdin" autocomplete="off" spellcheck="false" placeholder="satır seç · komut ya da görev yaz · çift tık: detay"></label></div>`)}
  ${pn('cnt',`<div class="grid" style="grid-template-columns:repeat(3,1fr)">${num('but','Bütçe · $ / ay')+num('onay','Bekleyen onay')+num('ajan','Çalışan ajan')+num('disk','Disk · %')+num('tok','Token · M / ay')+num('saat','Saat')}</div>`)}
  ${pn('crt',`<div class="lbl">${lg('Ajan ekranı · kompakt sürüm')}${lg('satıra ya da fişe tıkla','s')}</div><div class="scr" id="scr"></div>`)}
  ${pn('tix wide',`<div class="in"><div style="display:flex;justify-content:space-between">${lg('Karar fişleri')}${lg('tıkla: mesajı ekrana gelir','s')}</div><div class="well" id="tix"></div></div>`)}
  <div id="det"></div><div id="del"></div><div id="dif"></div><div id="full"><section class="pn crt">${sc}<div class="lbl">${lg('Ajan ekranı · tam sürüm')}${lg('Esc ile kapanır','s')}</div><div class="scr" id="fscr"></div></section></div>${newHTML()}</div>`;
 const st=$('#stage'),fit=()=>{let k=innerHeight/1080,W=innerWidth/k,H=1080;if(W<1920){k=innerWidth/1920;W=1920;H=innerHeight/k;}st.style.width=W+'px';st.style.height=H+'px';st.style.transform=`scale(${k}) translate(${-W/2}px,${-H/2}px)`;};fit();addEventListener('resize',()=>{fit();render(true);});
 const clock=()=>{const d=new Date();setNum('saat',String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'));};clock();setInterval(clock,5000);
 document.addEventListener('click',e=>{const t=e.target,key=t.closest('.key');if(key){key.classList.add('dn');setTimeout(()=>key.classList.remove('dn'),200);}
  const cp=t.closest('.cp');if(cp)return decide(cp.closest('.gt'),cp.dataset.a,cp.dataset.o);
  if(detClick(t))return;
  const nv=t.closest('[data-nav]');if(nv){const i=MSG.findIndex(m=>m.id===NOW.id);NOW=MSG[((i<0?0:i)+ +nv.dataset.nav+MSG.length)%MSG.length];SEL=NOW.slug||null;return render(true);}
  if(t.closest('[data-full]'))return openFull(true);if(t.closest('[data-close]')||t.id==='full')return openFull(false);
  if(t.closest('[data-new]'))return openNew(true);if(t.closest('[data-nclose]')||t.id==='new')return openNew(false);if(t.closest('[data-create]'))return create();
  for(const[k,set]of[['mode',v=>NM=v],['repo',v=>RM=v],['vis',v=>RV=v],['ag',v=>AG=v]]){const b=t.closest(`[data-${k}]`);if(b){set(b.dataset[k]);document.querySelectorAll(`[data-${k}]`).forEach(x=>x.classList.toggle('on',x===b));return newCmd();}}
  const k=t.closest('[data-act]');if(k)return act(k.dataset.act);
  const sw=t.closest('[data-sw]');if(sw){SEL=sw.closest('.rw').dataset.p;render(true);return toggle(bySlug(SEL),$('#cmdin').value.trim());}
  /* cift tik: ilk tik satiri yeniden cizdigi icin dblclick olayi satira ulasmaz, tik sayisina bakilir */
  const rw=t.closest('.rw');if(rw)return e.detail>1?openDetail(rw.dataset.p):show('p'+rw.dataset.p);
  const tk=t.closest('.tk');if(tk)return show('d'+tk.dataset.d);});
 $('#new').addEventListener('input',e=>{if(e.target.id==='f-slug')slugTouched=true;if(!slugTouched&&(e.target.id==='f-name'||e.target.id==='f-dir')){const d=NM==='adopt'?$('#f-dir').value.trim().replace(/\/+$/,'').split('/').pop():'';$('#f-slug').value=slugify(d||$('#f-name').value);}if(e.target.id==='f-repo')ghLookup();newCmd();});
 addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#dif').classList.contains('on'))return difOpen(null);if($('#del').classList.contains('on'))return delOpen(false);if($('#full').classList.contains('on')||$('#new').classList.contains('on')){openFull(false);openNew(false);}else closeDetail();}
  if(e.target.matches('input')){if(e.key==='Enter'&&e.target.closest('#new'))create();if(e.key==='Enter'&&e.target.id==='d-in')detSend(true);return;}
  if(e.key==='Enter'&&document.activeElement.matches('.rw,.tk'))document.activeElement.click();if(e.key==='f'||e.key==='F')openFull(!$('#full').classList.contains('on'));});
 poll().then(()=>{NOW=MSG[0];render(true);const h=decodeURIComponent(location.hash.slice(1));if(h.startsWith('p/')&&bySlug(h.slice(2)))openDetail(h.slice(2));});setInterval(poll,2000);}
boot();
