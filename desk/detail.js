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
const SEC_OPEN={},MS_OPEN=new Set();
/* masanin tura vurdugu damga: kademe, satir, denetci. Baslikta kucuk rozetler olarak durur. */
function stampChips(m){const s=m.stamp;if(!s||s.tier==='yok')return'';const v=s.review&&s.review.verdict;
 return`<span class="chips"><i>${esc(s.tier)}</i><i class="${s.big?'bad':''}">${+s.lines||0} satır</i>${v?`<i class="${v==='ok'?'good':'bad'}">denetçi ${v==='ok'?'✓':v==='itiraz'?'itiraz':'okuyamadı'}</i>`:''}${(s.ratchet||[]).length?`<i class="bad">${s.ratchet.length} ihlal</i>`:''}</span>`;}
/* bir mesaj = bir ozet kart: baslik, tek cumle, grafikler. Ayrinti sekmelerde durur, istenince acilir.
   Eski mesajlar tek satira iner; tiklaninca acilir. */
function detMsg(m,last){if(m.kind==='SEN')return`<div class="ms me"><span class="dim">${hhmm(m.at)} · SEN</span><p class="wht">${esc(m.title)}</p></div>`;
 const secs=m.sections||[],kind=m.kind==='HATA'?'bad':m.kind==='ONAY'?'ask':'info',open=last||MS_OPEN.has(m.id)||D.some(d=>d.id===m.decision);
 const head=`<div class="mh" data-ms="${m.id}"><b class="kd">${KIND[m.kind]||'BİLGİ'}</b><span class="dim">${hhmm(m.at)} · ${esc(m.who).toLocaleUpperCase('tr')}</span><span class="sp"></span>${stampChips(m)}${m.stamp&&m.stamp.diff?`<button class="dfb" data-dif="${m.id}" title="Bu turun kod değişiklikleri">⇄ Diff</button>`:''}${last?'':`<u class="tg">${open?'−':'+'}</u>`}</div><h3 data-ms="${m.id}">${esc(m.title)}</h3>`;
 const cs=m.charts||[],facts=cs.filter(c=>c.type==='facts'||c.type==='meter'),rest=cs.filter(c=>!facts.includes(c));
 if(!open)return`<div class="ms card ${kind} shut" data-m="${m.id}">${head}${facts.length?`<div class="gx">${charts(facts.slice(0,1),m)}</div>`:''}</div>`;
 const cur=SEC_OPEN[m.id],sec=secs[cur],note=x=>x.heading==='DENETİM'?((m.stamp&&m.stamp.review&&m.stamp.review.findings)||[]).length:0;
 return`<div class="ms card ${kind}" data-m="${m.id}">${head}${m.lead?`<p class="ld">${esc(m.lead)}</p>`:''}
  ${cs.length?`<div class="gx">${charts([...facts,...rest],m)}</div>`:''}
  ${secs.length?`<div class="tabs">${secs.map((x,k)=>`<button class="tb ${k===cur?'on':''}" data-sec="${m.id}:${k}">${esc(x.heading)}${note(x)?`<em>${note(x)}</em>`:''}</button>`).join('')}</div>`:''}
  ${sec?`<div class="sec">${charts(sec.charts,m)}${txt(sec.text)}${sec.pre?`<pre>${esc(sec.pre)}</pre>`:''}</div>`:''}${ask(m)}</div>`;}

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
 dput('d-kit',(p.kit.length?`<div class="ls">${p.kit.slice(0,3).map(k=>`<div class="li" style="grid-template-columns:12px 1fr"><i class="lp warn"></i><span title="${esc(k)}">${esc(k)}</span></div>`).join('')}</div>`:`<span class="lmp"><i class="lp ok"></i><span class="tx">kit ok</span></span>`)+(DD&&DD.verify_run===false?`<span class="lmp"><i class="lp warn"></i><span class="tx">verify/run yok: tek doğrulama komutu</span></span>`:'')+kv([['Harcama',`$${tr(p.cost)} · ${tr(p.tok)} M token`],['Son kanıt',p.ev?`${p.evAge} · exit ${p.ev.exit}`:'yok',p.evst==='fail'?'wr':''],['Format',DD&&DD.format?`${DD.format.at.slice(0,10)} · ${DD.format.gaps} açıkla başladı`:'hiç denetlenmedi',DD&&DD.format?'':'wr']])+`<span class="sp"></span><div class="ks">${dkey('<span lang="en">Check</span>','','data-d="check"')+dkey('<span lang="en">Sync</span>','','data-d="sync"')+dkey('Format','','data-d="format"')}</div>`);
 const ms=ST.messages.filter(m=>m.slug===DS).slice().reverse();let day='';
 const lastAgent=[...ms].reverse().find(m=>m.kind!=='SEN');
 const html=`<div class="thr">${ms.length?'':'<p class="dim">Henüz mesaj yok. Aşağıya bir görev yaz ya da boş bırakıp Gönder\'e bas: ajan sıradaki açık adımı yapar.</p>'}${ms.map(m=>{const dd=(m.at||'').slice(0,10),sep=dd!==day?`<div class="day">${dd.split('-').reverse().join('.')}</div>`:'';day=dd;return sep+detMsg(m,m===lastAgent);}).join('')}${on?`<div class="ms"><span class="wht cur">ajan çalışıyor · ${esc(p.agent.doing||'başlıyor')}</span></div>`:''}</div>`;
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
/* ---- tur farki: bir mesajin anlattigi degisiklikler, dosya dosya, renkli ---- */
let DF=null,DFI=0,DFV='uni';
const KW={php:'abstract and array as break case catch class clone const continue declare default do echo else elseif empty endif endforeach extends final finally fn for foreach function global if implements include include_once instanceof interface isset list namespace new or private protected public require require_once return static switch throw trait try unset use var while yield true false null self parent',
 js:'async await break case catch class const continue default delete do else export extends finally for from function if import in instanceof let new of return static super switch this throw try typeof var void while yield true false null undefined',
 py:'and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield True False None self',
 sh:'if then else elif fi for in do done while until case esac function return exit local export set unset echo cd test read shift',
 css:'important media supports keyframes from to and not only',json:'true false null',kt:'val var fun class object interface when if else for while return import package private public protected override suspend data sealed companion null true false is in as try catch finally throw this super'};
