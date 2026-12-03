/* Proje detay sayfasi: sohbet masasi. Solda ajanla konusma (her mesaj gorsel bloklarla), sagda urunun durumu.
   app.js'ten once yuklenir; onun yardimcilarini (esc, G, charts, post, bySlug...) calisma aninda kullanir.
   Listeden cift tikla ya da "Detay" tusuyla acilir, adres #p/<slug> olur. */
let DS=null,DD=null,DSIG={},DCK=0;
const dkey=(t,c='',a='')=>`<button class="key ${c}" ${a}>${t}</button>`;
const dpn=(o,body='')=>`<section class="pn ${o.c||''}" style="flex:${o.f??1}">${sc}${o.t?`<div class="ph">${lg(o.t)}<span class="ks">${o.h||''}</span></div>`:''}${o.raw?body:`<div class="pb" ${o.id?`id="${o.id}"`:''}>${body}</div>`}</section>`;
const dput=(id,html)=>{const e=$('#'+id);if(!e||DSIG[id]===html)return false;DSIG[id]=html;e.innerHTML=html;return true;};
const AGENT_COMMIT='Propose a commit for the uncommitted changes in this folder: look at them, write the message, and end your turn with a decision that carries the exact git commit command. Do not commit yourself.';

function detShell(){return`<div class="r" style="flex:1">
 <div class="c" style="flex:0 0 800px">${dpn({c:'crt',raw:1},`<div class="lbl">${lg('Ajan ile konuşma')}<span class="lg s" id="d-live"></span></div><div class="scr" id="d-thr"><div id="d-thw"></div></div>`)}
  ${dpn({f:'0 0 132px',t:'Ajana yaz',h:lg('Enter: gönder · ajan kapalıysa başlatır','s')},`<div class="ks"><label class="win line"><u>&gt;</u><input id="d-in" autocomplete="off" spellcheck="false" placeholder="görev ya da yanıt yaz · Kanıt al için komut"></label>${dkey('Gönder','go','data-d="send"')+dkey('Kanıt al','','data-d="exec"')+dkey('Durdur ■','','data-d="stop"')+dkey('Yeni oturum','','data-d="fresh"')}</div><span class="tx dm" id="d-say"></span>`)}</div>
 <div class="c" style="flex:1"><section class="pn tbar" style="flex:0 0 62px" id="d-bar"></section>
  ${dpn({f:'0 0 120px',t:'Geliştirme döngüsü',h:lg('faz · durum · dayanak','s'),id:'d-pipe'})}
  <div class="r" style="flex:1">${dpn({f:1.25,t:'<span lang="en">Checklist</span>',h:lg('checklist.md · kapanış yalnızca kanıtla','s'),id:'d-chk'})}<div class="c" style="flex:1">${dpn({t:'Çalışma ağacı',h:lg('commit ve push onay ister','s'),id:'d-tree'})}${dpn({f:'0 0 214px',t:'Yayın sağlığı',h:lg('api.wordpress.org · SVN','s'),id:'d-rel'})}</div></div>
  <div class="r" style="flex:0 0 250px"><section class="pn tix wide" style="flex:1.3">${sc}<div class="in"><div style="display:flex;justify-content:space-between">${lg('Karar fişleri · bu ürün')}<span class="lg s" id="d-tixn"></span></div><div class="well" id="d-tix"></div></div></section>${dpn({t:'Kit ve harcama',h:lg('bin/factory check','s'),id:'d-kit'})}</div></div></div>`;}