const LANG=p=>{const e=(p.split('.').pop()||'').toLowerCase();return{php:'php',js:'js',mjs:'js',ts:'js',tsx:'js',jsx:'js',py:'py',sh:'sh',bash:'sh',css:'css',scss:'css',json:'json',kt:'kt',kts:'kt',java:'kt',md:'md',txt:'md',html:'html',htm:'html',yml:'sh',yaml:'sh'}[e]||(/(^|\/)(run|[a-z-]+\.sh)$/.test(p)?'sh':'');};
/* satir satir renklendirme: yorum, metin, sayi, anahtar sozcuk, degisken, cagri */
function hl(line,lang){if(!lang||lang==='md')return lang==='md'&&/^#{1,6} /.test(line)?`<span class="t-k">${esc(line)}</span>`:esc(line);
 const cm=lang==='py'||lang==='sh'?'#.*$':lang==='css'||lang==='json'?'\\/\\*.*?\\*\\/':lang==='html'?'<!--.*?-->':lang==='php'?'\\/\\/.*$|#.*$|\\/\\*.*?(?:\\*\\/|$)|^\\s*\\*.*$':'\\/\\/.*$|\\/\\*.*?(?:\\*\\/|$)|^\\s*\\*.*$';
 const re=new RegExp(`(${cm})|("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*'|\`(?:[^\`\\\\]|\\\\.)*\`)|(\\$[A-Za-z_][\\w]*)|(\\b\\d[\\d_.]*(?:px|em|rem|ms|s|%)?\\b)|([A-Za-z_][\\w-]*)(?=\\s*\\()|([A-Za-z_][\\w]*)|(<\\/?[A-Za-z][\\w-]*|\\/?>)`,'g');
 const kw=new Set((KW[lang]||'').split(' '));let out='',at=0,m;
 while((m=re.exec(line))){out+=esc(line.slice(at,m.index));at=m.index+m[0].length;const t=m[0];
  out+=m[1]?`<span class="t-c">${esc(t)}</span>`:m[2]?`<span class="t-s">${esc(t)}</span>`:m[3]?`<span class="t-v">${esc(t)}</span>`:m[4]?`<span class="t-n">${esc(t)}</span>`:m[5]?(kw.has(t)?`<span class="t-k">${esc(t)}</span>`:`<span class="t-f">${esc(t)}</span>`):m[6]?(kw.has(t)?`<span class="t-k">${esc(t)}</span>`:esc(t)):`<span class="t-k">${esc(t)}</span>`;if(!t)re.lastIndex++;}
 return out+esc(line.slice(at));}
/* git diff metni -> dosyalar, parcalar, satirlar (eski ve yeni satir numarasiyla) */
function parseDiff(text){const files=[];let f=null,h=null,a=0,b=0;
 for(const l of String(text||'').split('\n')){
  if(l.startsWith('diff --git ')){const m=l.match(/^diff --git a\/(.*) b\/(.*)$/);f={path:m?m[2]:l.slice(11),from:m?m[1]:'',add:0,del:0,hunks:[],kind:'M',bin:false};files.push(f);h=null;continue;}
  if(!f)continue;
  if(l.startsWith('new file'))f.kind='A';else if(l.startsWith('deleted file'))f.kind='D';else if(l.startsWith('rename to '))f.kind='R';else if(l.startsWith('Binary files'))f.bin=true;
  if(l.startsWith('@@')){const m=l.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)$/);a=m?+m[1]:0;b=m?+m[2]:0;h={head:l,ctx:m?m[3].trim():'',rows:[]};f.hunks.push(h);continue;}
  if(!h||l.startsWith('\\'))continue;
  if(l[0]==='+'){h.rows.push({t:'add',b:b++,s:l.slice(1)});f.add++;}else if(l[0]==='-'){h.rows.push({t:'del',a:a++,s:l.slice(1)});f.del++;}else if(l[0]===' ')h.rows.push({t:'ctx',a:a++,b:b++,s:l.slice(1)});}
 return files;}
function difBody(f){if(!f)return'<p class="dfe">Bu turda değişen dosya yok.</p>';if(f.bin)return'<p class="dfe">İkili dosya: içerik gösterilmiyor.</p>';const lang=LANG(f.path);
 const row=(r)=>`<tr class="${r.t}"><td class="n">${r.a??''}</td><td class="n">${r.b??''}</td><td class="s">${r.t==='add'?'+':r.t==='del'?'-':' '}</td><td class="c">${hl(r.s,lang)||' '}</td></tr>`;
 const split=h=>{const out=[];let i=0;const R=h.rows;while(i<R.length){if(R[i].t==='ctx'){out.push([R[i],R[i]]);i++;continue;}const d=[],a=[];while(i<R.length&&R[i].t==='del')d.push(R[i++]);while(i<R.length&&R[i].t==='add')a.push(R[i++]);for(let k=0;k<Math.max(d.length,a.length);k++)out.push([d[k],a[k]]);}
  return out.map(([l,r])=>`<tr><td class="n ${l&&l.t==='del'?'del':''}">${l?l.a??'':''}</td><td class="c ${l?(l.t==='del'?'del':''):'nil'}">${l?hl(l.s,lang)||' ':''}</td><td class="n ${r&&r.t==='add'?'add':''}">${r?r.b??'':''}</td><td class="c ${r?(r.t==='add'?'add':''):'nil'}">${r?hl(r.s,lang)||' ':''}</td></tr>`).join('');};
 return f.hunks.map(h=>`<div class="hk"><div class="hh">${esc(h.head.replace(/^(@@[^@]*@@).*$/,'$1'))}<span>${esc(h.ctx)}</span></div><table class="${DFV}">${DFV==='uni'?h.rows.map(row).join(''):split(h)}</table></div>`).join('')||'<p class="dfe">Yalnızca dosya kipi ya da adı değişti.</p>';}