/* bir mesaj: baslik, sonra gorsel bloklar; metin en fazla bir iki cumle */
function detMsg(m){if(m.kind==='SEN')return`<div class="ms me"><span class="dim">${hhmm(m.at)} · SEN</span><p class="wht">${esc(m.title)}</p></div>`;
 const secs=m.sections||[],wide=s=>s.pre||(s.charts||[]).length>1||(s.charts||[]).some(c=>c.type==='code'||c.type==='steps');
 return`<div class="ms ${m.kind==='HATA'?'hot':''}" data-m="${m.id}"><span class="dim">${hhmm(m.at)} · ${esc(m.who).toLocaleUpperCase('tr')} · <b class="k ${m.kind==='HATA'?'hot':''}">${KIND[m.kind]||'BİLGİ'}</b></span><h3>${esc(m.title)}</h3>${m.lead?`<p>${esc(m.lead)}</p>`:''}
  ${(m.charts||[]).length?`<div class="gx">${charts(m.charts,m)}</div>`:''}${secs.length?`<div class="secs">${secs.map(s=>`<div class="sec ${wide(s)?'wide':''}"><h5>${esc(s.heading)}</h5>${charts(s.charts,m)}${txt(s.text)}${s.pre?`<pre>${esc(s.pre)}</pre>`:''}</div>`).join('')}</div>`:''}${ask(m)}</div>`;}

function detRender(){if(!DS)return;const p=bySlug(DS);if(!p)return closeDetail();
 const d=DD||{checklist:[],files:[],log:[],evidence:[],open:[],next:[]},mine=D.filter(x=>x.slug===DS),on=p.agent.state==='run';
 const link=u=>/^https:\/\/[^\s"<>]+$/.test(u||'')?u.replace(/\.git$/,''):'';
 dput('d-bar',`${sc}${dkey('← Liste','','data-d="close"')}<span class="ks">${dkey('◀','s','data-d="prev"')}<span class="win who">${p.no} / ${String(P.length).padStart(2,'0')}</span>${dkey('▶','s','data-d="next"')}</span><span class="brand">${esc(p.name).toLocaleUpperCase('tr')}</span><span class="tx dm" style="white-space:nowrap">v${esc(p.v)} · ${esc(p.commit)}</span><span class="sp"></span>${dkey('Sil…','','data-d="del"')}${link(p.repo)?dkey('<span lang="en">GitHub ↗</span>','',`data-link="${esc(link(p.repo))}"`):''}${p.rel?dkey('<span lang="en">WP.org ↗</span>','',`data-link="https://wordpress.org/plugins/${esc(p.slug)}/"`):''}`);
 const cur=d.checklist[Math.min(DCK,d.checklist.length-1)],done=cur?cur.rows.filter(r=>r.done).length:0;
 const why=[p.ph[0]==='ok'?'SKILL.md · design.md':'belgeler eksik',p.dirty?`${p.dirty} değişiklik bekliyor`:`temiz · ${p.commit}`,d.checklist[0]?`checklist ${d.checklist[0].rows.filter(r=>r.done).length}/${d.checklist[0].rows.length}`:'satır yok',p.env?.CI_WORKFLOWS||'workflow yok',p.rel?`WP.org ${p.rel.listed}`:(p.version_text||'yayın yok')];
 dput('d-pipe',`<div class="phs">${p.ph.map((s,k)=>`<div class="win phb s-${s}"><b>${PH[k]} ${MK[s]}</b><small>${esc(why[k])}</small></div>`).join('')}</div>`);
 dput('d-chk',cur?`<div class="ks"><span class="seg">${d.checklist.slice(0,4).map((s,i)=>dkey(esc(s.title.replace(/^Checklist:\s*/,'').slice(0,18)),'s'+(i===Math.min(DCK,d.checklist.length-1)?' on':''),`data-d="ck" data-i="${i}"`)).join('')}</span><span class="sp"></span>${lg(`${done} / ${cur.rows.length}`,'s')}</div>
  <div class="ls">${cur.rows.map(r=>`<div class="li ck ${r.done?'done':'open'}"><b class="mk">${r.done?'✓':'□'}</b><div><span title="${esc(r.item)}">${esc(r.item)}</span><small>${r.shell?'$ ':''}${esc(r.command)}</small></div>${r.done?`<span class="dm" title="${esc(r.evidence)}">${esc((r.evidence.match(/ev-\d{8}-\d{6}/)||[r.evidence.slice(0,22)])[0])}</span>`:`<span class="ks">${r.shell?dkey('Kanıt al','s',`data-d="rowexec" data-n="${esc(r.n)}"`):''}${dkey('Ajana ver','s',`data-d="rowagent" data-n="${esc(r.n)}"`)}</span>`}</div>`).join('')}</div>`:`<span class="tx dm">checklist.md yok ya da satırı yok.</span>`);
 dput('d-tree',`<div class="win ml">${esc(d.branch||'dal yok')} <u>·</u> ${d.files.length} değişiklik <u>·</u> ${d.ahead==null?'upstream yok':d.ahead+' commit ileride'}</div><div class="ls">${d.files.slice(0,4).map(f=>`<div class="li fr"><b class="wr">${esc(f.st)}</b><span title="${esc(f.path)}">${esc(f.path)}</span><span class="dm">+${f.added} -${f.removed}</span></div>`).join('')}${d.files.length>4?`<div class="li" style="grid-template-columns:1fr"><span class="dm">+${d.files.length-4} dosya daha · Diff ile bak</span></div>`:''}</div>
  <div class="ks">${dkey('<span lang="en">Diff</span>','','data-d="diff"')+dkey('<span lang="en">Commit…</span>','','data-d="commit"')+dkey('<span lang="en">Push…</span>','','data-d="push"')}</div><div class="grp">SON COMMIT'LER</div><div class="ls">${d.log.slice(0,5).map(l=>`<div class="li lgr"><span class="dm">${esc(l.hash)}</span><span title="${esc(l.subject)}">${esc(l.subject)}</span></div>`).join('')}</div>`);
 const kv=rows=>`<div class="kv">${rows.map(r=>`${lg(r[0],'s')}<span class="tx ${r[2]||''}">${esc(r[1])}</span>`).join('')}</div>`;
 dput('d-rel',(p.rel?kv([['WordPress.org',`${p.rel.listed} ${p.rel.ver==='ok'?'=':'≠'} yerel ${p.v}`,p.rel.ver==='ok'?'':'wr'],['Tested up to',p.rel.wp,p.rel.wpst==='ok'?'':'wr'],['Kurulum',String(p.rel.inst)],['Destek',`${p.rel.sup} yanıtsız`,p.rel.sup?'wr':'']]):`<span class="tx dm">WordPress.org'da kayıt yok ya da henüz okunamadı.</span>`)+`<span class="sp"></span><div class="ks">${dkey('<span lang="en">Zip</span>','','data-d="zip"')+dkey('SVN hazırla','','data-d="svn"')}</div>`);
 dput('d-tix',mine.map(x=>`<div class="tk" tabindex="0" data-dm="${ST.messages.find(m=>m.decision===x.id)?.id||''}"><span>${esc(x.title)}</span><small><span>${ago(x.at)}</span>${x.irr?'<em>GERİ ALINAMAZ</em>':''}</small></div>`).join('')||'<div class="empty" style="padding:14px 6px;color:#8a8478">Bekleyen karar yok.</div>');
 $('#d-tixn').textContent=mine.length?`${mine.length} bekliyor · tıkla: mesajına gider`:'';
 dput('d-kit',(p.kit.length?`<div class="ls">${p.kit.slice(0,3).map(k=>`<div class="li" style="grid-template-columns:12px 1fr"><i class="lp warn"></i><span title="${esc(k)}">${esc(k)}</span></div>`).join('')}</div>`:`<span class="lmp"><i class="lp ok"></i><span class="tx">kit ok</span></span>`)+(DD&&DD.verify_run===false?`<span class="lmp"><i class="lp warn"></i><span class="tx">verify/run yok: tek doğrulama komutu</span></span>`:'')+kv([['Harcama',`$${tr(p.cost)} · ${tr(p.tok)} M token`],['Son kanıt',p.ev?`${p.evAge} · exit ${p.ev.exit}`:'yok',p.evst==='fail'?'wr':'']])+`<span class="sp"></span><div class="ks">${dkey('<span lang="en">Check</span>','','data-d="check"')+dkey('<span lang="en">Sync</span>','','data-d="sync"')}</div>`);
 const ms=ST.messages.filter(m=>m.slug===DS).slice().reverse();let day='';
 const html=`<div class="thr">${ms.length?'':'<p class="dim">Henüz mesaj yok. Aşağıya bir görev yaz ya da boş bırakıp Gönder\'e bas: ajan sıradaki açık adımı yapar.</p>'}${ms.map(m=>{const dd=(m.at||'').slice(0,10),sep=dd!==day?`<div class="day">${dd.split('-').reverse().join('.')}</div>`:'';day=dd;return sep+detMsg(m);}).join('')}${on?`<div class="ms"><span class="wht cur">ajan çalışıyor · ${esc(p.agent.doing||'başlıyor')}</span></div>`:''}</div>`;
 const box=$('#d-thw'),near=box.scrollHeight-box.scrollTop-box.clientHeight<120;
 if(dput('d-thw',html)&&(near||!DSIG.seen)){box.scrollTop=box.scrollHeight;DSIG.seen=1;}
 $('#d-live').textContent=on?`çalışıyor · ${p.min} dk`:p.busy?`${p.busy} sürüyor`:`ajan: ${agentTxt(p)}`;}

async function detFetch(){const slug=DS;if(!slug)return;try{const r=await fetch('/api/project?slug='+encodeURIComponent(slug));if(r.ok&&DS===slug){DD=await r.json();detRender();}}catch(e){}}
function detTick(){if(DS){detRender();detFetch();}}
function openDetail(slug){if(!bySlug(slug))return;DS=slug;DD=null;DSIG={};DCK=0;SEL=slug;history.replaceState(null,'','#p/'+encodeURIComponent(slug));const el=$('#det');el.innerHTML=detShell();el.classList.add('on');detRender();detFetch();$('#d-in').focus();}
function closeDetail(){if(!DS)return;DS=null;$('#det').classList.remove('on');$('#det').innerHTML='';history.replaceState(null,'',location.pathname);render(true);}
async function detSend(resume){const inp=$('#d-in'),text=inp.value.trim(),j=await post('/api/agent',{slug:DS,on:true,task:text,resume});if(!j.error){inp.value='';say(resume?'ajana iletildi':'yeni oturum başladı');DSIG.seen=0;}}
/* silme: urunun slug adi yazilmadan tus acilmaz; klasor copa tasinir, GitHub ve SVN'e dokunulmaz */
function delOpen(on){const el=$('#del');el.classList.toggle('on',on);if(!on){el.innerHTML='';return;}const p=bySlug(DS),inside=p.path.startsWith(ST.root+'/')&&!p.path.slice(ST.root.length+1).includes('/');
 el.innerHTML=`<section class="pn">${sc}<h2>PROJEYİ SİL</h2><p class="tx"><b>${esc(p.name)}</b> fabrikadan çıkarılır: listeden, karar fişlerinden ve konuşmadan kalkar.</p>
  <ul class="tx"><li>${inside?`Klasör silinmez, çöpe taşınır: <span class="wr">runs/trash/${esc(p.slug)}-tarih/</span>. Oradan geri alabilirsin.`:`Klasöre dokunulmaz, fabrikanın dışında yaşıyor: <span class="wr">${esc(p.path)}</span>`}</li><li>GitHub reposu, SVN klasörü ve WordPress.org kaydı olduğu gibi kalır.</li><li>Kanıtlar ve harcama kaydı <span class="wr">runs/</span> içinde kalır.</li></ul>
  <div class="fi">${lg('Onay · slug adını yaz')}<input id="del-in" placeholder="${esc(p.slug)}" autocomplete="off" spellcheck="false"></div><div class="win" id="del-msg"><span class="s-na">$</span> bin/factory remove ${esc(p.slug)}</div>
  <div class="f"><button class="key" data-del="no">Vazgeç</button><button class="key go" data-del="yes" disabled>Sil</button></div></section>`;
 $('#del-in').addEventListener('input',e=>$('[data-del="yes"]').disabled=e.target.value.trim()!==p.slug);$('#del-in').focus();}
async function delRun(){const slug=DS,j=await post('/api/remove',{slug,typed:$('#del-in').value.trim()});if(j.error){$('#del-msg').innerHTML=`<span class="s-fail">${esc(j.error)}</span>`;return;}
 delOpen(false);closeDetail();SEL=null;NOW=null;await poll();NOW=MSG[0];render(true);say(j.trash?`${slug} silindi; klasör: ${j.trash}`:`${slug} fabrikadan çıkarıldı; klasöre dokunulmadı`);}
function detClick(t){const dl=t.closest('[data-del]');if(dl){dl.dataset.del==='yes'?delRun():delOpen(false);return true;}if(t.id==='del'){delOpen(false);return true;}
const ln=t.closest('[data-link]'),tk=t.closest('#det .tk'),b=t.closest('[data-d]');
 if(ln){window.open(ln.dataset.link,'_blank','noopener');return true;}
 if(tk){const m=tk.dataset.dm&&$(`#d-thw [data-m="${tk.dataset.dm}"]`);if(m)$('#d-thw').scrollTop=m.offsetTop-20;return true;}
 if(!b||!DS)return false;const a=b.dataset.d,inp=$('#d-in'),text=inp.value.trim(),cur=DD&&DD.checklist[Math.min(DCK,DD.checklist.length-1)],row=cur&&cur.rows.find(r=>r.n===b.dataset.n);
 const run=async(act,cmd='')=>{const j=await post('/api/action',{slug:DS,act,cmd});if(!j.error){say(`${CMD[act](DS,cmd)} → çalışıyor, sonuç konuşmaya düşecek`);DSIG.seen=0;}};
 if(a==='del')return delOpen(true),true;
 if(a==='close')closeDetail();
 else if(a==='prev'||a==='next'){const i=P.findIndex(x=>x.slug===DS);openDetail(P[(i+(a==='next'?1:-1)+P.length)%P.length].slug);}
 else if(a==='send')detSend(true);else if(a==='fresh')detSend(false);
 else if(a==='stop')post('/api/agent',{slug:DS,on:false}).then(()=>say('ajan durduruldu'));
 else if(a==='exec'){if(!text)say('önce komutu yaz, sonra Kanıt al');else{run('exec',text);inp.value='';}}
 else if(a==='ck'){DCK=+b.dataset.i;detRender();}
 else if(a==='rowexec'&&row)run('exec',row.command);
 else if(a==='rowagent'&&row)post('/api/agent',{slug:DS,on:true,resume:true,row:{title:cur.title,n:row.n}}).then(j=>{if(!j.error){say(`satır ${row.n} hedef olarak ajana verildi: bitiş koşulu satırın komutu`);DSIG.seen=0;}});
 else if(a==='diff'){NOW={id:'diff',k:'BİLGİ',slug:DS,who:bySlug(DS).name,at:ST.now,t:'git diff HEAD',lead:'',sections:[{heading:'FARK · izlenen dosyalar',pre:(DD&&DD.diff)||'İzlenen dosyalarda fark yok.'}]};openFull(true);}
 else if(a==='commit')post('/api/agent',{slug:DS,on:true,resume:true,task:AGENT_COMMIT}).then(j=>{if(!j.error){say('ajan commit önerisi hazırlıyor; komut fiş olarak gelecek');DSIG.seen=0;}});
 else if(a==='push')post('/api/ticket',{slug:DS,kind:'push'}).then(j=>{if(!j.error){say('push fişi düştü; onaylamadan çalışmaz');DSIG.seen=0;}});
 else if(['zip','svn','check','sync'].includes(a))run(a);
 return true;}