function difDraw(){const el=$('#dif');if(!DF)return;const fs=DF.files,f=fs[DFI],add=fs.reduce((n,x)=>n+x.add,0),del=fs.reduce((n,x)=>n+x.del,0),mx=Math.max(1,...fs.map(x=>x.add+x.del));
 el.innerHTML=`<section class="dfw"><header><div><b>${esc(DF.title)}</b><span>${esc(DF.who)} · ${esc((DF.at||'').replace('T',' ').slice(0,16))} · ${fs.length} dosya · <i class="ad">+${add}</i> <i class="dl">-${del}</i></span></div>
   <span class="seg2"><button class="${DFV==='uni'?'on':''}" data-dfv="uni">Tek sütun</button><button class="${DFV==='spl'?'on':''}" data-dfv="spl">Yan yana</button></span><button class="x" data-dfx="1" aria-label="Kapat">Esc ✕</button></header>
  <div class="dfm"><nav>${fs.map((x,i)=>`<button class="${i===DFI?'on':''}" data-dfi="${i}"><b class="k${x.kind}">${x.kind}</b><span title="${esc(x.path)}"><u>${esc(x.path.includes('/')?x.path.slice(0,x.path.lastIndexOf('/')+1):'')}</u>${esc(x.path.split('/').pop())}</span><em><i class="ad" style="flex:${x.add}"></i><i class="dl" style="flex:${x.del}"></i><i style="flex:${mx-x.add-x.del}"></i></em><small><i class="ad">+${x.add}</i> <i class="dl">-${x.del}</i></small></button>`).join('')}</nav>
   <article><div class="fh"><b>${f?esc(f.path):''}</b>${f&&f.kind==='R'?`<span>← ${esc(f.from)}</span>`:''}<span class="sp"></span><span>${f?LANG(f.path)||'düz metin':''} · ↑↓ dosya değiştirir</span></div><div class="fb">${difBody(f)}</div></article></div></section>`;}
async function difOpen(id){const el=$('#dif');if(id==null){el.classList.remove('on');el.innerHTML='';DF=null;return;}
 let j;try{j=await(await fetch('/api/diff?id='+encodeURIComponent(id))).json();}catch(e){j={error:'masa yanıt vermedi'};}
 if(j.error){say(j.error);return;}DF={...j,files:parseDiff(j.diff)};DFI=0;el.classList.add('on');difDraw();}
addEventListener('keydown',e=>{if(!DF)return;if(e.key==='ArrowDown'||e.key==='j'){DFI=Math.min(DF.files.length-1,DFI+1);difDraw();e.preventDefault();}if(e.key==='ArrowUp'||e.key==='k'){DFI=Math.max(0,DFI-1);difDraw();e.preventDefault();}});
function detClick(t){const db=t.closest('[data-dif]');if(db){difOpen(db.dataset.dif);return true;}
 if($('#dif').classList.contains('on')){const fi=t.closest('[data-dfi]'),fv=t.closest('[data-dfv]');if(fi){DFI=+fi.dataset.dfi;difDraw();}else if(fv){DFV=fv.dataset.dfv;difDraw();}else if(t.closest('[data-dfx]')||t.id==='dif')difOpen(null);return true;}
const dl=t.closest('[data-del]');if(dl){dl.dataset.del==='yes'?delRun():delOpen(false);return true;}if(t.id==='del'){delOpen(false);return true;}
const ln=t.closest('[data-link]'),tk=t.closest('#det .tk'),b=t.closest('[data-d]');
 const sc2=t.closest('#d-thw [data-sec]'),mh=t.closest('#d-thw [data-ms]'),st=t.closest('#d-thw .g-steps i');
 if(sc2){const [id,k]=sc2.dataset.sec.split(':');SEC_OPEN[id]=SEC_OPEN[id]===+k?-1:+k;detRender();return true;}
 if(mh&&!t.closest('button')){const id=+mh.dataset.ms;MS_OPEN.has(id)?MS_OPEN.delete(id):MS_OPEN.add(id);detRender();return true;}
 if(st){st.classList.toggle('open');return true;}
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
 else if(a==='format')post('/api/format',{slug:DS}).then(j=>{if(!j.error){say('Format denetimi başladı: ajan ürünü fabrikanın güncel formatıyla karşılaştırıyor');DSIG.seen=0;}});
 else if(['zip','svn','check','sync'].includes(a))run(a);
 return true;}
