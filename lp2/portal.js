'use strict';
const ARRIVAL=new URLSearchParams(location.search);
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const escapeText=v=>String(v??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const CATS={all:'すべて',supply:'備蓄・物流',shelter:'避難所用品',toilet:'災害用トイレ',power:'電源・空調',operations:'運営・防災DX'};
const STAGES={all:'検討状況',plan:'課題を検討中',budget:'予算編成中',coop:'民間連携を募集',ready:'整備・運用段階'};
const AREAS=['北海道','関東','中部','近畿','四国','九州'];
const keyOf=id=>CASES.find(c=>c.key===id);
let CASES=LIBRARY.rows.slice(),access='visitor',documentKey='',activeLead=null,detour='',pending=null;
const sample=()=>CASES.find(c=>c.free);
const locName=c=>c.shown?[c.pref,c.city].filter(Boolean).join(' '):c.area+'エリア';
const fullDate=c=>c.date?c.date.split('-').map((s,i)=>Number(s)+'年月日'[i]).join(''):'随時受付';
const docsDate=c=>c.date?c.date.replaceAll('-','.'):'随時受付';
const sourceStamp=c=>c.src+'　'+fullDate(c);
function highlighted(c){return c.signal?escapeText(c.fact).replace(c.signal,'<mark>'+escapeText(c.signal)+'</mark>'):escapeText(c.fact)}
function track(action,subject='',key=''){
 document.dispatchEvent(new CustomEvent('portal:action',{detail:{action,subject,key,access}}))
}
const tokyoDay=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const expired=c=>Boolean(c.end && c.end<tokyoDay());
const label=c=>expired(c)?'募集期間終了':c.label;
const step=c=>expired(c)?'募集終了':STAGES[c.stage];
const opt=(key,label,selected)=>`<option value="${escapeText(key)}"${selected?' selected':''}>${escapeText(label)}</option>`;
const button=(act,text,style='secondary',id='',ic='')=>`<button type="button" class="btn ${style}" data-act="${act}" data-id="${id}">${ic?icon(ic):''}${text}</button>`;
const entryLink=(url,text)=>`<a class="srcLink" href="${url}" target="_blank" rel="noopener noreferrer">${text}${icon('link')}</a>`;
const saveKey='c47:bosai:saved-v2';
let saved=new Set(), persist=true;
try{saved=new Set(JSON.parse(localStorage.getItem(saveKey)||'[]').filter(keyOf))}catch{persist=false}
let topic='all',viewMode='grid',limit=6,items=[],noticeTimer,searchTimer,mode='',selectedCase='',fromPanel='',returnElement=null,compareKeys=[],requestRows=[];
const panel=$('#panel'),inside=$('#dialog-in');
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('shown');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>t.classList.remove('shown'),2900)}
function syncSave(){
 $('#nSave').textContent=saved.size;$('.saved').setAttribute('aria-label',`保存した候補 ${saved.size}件を確認`);
 $$('[data-act="save"]').forEach(b=>{
   const yes=saved.has(b.dataset.id), title=yes?'保存を解除':'候補に保存';
   b.setAttribute('aria-pressed',String(yes));b.setAttribute('aria-label',locName(keyOf(b.dataset.id))+' '+title);
   b.title=title;
   if(b.classList.contains('bookmark'))b.innerHTML=icon('mark')+'<span>'+(yes?'保存済み':'保存')+'</span>';
   if(b.classList.contains('wideSave'))b.innerHTML=icon('mark')+(yes?'保存済み':'候補に保存');
 })
}
function toggleSave(k){
 if(!keyOf(k))return;
 const un=saved.has(k);if(un)saved.delete(k);else saved.add(k);
 try{localStorage.setItem(saveKey,JSON.stringify([...saved]))}catch{persist=false}
 syncSave();
 if(mode==='saved'){compareKeys=compareKeys.filter(i=>saved.has(i));savedPage(false)}
 toast(un?'候補から外しました':persist?'保存しました。「保存」で見返せます':'この画面を開いている間だけ保存します')
}
function clean(s){return String(s).normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,v=>String.fromCharCode(v.charCodeAt(0)-96)).replaceAll('段ぼーる','だんぼーる').replaceAll('ぱーてーしょん','ぱーてぃしょん').replaceAll('防災ぐっず','防災用品').replaceAll('でじたる化','でじたる')}
const queryText=c=>clean(['防災',c.area,c.title,c.lead,c.tags,CATS[c.cat],step(c),label(c),c.src,c.shown?[c.pref,c.city,c.fact,c.terms,c.product,c.doc].join(' '):''].join(' '));
 let draftFilter=null;
 function tally({kind=topic,region=$('#region').value,stage=$('#stage').value,q=$('#q').value}={}){
  const words=clean(q.trim()).split(/[\s、,　]+/).filter(Boolean);
  return CASES.filter(c=>(kind==='all'||c.cat===kind)&&(region==='all'||c.area===region)&&(stage==='all'||(c.stage===stage&&!(stage==='coop'&&expired(c))))&&words.every(w=>queryText(c).includes(w)));
 }
 function filterCases(){
  const r=tally(),sort=$('#sort').value;
  if(sort==='recent')r.sort((a,b)=>b.date.localeCompare(a.date));
  else if(sort==='area')r.sort((a,b)=>AREAS.indexOf(a.area)-AREAS.indexOf(b.area)||locName(a).localeCompare(locName(b),'ja'));
  return r
 }
 function drawPicker(){
  $('#topics').innerHTML=Object.entries(CATS).map(([k,v])=>`<button type="button" data-topic="${k}" aria-pressed="false"><span class="pickArt">${illustration(k)}</span><span class="pickLabel">${k==='all'?'すべて':v}</span><small></small><span class="choiceTick">${icon('check')}</span></button>`).join('');
 }
 function syncPicker(){
  const n=Number($('#region').value!=='all')+Number($('#stage').value!=='all');
  $('#filtersOpen').classList.toggle('is-set',!!n);
  $('#nFilters').hidden=!n;$('#nFilters').textContent=n;
  $('#resetCond').hidden=topic==='all'&&!n&&!$('#q').value.trim();
  $$('#topics button').forEach(b=>{
    const k=b.dataset.topic,count=tally({kind:k}).length;
    b.setAttribute('aria-pressed',String(k===topic));
    b.setAttribute('aria-label',CATS[k]+' '+count+'件'+(k!=='all'&&k===topic?'、もう一度選ぶと解除':''));
    b.querySelector('small').textContent=count+'件';
    b.classList.toggle('muted',count===0);
  });
  const budget=CASES.filter(c=>c.stage==='budget').length;
  $('#budgetJump').hidden=!budget;$('#faq-budget .faqAction').hidden=!budget;$('#budgetN').textContent=budget;
  $('#budgetJump').setAttribute('aria-label','予算編成中の'+budget+'件を見る');
 }
 function showMatches(focus=false,direct=false){
  const header=$('#site-head').getBoundingClientRect().height;
  const rect=s=>$(s).getBoundingClientRect();
  const isSmall=innerWidth<=765, foot=rect('#mobilebar').height;
  const first=$('#results-list .card')||$('#results-list');
  const end=first.getBoundingClientRect().bottom;
  const room=innerHeight-header-foot-16;
  const fits=end-rect('#find').top<=room;
  const fast=$('#stage').value==='budget'&&isSmall;
  let anchor='#find';
  if(focus)anchor='#results';
  else if((fast||!fits)&&isSmall)anchor='#finder';
  else if(!fits&&room<505)anchor='#applied';
  if(anchor==='#applied'&&$('#applied').hidden)anchor='#results';
  // Ignore the picker's entrance translation when loading a filtered URL.
  const dy=anchor==='#finder'||anchor==='#applied'?rect('#picker').top-rect('#find').top:0;
  const y=Math.max(0,window.scrollY+rect(anchor).top-dy-header-(anchor==='#find'?12:8));
  if(Math.abs(window.scrollY-y)>3)window.scrollTo({top:y,behavior:direct||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 function jumpBudget(){
   topic='all';$('#q').value='';$('#region').value='all';$('#stage').value='budget';
   $('#sort').value='initial';render();showMatches(false);track('quick','budget')
 }
 function filterSheet(){
   mode='filters';draftFilter={region:$('#region').value,stage:$('#stage').value,kind:topic,q:$('#q').value.trim()};
   const stageInfo={all:'',plan:'議会の発言や、見直しの方針がある',budget:'予算が決まる前の検討案や要求が出ている',coop:'企業からの協力や提案を募っている',ready:'設備の導入や、運用・更新が進んでいる'};
   const pick=(group,k,caption,sub='')=>`<button type="button" data-group="${group}" data-pick="${k}" aria-pressed="false"><span class="pickName">${caption}${sub?`<small>${sub}</small>`:''}</span><span class="num"></span>${icon('check')}</button>`;
   const body=`<div class="filterSheet">
    <div id="filtersWithin"></div>
    <fieldset><legend>${icon('pin')}地域</legend><div class="regionGrid">${['all',...AREAS].map(k=>pick('region',k,k==='all'?'全国':k)).join('')}</div></fieldset>
    <fieldset><legend>${icon('steps')}検討状況</legend><div class="stages">${Object.keys(STAGES).map(k=>pick('stage',k,k==='all'?'すべての段階':STAGES[k],stageInfo[k])).join('')}</div></fieldset>
    </div>`;
   mount('条件で絞り込む',body,button('clearFilters','条件をクリア','softReset')+button('confirmFilters','結果を見る','primary'),'','filterDialog');
   drawFilters()
 }
 function drawFilters(){
   const d=draftFilter, count=tally(d).length;
   const within=$('#filtersWithin'),have=[d.kind==='all'?'':CATS[d.kind],d.q?'「'+escapeText(d.q)+'」':''].filter(Boolean);
   within.hidden=!have.length;
   within.innerHTML=have.length?`<span>${have.join('・')} の中から選択</span><button data-act="allFields">外す</button>`:'';
   $$('.filterSheet [data-group]').forEach(btn=>{
     const {group,pick}=btn.dataset;
     const n=tally({...d,[group]:pick}).length;
     btn.setAttribute('aria-pressed',String(d[group]===pick));
     btn.querySelector('.num').textContent=n+'件';
     btn.classList.toggle('zero',n===0);
   });
   const ok=$('[data-act=confirmFilters]');
   ok.disabled=count===0;ok.textContent=count?count+'件の候補を見る':'該当する候補は0件';
   ok.setAttribute('aria-live','polite')
 }
 function confirmFilters(){
   if(!draftFilter||!tally(draftFilter).length)return;
   const {region,stage,q,kind}=draftFilter;
   $('#region').value=region;$('#stage').value=stage;$('#q').value=q;topic=kind;
   closePanel();render();showMatches();track('filter_apply',stage)
 }
 function matchingHelp(){
   const suggestions=[];
   if($('#q').value.trim())suggestions.push(['q','キーワードを外す',tally({q:''}).length]);
   if($('#region').value!=='all')suggestions.push(['region','全国で探す',tally({region:'all'}).length]);
   if($('#stage').value!=='all')suggestions.push(['stage','ほかの段階も含める',tally({stage:'all'}).length]);
   if(topic!=='all')suggestions.push(['topic','全分野で探す',tally({kind:'all'}).length]);
   const best=suggestions.find(x=>x[2]>0);
   const retry=best?`<button class="btn secondary" data-clear="${best[0]}">${best[1]}（${best[2]}件）</button>`:'';
   return empty('条件に合う候補がありません','「備蓄」「トイレ」など短い言葉で検索するか、条件を広げてください。',`<div class="tryAgain">${retry}${button('reset','全'+LIBRARY.total+'件に戻す','primary')}</div>`)
 }
function urlSet(k=''){
 const next=new URL(location.href);next.search='';if(next.hash==='#find'||next.hash==='#results')next.hash='';
 for(const [n,v] of Object.entries({q:$('#q').value.trim(),region:$('#region').value,stage:$('#stage').value,topic,sort:$('#sort').value,view:viewMode,case:k})){
  if(v&&!['all','initial','grid'].includes(v))next.searchParams.set(n,v)
 }
 try{history.replaceState(history.state,'',next)}catch{}
}
function readParams(){
 const p=new URL(location.href).searchParams;
 $('#q').value=(p.get('q')||'').slice(0,76);
 for(let id of ['region','stage','sort']){
  let obj=$('#'+id),val=p.get(id);
  if([...obj.options].some(o=>o.value===val))obj.value=val;
 }
 if(Object.hasOwn(CATS,p.get('topic')))topic=p.get('topic');
 if(p.get('view')==='list')viewMode='list';
 return keyOf(p.get('case'));
}

function bookmark(i){return `<button type="button" class="bookmark" data-act="save" data-id="${i}">${icon('mark')}</button>`}
function headline(c){return [c.title.slice(0,c.splitAt),c.title.slice(c.splitAt)].map(s=>'<span class="phrase">'+escapeText(s)+'</span>').join('<wbr>')}
 function mask(){return `<span class="maskedName" aria-label="自治体名は申込後に表示"><i></i>${icon('lock')}</span>`}
 function locality(c,compact=false){return c.shown?escapeText(locName(c)):escapeText(c.area)+(compact?' ':'エリア ')+mask()}
 function badge(c){return `<span class="pill ${expired(c)?'ready':c.stage}">${label(c)}</span>`}
 function card(c,i){
   const example=c.free&&access!=='trial', opened=!!c.shown;
   const title=example?'根拠と提案例を読む':opened?'詳細を見る':'概要を見る';
   return `<article class="card ${example?'example':opened?'revealed':'masked'}" data-card="${c.key}" style="--i:${Math.min(i%6,5)}">
     <div class="specimen">
       <div class="badges">${example?`<span class="canRead">${icon('open')}登録不要</span>`:'' }<span class="pill ${expired(c)?'ready':c.stage}">${step(c)}</span>${example?'':`<span class="type">${icon(c.cat)}${CATS[c.cat]}</span>`}</div>
       ${bookmark(c.key)}
     </div>
     <div class="blurb"><h3><button data-act="detail" data-id="${c.key}" aria-label="${escapeText(locName(c)+'、'+c.title+'。'+(example?'登録不要。':opened?'':'自治体名は非公開です。')+title)}">${headline(c)}</button></h3>
       <p>${c.lead}</p>
       <div class="meta-row">${icon('doc')}<span>${c.src}</span><time${c.date?' datetime="'+c.date+'"':''}>${fullDate(c)}</time></div>
     </div>
     <div class="cardfoot">
       <span class="sourcecity">${icon('pin')}${locality(c,true)}</span>
       <b>${example?icon('book'):opened?icon('eye'):''}${title}</b>
     </div></article>`
 }
 function ctas(where='',k=''){
   const compact=where==='compact',tall=where==='detail',air=where==='hero', delivered=access==='document';
   if(access==='trial')return button('saved','保存した候補','secondary','','mark')+button('export','CSVで取得','primary','','download');
   const path=delivered?'report':'document';
   const doc=delivered?'請求した資料':air?'資料請求':'資料を請求';
   if(compact||tall){
    const a=delivered?'もう一度読む':'紹介資料をメールで';
    return `<button type="button" data-act="${path}" data-id="${delivered?documentKey:k}" class="btn secondary routeBtn"><span>${a}</span><strong>${icon('doc')}${delivered?'資料を見る':'資料請求'}</strong></button>
    <button type="button" data-act="trial" data-id="${k}" class="btn orange routeBtn"><span>最大5自治体を分析</span><strong>2週間無料で試す</strong></button>`
   }
   return button(path,doc,'secondary '+(air?'reserve':''),delivered?documentKey:k,'doc')+button('trial','2週間無料で試す','orange '+(air?'reserve':''),k)
 }
 function lockedCard(c){
   const rows=[['home','自治体名'],['doc','出典・原文リンク'],['bubble','提案と質問の例']];
   const offered=access==='document';
   return `<div class="confidential">
    <div class="confHead"><span>${icon('lock')}</span><div><h4>${offered?'ほかの自治体も詳しく見る':'この提案先の詳細は非公開です'}</h4><p>${offered?'全件の詳細は無料トライアルで読めます。':'自社の提案先は、無料トライアルのデモ環境で分析できます。'}</p></div></div>
    <div class="ghost">${rows.map(([ic,txt],i)=>`<div><b>${icon(ic)}${txt}</b><span aria-hidden="true" class="conceal i${i}"><i></i><i></i><i></i></span></div>`).join('')}</div></div>
    <div class="exampleBox"><button data-act="sample">${icon('book')}<span>登録せずに柏市の例を読む</span></button></div>`
 }
 function budgetMeaning(c){
  const labelMap={plan:'課題や方針の検討',budget:'予算編成中',ready:'整備・運用',coop:'民間連携の募集'};
  const msg={plan:'予算が決まったかは、追加の資料で確認が必要です。',budget:'予算が決まる前に、必要な機能や費用の目安を伝える機会です。',coop:'自治体が企業からの提案を受け付けています。',ready:'追加の整備や、導入後の運用支援に着目できます。'};
  const lead=expired(c)?'この募集期間は終了しました。':msg[c.stage];
  return `<div class="phaseNote ${c.stage}">${icon(c.stage==='budget'?'wallet':c.stage==='coop'?'flag':'steps')}<div><b>${expired(c)?'募集終了':labelMap[c.stage]}</b><p>${lead}</p></div></div>`
 }
 function repaintActions(){
  const all=access==='trial', received=access==='document', n=items.length;
  const link=action=>`<button data-act="${action}" class="inlineLink">${action==='sample'?'柏市の例を読む':'体験をリセット'}</button>`;
  $('#checked').textContent=fullDate({date:LIBRARY.checked})+' 資料確認';
  $('#access-info').hidden=!all&&!received&&(!n||items.slice(0,limit).some(c=>c.free));
  $('#access-info').innerHTML=all||received
    ?`<span>${icon('check')}${all?'トライアル体験中　柏市以外は仮名':'資料請求済み　'+locName(keyOf(documentKey))+'を公開'}</span>${link('restart')}`
    :`<span>${icon('open')}登録不要の公開例</span>${link('sample')}`;
  $('#access-info').classList.toggle('activeAccess',all||received);
  $('#head-actions').innerHTML=all?button('export','CSVで取得','primary reserve','','download'):ctas('hero');
  $('#mobilebar').innerHTML=ctas('compact');
  $('#q').placeholder=all?'商材・自治体名で検索':innerWidth<985?'例：発電機、備蓄':'キーワード検索（例：発電機、備蓄）';
  $('#q').setAttribute('aria-label',all?'商材や自治体名で検索':'商材や課題をキーワードで検索');
  $('#takeaway').hidden=!n;
  $('#takeCopy').innerHTML=all
   ?`<h2>営業会議で使える${n}件の候補リスト</h2><p>確認版では柏市以外は仮名です。担当課への質問例とあわせて保存できます。</p>`
   :`<h2>自社の提案先を、根拠と一緒に比較。</h2><p>無料トライアルでは、御社専用のデモ環境で、最大5自治体の分析を2週間お試しいただけます。</p>`;
  $('#takeAction').innerHTML=all?button('export','この'+n+'件を取得','primary','','download'):button('trial','2週間無料で試す','orange');
  $('#last-actions').innerHTML=all?`<h2>次に訪ねたい自治体を選びましょう。</h2><p>保存した候補を並べて、提案する順番を考えられます。</p><div class="pairBtns">${button('saved','保存した候補を見る','secondary','','mark')+button('export','CSVで取得','primary','','download')}</div><small>確認版の体験中です。実際の利用開始や送信はありません。</small>`
   :`<h2><span class="phrase">自社の商材なら、</span><wbr><span class="phrase">どこに提案できる？</span></h2><p>1件を詳しく知りたい方は資料請求。<wbr>自社の商材で試したい方は無料トライアルへ。</p><div class="pairBtns">${ctas()}</div>`;
  $$('.menuAction').forEach((el,i)=>{el.dataset.act=all?(i?'restart':'export'):i?'trial':received?'report':'document';el.textContent=all?(i?'体験をリセット':'CSVで取得'):i?'無料トライアル':received?'請求した資料を見る':'資料請求'})
 }
function empty(text,desc,btn){return `<div class="empty"><div>${icon('search')}</div><h3>${text}</h3><p>${desc}</p>${btn}</div>`}
function applied(){
 const k=$('#q').value.trim(),chips=[['q',k?'「'+k+'」':''],['region',$('#region').value==='all'?'':$('#region').value],['stage',$('#stage').value==='all'?'':STAGES[$('#stage').value]],['topic',topic==='all'?'':CATS[topic]]].filter(([,v])=>v);
 const holder=$('#applied');holder.hidden=!chips.length;
 holder.innerHTML=chips.map(([id,v])=>`<button data-clear="${id}" aria-label="${escapeText(v)}を解除">${escapeText(v)}${icon('x')}</button>`).join('')+(chips.length>1?'<button class="textbtn" data-act="reset">すべて解除</button>':'')
}
function render(resetLimit=true,update=true){
 clearTimeout(searchTimer);
 if(resetLimit)limit=6;
 items=filterCases();
 const shown=items.slice(0,limit),n=items.length;
 $('#count').innerHTML=`<b>${n}</b>件${n===LIBRARY.total?'<span> ／ '+LIBRARY.cities+'自治体</span>':''}`;
 $('#res-title').textContent='提案先の候補';
 syncPicker();
 $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===viewMode)));
 const list=$('#results-list');
 list.className=n?'cards '+viewMode:'noResult';
 list.innerHTML=n?shown.map(card).join(''):matchingHelp();
 const more=items.length-shown.length;
 $('.load').hidden=more<=0;
 $('#more').innerHTML=more>0?`さらに${Math.min(more,6)}件を見る <span>（残り${more}件）</span>${icon('down')}`:'';
 repaintActions();applied();syncSave();if(update)urlSet();
}
function reset(){topic='all';$('#q').value='';$('#stage').value=$('#region').value='all';render()}
function revealResults(){showMatches(false)}
function setMenu(open){$('#burger').setAttribute('aria-expanded',open);$('#nav').classList.toggle('open',open);$('#burger').innerHTML=icon(open?'x':'menu')}
function mount(title,body,foot='',back='',size=''){
 if(!panel.open){
   try{
     const target=new URL(location.href),listing=new URL(location.href);
     listing.searchParams.delete('case');
     history.replaceState(null,'',listing);history.pushState({portalPanel:true},'',target);
   }catch{}
 }
 if(!panel.open){returnElement=document.activeElement;document.documentElement.classList.add('modalOpen')}
 panel.className=size;
 inside.innerHTML=`<header class="modal-head">${back?`<button data-act="${back}" class="back" aria-label="前の画面に戻る">${icon('left')}</button>`:''}<h2 id="panel-title">${title}</h2><button type="button" class="close" data-act="close" aria-label="閉じる">${icon('x')}</button></header>
 <div class="modal-main" tabindex="0">${body}</div>${foot?`<div class="modal-foot">${foot}</div>`:''}`;
 syncSave();
 if(!panel.open)panel.showModal();
 $('.modal-main').scrollTop=0;$('.modal-head .close').focus({preventScroll:true});
}

 function closePanel(byHistory=false){
  pending?.abort();pending=null;
  if(panel.open)panel.close();document.documentElement.classList.remove('modalOpen');
  if(selectedCase)urlSet();
  if(!byHistory&&history.state?.portalPanel){try{history.back()}catch{}}
  mode='';selectedCase='';fromPanel='';draftFilter=null;activeLead=null;requestRows=[];detour='';inside.innerHTML='';
  $('#printSheet').replaceChildren();
  if(returnElement?.isConnected)returnElement.focus({preventScroll:true})
 }
 function stamp(c){return `<p class="proofdate">${icon('doc')}${sourceStamp(c)}${c.end?'　締切 '+fullDate({date:c.end}):''}</p>`}
 function factLinks(c){if(c.example)return `<div class="cite"><strong>確認版では自治体名は仮名です。</strong><small>出典の表示例は柏市の公開例で確認できます。</small></div>`;return `<div class="cite"><strong>${entryLink(c.url,c.doc+(/\.pdf/i.test(c.url)?'（PDF）':''))}</strong><small>${c.spot}</small>${c.extra?entryLink(c.extra,c.extraLabel):''}${c.prior?entryLink(c.prior,c.priorLabel):''}</div>`}
 function freeLink(){return `<button class="inlineLink peek" data-act="sample">${icon('eye')}登録なしで柏市の事例を読む</button>`}
 function proof(c){return `<section class="proof"><h4>${icon('doc')}公開資料で確認できたこと</h4><p>${highlighted(c)}</p>${factLinks(c)}</section>
   <div class="money"><h4>${icon('wallet')}予算はどこまで決まった？</h4><p>${c.budget}</p></div>
   <section class="pitch"><div class="idea">営業担当者の仮説</div><h4>最初に担当課へ聞くなら</h4><p class="question">${c.ask}</p><strong>${c.product}の提案例</strong><p>${c.pitch}</p></section>`}
 function detail(k,keep=false){
  const c=keyOf(k);if(!c)return;
  if(!keep){fromPanel=mode==='saved'?'savedReturn':'';detour=''}
  mode='detail';selectedCase=k;urlSet(k);
  track('open',c.shown?'detail':'teaser',c.key);
  const pair=c.shown&&CASES.find(t=>t.shown&&t.city===c.city&&t.key!==k);
  const another=pair||CASES.find(t=>t.cat===c.cat&&t.key!==k&&!t.shown)||CASES.find(t=>t.cat===c.cat&&t.key!==k);
  const intro=`<div class="case-top"><div class="case-tag">${icon('pin')}${locality(c)} ${c.shown?badge(c):''}</div>${bookmark(k)}</div>
   <h3 class="case-name">${headline(c)}</h3>${stamp(c)}
   ${expired(c)?'<p class="warn">この資料に記載された募集期間は終了しました。</p>':''}`;
  const content=c.shown?
   `${c.free&&access!=='trial'?'<div class="exampleNote">'+icon('open')+'登録なしで全文を読める公開例です。</div>':''}${proof(c)}
   ${another&&!detour?`<button class="sibling" data-act="nextDetail" data-id="${another.key}"><span>${pair?'同じ自治体の別テーマ':'同じ分野の別の候補'}<b>${locName(another)}　${another.title}</b></span>${icon(another.shown?'doc':'lock')}</button>`:''}
   ${access!=='trial'&&c.free?`<div class="sampleNext"><strong>自社の商材で試したい方へ</strong><p>無料トライアルでは、御社専用のデモ環境で分析できます。</p></div>`:''}`
   :`<p class="teaser">${c.lead}</p>${budgetMeaning(c)}${lockedCard(c)}`;
  let actions=access==='trial'?button('save','候補に保存','secondary wideSave',k,'mark')+button('export','1件をCSV保存','primary','one','download'):ctas(c.shown?'':'detail',c.free?detour:k);
  if(detour&&c.free)actions=button('returnLocked','元の候補に戻る','secondary')+button(access==='document'?'trial':'document',access==='document'?'全件を無料で試す':'資料を請求','primary',detour,'doc');
  mount(c.free&&access!=='trial'?'柏市の公開例':'提案先の詳細',intro+content,actions,detour&&c.free?'returnLocked':fromPanel,c.shown?'unlockedView':'lockedView');
 }
 function sampleDetail(){if(mode==='detail'&&!keyOf(selectedCase)?.shown){detour=selectedCase;detail(sample().key,true)}else detail(sample().key)}
 function guide(){
  mode='guide';mount('情報の見方',`<div class="guide"><h3>提案するタイミングを見極める</h3><p>同じ自治体でも事業ごとに検討状況が異なります。公表内容と、営業上の仮説を分けて掲載しています。</p>
   ${[['plan','議会での課題の指摘や方針の検討を確認。予算の有無は、追加資料で確かめる必要があります。'],['budget','次年度の検討案や予算要求に登場。予算が成立した金額や、発注額は未確定です。'],['coop','企業による連携案を受け付けています。締め切りや費用負担は、原典でご確認ください。'],['ready','予算の議決、整備計画、購入、訓練などの動きがある事業です。追加整備や運用面の課題を確認しましょう。']].map(([k,v])=>`<div><span class="pill ${k}">${STAGES[k]}</span><p>${v}</p></div>`).join('')}
   <h4>掲載範囲</h4><p>${fullDate({date:LIBRARY.checked})}に資料を確認した${LIBRARY.cities}自治体・${LIBRARY.total}件の掲載例です。日付は会議日・公表日・更新日などを示します。「おすすめ順」は分野と状況の違いを比べやすい編集順です。</p>
   <p>公表当時の情報をもとにしています。直近の実施状況や発注の有無は、原典や自治体の案内でお確かめください。</p></div>`,button('sample','柏市の公開例を読む','primary','','eye'));
 }

 function savedRows(){return Array.from(saved).map(keyOf).filter(Boolean)}
 function savedPage(resetSelection=true){
  if(resetSelection)compareKeys=savedRows().slice(0,3).map(c=>c.key);
  if(selectedCase)urlSet();selectedCase='';mode='saved';detour='';
  const records=savedRows(), all=access==='trial';
  const list=records.length?`<div class="bookmarkIntro"><h3>${all?'次に訪ねる候補を比べる':'気になる課題をまとめて確認'}</h3><p>${all?'比較する2〜3件を選んでください。':'候補を開くと概要が読めます。'}</p></div>
   <div id="savedRows">${records.map(c=>`<div class="srow ${all?'':'compact'}">
    ${all?`<input type="checkbox" value="${c.key}" aria-label="${escapeText(c.city+c.title)}を比較" ${compareKeys.includes(c.key)?'checked':''}>`:''}
    <button data-act="detail" data-id="${c.key}"><span>${locName(c)}　${label(c)} ${c.shown?'':icon('lock')}</span><b>${c.title}</b></button>${bookmark(c.key)}</div>`).join('')}</div><p class="deviceNote">${persist?'保存先はこの端末のブラウザです。':'この画面を開いている間のみ保持します。'}</p>`:empty('気になる課題を保存しましょう','一覧のしおりマークを押すと、ここから候補を見返せます。',button('close','提案先を探す','primary'));
  const actions=all?button('compare','比較する','secondary','','compare')+button('export','CSVで取得','primary','saved','download'):ctas('',records.find(c=>!c.shown)?.key||'');
  mount('保存した候補　'+records.length+'件',list,records.length?actions:'');syncCompare();
 }
 function syncCompare(){
  const b=$('[data-act="compare"]');if(!b)return;
  b.disabled=compareKeys.length<2;b.innerHTML=icon('compare')+compareKeys.length+'件を比較';
  $$('#savedRows input').forEach(el=>el.disabled=compareKeys.length>=3&&!el.checked)
 }
 function compare(){
  if(access!=='trial')return startLead('trial');
  const rows=compareKeys.map(keyOf).filter(c=>c?.shown);if(rows.length<2||rows.length>3)return;
  mode='compare';track('compare','trial');
  const lines=[['分野と状況',c=>`<strong>${c.product}</strong><br>${badge(c)}`],['公表内容',c=>c.lead],['予算の確認',c=>c.budget],['最初の質問例',c=>`<b>${c.ask}</b>`],['公開資料',c=>c.example?sourceStamp(c):entryLink(c.url,sourceStamp(c))]];
  mount('候補を比較する',`<div class="compareHead">${rows.map(c=>`<b>${c.city}</b>`).join('')}</div><div class="comparison">${lines.map(([l,f])=>`<h4>${l}</h4><div class="crow">${rows.map(c=>`<div>${f(c)}</div>`).join('')}</div>`).join('')}</div>`,button('savedReturn','選び直す','secondary')+button('export','比較リストを取得','primary','compare','download'),'savedReturn','large')
 }
 function exportPreview(origin){
  if(access!=='trial')return startLead('trial');
  const group=origin==='saved'?savedRows():origin==='compare'?compareKeys.map(keyOf):origin==='one'?[keyOf(selectedCase)]:items.length?items:CASES;
  requestRows=group.filter(c=>c?.shown);
  if(!requestRows.length)return;
  const count=requestRows.length, cities=new Set(requestRows.map(c=>c.city)).size;
  mode='export';
  mount('営業リストの取得',`<h3 class="case-name">${cities}自治体・${count}件の提案先</h3><p class="sub">掲載資料の確認日　${fullDate({date:LIBRARY.checked})}</p><div class="sheet-list">${requestRows.map(c=>`<div>${icon('doc')}<span><b>${c.city}</b>${c.title}</span></div>`).join('')}</div><p class="deviceNote">確認版では柏市を除き、自治体名は仮名で、出典URLは空欄です。</p>`,button('csv',count+'件のCSVをダウンロード','primary','','download'),origin==='compare'?'compare':origin==='saved'?'savedReturn':origin==='one'?'backDetail':'');
 }
 function download(){
  if(access!=='trial'||!requestRows.length||!requestRows.every(c=>c.shown&&(c.example||c.url)))return;
  const rows=[['都道府県','自治体名','分野','テーマ','検討状況','詳細','公表内容の要約','予算の状況','提案商材の例','担当課への質問例','営業側の提案例','会議日・公表日等','出典','該当箇所','出典URL','補足資料URL','資料確認日','関連資料URL'],...requestRows.map(c=>[c.example?'':c.pref||c.city,c.city,CATS[c.cat],c.title,step(c),label(c),c.fact,c.budget,c.product,c.ask,c.pitch,fullDate(c),c.doc,c.spot,c.url,c.extra||'',fullDate({date:LIBRARY.checked}),c.prior||''])];
  const csv=rows.map(row=>row.map(s=>'"'+s.replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
  saveFile('\ufeff'+csv,`47Connect_防災_確認版_候補リスト_${requestRows.length}件.csv`,'text/csv;charset=utf-8');
  track('csv','trial');toast('CSVの保存を開始しました')
 }
 function saveFile(text,name,type){
  const url=URL.createObjectURL(new Blob([text],{type}));
  const a=document.createElement('a');a.href=url;a.download=name;inside.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),45000)
 }

 function startLead(kind,key=''){
  if(kind==='document'&&documentKey)return report();
  if(access==='trial')return savedPage();
  const given=keyOf(key);
  const recommended=(given&&!given.free?given:null)||items.find(c=>!c.free&&saved.has(c.key))||items.find(c=>!c.free)||savedRows().find(c=>!c.free)||CASES.find(c=>!c.free);
  const current=mode==='detail'?'backDetail':mode==='saved'?'savedReturn':mode==='report'?'report':mode==='guide'?'guide':'';
  const picked=kind==='trial'&&given?given:recommended;
  activeLead={kind,key:picked.key,back:current,context:mode,cat:(given?.cat||topic),industry:'',q:'',values:{company:'',name:'',email:'',tel:'',privacy:false}};
  track('form_view',kind,picked.key);
  if(access==='document'&&kind==='trial'){activeLead.returning=true;trialSetup()}else leadForm()
 }
 const spec=[['company','会社名','text','株式会社サンプル'],['name','氏名','text','山田 太郎'],['email','メールアドレス','email','sales@example.com'],['tel','電話番号','tel','03-0000-0000']];
 function leadForm(){
  const f=activeLead;if(!f)return;
  const doc=f.kind==='document', c=keyOf(f.key);
  const options=[c,...CASES.filter(m=>!m.free&&m.key!==c.key)].map(m=>opt(m.key,m.area+'｜'+m.title,c.key===m.key)).join('');
  mode='form';
  const header=doc?'47Connectの資料請求':'無料トライアル <span class="stepHint" aria-label="2ステップの1">1 / 2</span>';
  const target=doc?`<div class="docSelect"><label for="leadCase">気になる候補 <small>1件</small></label>
    <div class="chooseRecord"><span id="pickedLabel">${c.area}｜${c.title}</span><span class="changeCase">変更${icon('down')}</span><select id="leadCase">${options}</select></div>`+
    `<p>47Connectの紹介資料をメールでお送りします。</p></div>`:
    `<div class="trialLead">${illustration(c.cat)}<div><h3>2週間、無料で試せます。</h3><p>御社専用のデモ環境で、最大5自治体を分析できます。</p></div></div>`;
  const fields=spec.map(([id,label,type,ph])=>`<label class="leadField" for="field-${id}">${label}<small class="${id==='tel'?'optional':''}">${id==='tel'?'任意':'必須'}</small>
   <input id="field-${id}" type="${type}" ${id==='tel'?'':'required'} autocomplete="off" ${id==='email'?'inputmode="email" autocapitalize="off"':''} maxlength="${id==='email'?160:id==='tel'?28:80}" placeholder="${ph}" value="${escapeText(f.values[id])}" aria-describedby="err-${id}" />
   <span class="bad" id="err-${id}"></span></label>`).join('');
  mount(header,`${target}
   <form autocomplete="off" id="leads" novalidate data-clarity-mask="true">
    <div class="leadFields">${fields}</div>
    <input class="hp" type="text" name="lf_hp" id="field-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
    <div class="agreement"><label><input id="privacy" type="checkbox" required ${f.values.privacy?'checked':''} aria-describedby="err-privacy"><span>プライバシーポリシーに同意する <small>必須</small></span></label><a href="https://from-to.biz/privacy-policy/" target="_blank" rel="noopener noreferrer">内容を確認${icon('link')}</a></div>
    <span class="bad" id="err-privacy"></span>
    <p class="apiErr" role="alert"></p>
   </form>`,
   `<button class="btn ${doc?'primary':'orange'}" type="submit" form="leads" data-submit="${f.kind}">${icon(doc?'doc':'check')}${doc?'資料を請求する':'次へ（希望条件）'}</button>`,f.back,'leadDialog');
  $('#leads').addEventListener('submit',e=>{e.preventDefault();validateLead()});
  $('#leads').addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');const id=e.target.id.replace('field-','');const msg=document.getElementById('err-'+id);if(msg)msg.textContent=''});
  if(doc)$('#leadCase').onchange=()=>{f.key=$('#leadCase').value;const row=keyOf(f.key);$('#pickedLabel').textContent=row.area+'｜'+row.title};
 }
 function fill(){
  if(mode!=='form')return;
  for(const [id,,,ph] of spec){const input=$('#field-'+id);input.value=id==='tel'?'':ph;input.dispatchEvent(new Event('input',{bubbles:true}))}
  $('#privacy').focus({preventScroll:true});$('#privacy').scrollIntoView({block:'nearest',behavior:'instant'})
 }
 function validateLead(){
  if(pending||mode!=='form')return;
  const f=activeLead,err=[];
  function bad(id,input,message){
   const msg=$('#err-'+id);
   msg.textContent=message;input.setAttribute('aria-invalid',message?'true':'false');if(message)err.push(input)
  }
  for(const [id,label] of spec){
   const input=$('#field-'+id),v=input.value.trim();
   f.values[id]=v;
   let issue='';
   if(!v&&id!=='tel')issue=label+'を入力してください。';
   else if(id==='email'&&(input.validity.typeMismatch||!/^.+@[^@\s]+\.[^@\s]+$/.test(v)))issue='メールアドレスの形式をご確認ください。';
   else if(id==='tel'&&v&&(!/^[0-9＋+() （）ー-]+$/.test(v.normalize('NFKC'))||v.normalize('NFKC').replace(/\D/g,'').length<9))issue='電話番号をご確認ください。';
   bad(id,input,issue)
  }
  f.values.privacy=$('#privacy').checked;
  f.bot=Boolean($('#field-hp').value);
  bad('privacy',$('#privacy'),f.values.privacy?'':'同意のチェックが必要です。');
  if(err.length){err[0].focus();err[0].scrollIntoView({block:'center',behavior:'instant'});return}
  if(f.kind==='document')submitLead();else trialSetup()
 }
 function trialSetup(){
  const f=activeLead;if(!f)return;
  mode='setup';const c=keyOf(f.key);
  mount('トライアルの希望条件'+(f.returning?'':' <span class="stepHint" aria-label="2ステップの2">2 / 2</span>'),`<div class="leadIntro"><b>ご関心の分野と地域を教えてください</b><p>${f.returning?'連絡先の再入力は不要です。':''}ご希望の項目だけお選びください。</p></div>
    <form id="trialPrefs" data-clarity-mask="true" autocomplete="off">
     <fieldset class="picks"><legend>特に確認したい分野</legend>
       ${Object.entries(CATS).map(([cat,title])=>`<label><input type="radio" name="field" value="${cat}" ${cat===f.cat?'checked':''}><span>${icon(cat==='all'?'grid':cat)}${cat==='all'?'すべて':title}</span></label>`).join('')}
     </fieldset>
     <label for="scope" class="leadField">優先したい地域<div class="selectBox"><select id="scope">${opt('all','全国',!f.industry)}${AREAS.map(r=>opt(r,r,r===f.industry)).join('')}</select>${icon('down')}</div></label>
     <div class="whatTrial"><p>トライアルは、事前に商材を伺い、専用環境をご用意します。</p></div><p class="apiErr" role="alert"></p>
    </form>`, `<button class="btn orange" type="submit" form="trialPrefs" data-submit="trial">${icon('open')}無料トライアルを申し込む</button>`,f.returning?f.back:'formReturn','leadDialog');
  const sync=()=>{f.cat=$('#trialPrefs input:checked').value;f.industry=$('#scope').value};
  $('#trialPrefs').addEventListener('change',sync);
  $('#trialPrefs').addEventListener('submit',e=>{e.preventDefault();sync();submitLead()})
 }
 const demoNotes={
 "b7f3": {
  "city": "サンプルA市",
  "product": "避難所開設アプリ",
  "ask": "職員の到着前に、住民だけで進めたい作業はどこまでですか？",
  "pitch": "開錠から受付開始までを画面で案内し、操作に迷った箇所を訓練で確かめます。"
 },
 "w2h6": {
  "city": "サンプルB市",
  "product": "トイレカー",
  "ask": "配備費用を抑えるため、近隣との共同利用も検討されていますか？",
  "pitch": "購入と共同利用で初期費用や年間費用を比較できる見積もりを用意します。"
 },
 "c4r8": {
  "city": "サンプルC市",
  "product": "備蓄管理システム",
  "ask": "年度内に更新が必要な物資を、拠点ごとに把握できていますか？",
  "pitch": "使用期限ごとに補充数を集計し、年度別の更新計画に反映します。"
 },
 "u8n2": {
  "city": "サンプルD市",
  "product": "流通備蓄",
  "ask": "災害時に企業の在庫を受け取る場所と時間は決まっていますか？",
  "pitch": "品目と搬入先を限定し、配送訓練で受け渡しの手順を確かめます。"
 },
 "n6d3": {
  "city": "サンプルE市",
  "product": "避難所受付システム",
  "ask": "複数会場の受付数をまとめるとき、手作業が残るのはどこですか？",
  "pitch": "紙の名簿と端末の両方から、避難者数を集計する手順を試します。"
 },
 "v9s4": {
  "city": "サンプルF市",
  "product": "非常用電源",
  "ask": "停電時も止められない機器と、必要な稼働時間を把握されていますか？",
  "pitch": "避難所ごとの必要容量と故障履歴を整理し、交換の順番を提案します。"
 },
 "k4g6": {
  "city": "サンプルG市",
  "product": "地域防災訓練",
  "ask": "初めて参加する住民に、どんな役割を任せたいですか？",
  "pitch": "地元企業と住民が短時間で交代しながら物資配布を体験できる訓練を設計します。"
 },
 "e8z5": {
  "city": "サンプルA市",
  "product": "衛生用品セット",
  "ask": "避難が長引いたときに、先に不足しそうな衛生用品は何ですか？",
  "pitch": "利用人数と避難日数から必要量を計算し、配布単位ごとに小分けします。"
 },
 "d5q7": {
  "city": "サンプルH市",
  "product": "物資配送計画",
  "ask": "道路の寸断を想定した場合、配送が難しくなる避難所はありますか？",
  "pitch": "保管拠点と代替ルートを地図上に重ね、配送訓練で到着時間を比べます。"
 },
 "t2v9": {
  "city": "サンプルI市",
  "product": "携帯トイレの訓練キット",
  "ask": "住民が使い方に迷いやすいのはどの手順ですか？",
  "pitch": "設置から処分までを試せる体験会と、図解した手順書を用意します。"
 },
 "s7p4": {
  "city": "サンプルB市",
  "product": "簡易ベッド",
  "ask": "開設初日からベッドが必要な方は何人を想定されていますか？",
  "pitch": "優先配備分と外部からの補充分に分け、搬入時期に合わせた数量を提案します。"
 },
 "j3u9": {
  "city": "サンプルJ市",
  "product": "空調・非常用電源",
  "ask": "停電中も冷房が必要な区画と時間帯はどこですか？",
  "pitch": "優先区画を絞り、空調の消費電力に合わせて電源容量を試算します。"
 },
 "a2h8": {
  "city": "サンプルK市",
  "product": "避難所備品",
  "ask": "購入分を含めても目標に届かない備品は何ですか？",
  "pitch": "備品別に不足数と保管スペースを確認し、段階的な補充案を作ります。"
 },
 "m9w2": {
  "city": "サンプルL市",
  "product": "バリアフリートイレ",
  "ask": "車いすで利用できるトイレの配置は各避難所で確認済みですか？",
  "pitch": "入口や通路の寸法を確認し、実際の利用動線に沿って設置を試します。"
 }
};
 function previewRecord(c){
  if(c.free)return c;
  const budget={plan:'課題の検討段階です。予算の有無や時期は別途確認が必要です。',budget:'予算編成中の資料です。金額の確定や発注を示すものではありません。',ready:'整備・運用の状況と、追加調達の予定を分けて確認しましょう。',coop:'民間連携の募集です。参加条件や費用の扱いを確認しましょう。'};
  return {...c,...demoNotes[c.key],shown:true,example:true,fact:c.lead,budget:budget[c.stage],doc:c.src,spot:'確認版では自治体名は仮名です。原文リンクは柏市の公開例でご覧いただけます。',url:''}
 }
 // 資料請求・無料トライアルの受付先は LP1（/lp1/）と同じ。応答は読めない形（no-cors）で送る
 const LEAD_ENDPOINT='https://script.google.com/macros/s/AKfycbyHsoAY87mmbEW5ix82MKml8aWDso-SkhQnSPVrIHxMXG9iqtl_uPb8OgxNfUNKKOZ2/exec';
 function leadPayload(f){
  const doc=f.kind==='document', wants=[];
  if(doc){const c=keyOf(f.key);wants.push('LP2で選んだ候補: '+c.area+'｜'+c.title)}
  else{
   if(f.cat&&f.cat!=='all')wants.push('LP2で確認したい分野: '+CATS[f.cat]);
   if(f.industry&&f.industry!=='all')wants.push('LP2で優先したい地域: '+f.industry)
  }
  const p={form_type:doc?'document':'trial',company:f.values.company,name:f.values.name,email:f.values.email,tel:f.values.tel,privacy_agreed:f.values.privacy===true,
   municipalities:[],service:'',muni_count:'',issues:[],wants,page:location.origin+location.pathname,referrer:document.referrer,submitted_at:new Date().toISOString(),form_version:'lp2-v1'};
  ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid'].forEach(k=>{if(ARRIVAL.get(k))p[k]=ARRIVAL.get(k)});
  return p
 }
 async function submitLead(){
  if(!activeLead||!panel.open||activeLead.sending)return;
  const f=activeLead, btn=$('.modal-foot [type="submit"]'), err=$('.modal-main .apiErr'), text=btn.innerHTML;
  f.sending=true;err.textContent='';btn.disabled=true;btn.textContent='送信しています…';
  try{
   // 見えない欄が埋まっている＝ロボットの入力。送らずに受け付けの画面だけ出す
   if(!f.bot)await fetch(LEAD_ENDPOINT,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(leadPayload(f))});
   track('lead_sent',f.kind,f.key);
   if(activeLead===f)doneView(f.kind);else toast(f.kind==='document'?'資料請求を受け付けました':'お申し込みを受け付けました')
  }catch{
   f.sending=false;
   if(activeLead===f&&btn.isConnected){err.textContent='送信できませんでした。通信の状態を確かめて、もう一度押してください。';btn.disabled=false;btn.innerHTML=text;err.scrollIntoView({block:'nearest'})}
   else toast('送信できませんでした。もう一度お申し込みください。')
  }
 }
 function doneView(kind){
  const doc=kind==='document';
  activeLead=null;mode='done';
  mount(doc?'資料請求を受け付けました':'お申し込みを受け付けました',
   `<div class="leadIntro"><b>ありがとうございます。</b><p>${doc?'ご入力いただいたメールアドレスあてに、担当者からご連絡します。':'トライアルで分析する自治体について、担当者からご入力いただいたメールアドレスあてにご相談のご連絡をします。'}</p></div>`,
   button('close','閉じる','primary'),'','leadDialog')
 }

 function guideContent(c){
   return `<header><b>47Connect</b><span>防災特集　提案メモ</span></header>
    <small>${locName(c)}　／　${step(c)}</small>
    <h1>${escapeText(c.title)}</h1>
    <div class="twocol"><section><h2>この自治体を選んだ根拠</h2><p>${highlighted(c)}</p></section><section><h2>予算と調達の状況</h2><p>${c.budget}</p></section></div>
    <div class="approach"><h2>担当課への質問例</h2><p>${c.ask}</p><h2>${c.product}の提案例</h2><p>${c.pitch}</p></div>
    <section><h2>資料の種類と時期</h2><p>${sourceStamp(c)}　${c.spot}</p>${c.example?'':entryLink(c.url,c.doc)}
    ${c.extra?`<a href="${c.extra}" target="_blank" rel="noopener noreferrer">${c.extraLabel}</a>`:''}${c.prior?`<a href="${c.prior}" target="_blank" rel="noopener noreferrer">${c.priorLabel}</a>`:''}</section>
    <div class="service"><h2>47Connectでできること</h2><p>自社の商材と自治体の課題を結びつける営業支援サービスです。議会の発言や予算資料から提案先を見つけ、担当者が次に聞くことを整理できます。</p>
     <dl><dt>見つける</dt><dd>商材に合う自治体や関連する議会の発言を探す。</dd><dt>分析する</dt><dd>予算や計画の情報を照らし合わせ、提案の時期を考える。</dd><dt>提案する</dt><dd>自治体ごとに課題に合わせた提案を組み立てる。</dd><dt>管理する</dt><dd>営業先の情報や、提案の進み具合をチームで整理する。</dd></dl>
     <p class="hint">無料トライアルは2週間。事前に商材や実績を伺い、専用のデモ環境をご用意します。</p></div>
    <footer>資料確認日　${fullDate({date:LIBRARY.checked})}　｜　公開資料をもとにした提案先の例です。質問・提案例は営業上の仮説です。</footer>`
 }
 const noteStyle=`*{box-sizing:border-box}html{background:#eff5fc;font:16px/1.8 Meiryo,"Hiragino Sans","Yu Gothic",sans-serif;color:#172f52}body{max-width:820px;margin:24px auto;background:white;padding:clamp(20px,5vw,50px)}header{display:flex;align-items:center;justify-content:space-between;gap:12px;font-weight:bold;color:#0060be;border-bottom:3px solid #0863c6;padding:0 0 16px;margin-bottom:18px}header b{font:700 27px/1 Arial;letter-spacing:-1.5px}header span,small{font-size:14px}h1{font-size:clamp(22px,4vw,28px);line-height:1.5;margin:5px 0 16px}h2{font-size:18px;margin:14px 0 4px;color:#075da7}p{margin:0}mark{background:#fff1bb}section{break-inside:avoid}.approach,.service{margin:18px 0;padding:18px;background:#edf6ff;border-radius:8px;break-inside:avoid}.approach{border-left:4px solid #df6500;background:#fff7ed}.approach h2{color:#974104}div>h2:first-child{margin:0 0 5px}dl{display:grid;grid-template-columns:6em 1fr;margin:12px 0;gap:6px}dt{font-weight:bold;color:#0059a1}dd{margin:0}.hint,footer{font-size:14px;color:#466481}a{display:block;color:#075da7}footer{border-top:1px solid #c9d8e8;padding-top:12px} @page{size:A4;margin:14mm} @media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}html{background:white;font-size:10pt;line-height:1.55}body{padding:0;margin:0}h1{font-size:17pt}h2{font-size:12pt}header{margin-bottom:14px}footer,.hint{font-size:9pt}.approach,.service{padding:12px;margin:12px 0}a{break-inside:avoid}}`;
 function report(first=false){
  const c=keyOf(documentKey);if(!c?.shown||c.free)return;
  mode='report';selectedCase=c.key;detour='';fromPanel='';urlSet(c.key);
  mount('47Connect 資料請求',`
   <p class="trialOn">${icon('check')}${first?'資料を作成しました。':'請求済みの資料です。'}送信なしの体験です。</p>
   <div class="reportHero">${illustration(c.cat)}<div><span>${locName(c)}　提案メモ付き</span><h3>47Connect サービス紹介資料</h3></div></div>
   <button class="btn primary reportGet" data-act="file">${icon('download')}紹介資料＋提案メモを保存<span>HTML</span></button>
   <div class="case-tag">${icon('pin')}${locName(c)} ${badge(c)}</div>
   <h3 class="case-name">${headline(c)}</h3>${stamp(c)}
   ${expired(c)?'<p class="warn">この募集期間は終了しました。</p>':''}
   ${proof(c)}<div class="moreReport"><h4>ほかの自治体も見比べたい方へ</h4><p>全${LIBRARY.total}件の根拠と詳細を確認し、営業リストにまとめられます。</p></div>`,
   button('close','一覧に戻る','secondary')+button('trial','全'+LIBRARY.total+'件を無料で試す','orange',c.key),'','unlockedView');
 }
 function deliver(){
   const c=keyOf(documentKey);if(!c?.shown||c.free)return;
   const markup=`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline'"><title>47Connect｜${locName(c)} 提案メモとサービス紹介</title><style>${noteStyle}</style><body>${guideContent(c)}</body></html>`;
   saveFile(markup,'47Connect_'+c.city+'_提案メモとサービス紹介.html','text/html;charset=utf-8');track('report_download','document',c.key);
   const b=$('[data-act="file"]');if(b)b.innerHTML=icon('download')+'もう一度保存する<span>HTML</span>'
 }

function init(){
 const checked=$('#faqChecked');
 checked.dateTime=LIBRARY.checked;
 checked.textContent=fullDate({date:LIBRARY.checked});
 function openQuestion(){
   const target=document.getElementById(location.hash.slice(1));
   if(target?.matches('#faq details'))target.open=true;
 }
 openQuestion();window.addEventListener('hashchange',openQuestion);
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 $('#region').innerHTML=opt('all','すべての地域',true)+AREAS.map(a=>opt(a,a)).join('');
 $('#stage').innerHTML=Object.entries(STAGES).map(([k,v])=>opt(k,v)).join('');
 drawPicker();
 const initial=readParams();render(true,false);
 const pickZone=$('#find'), head=$('#site-head'),bar=$('.reshead'),recall=$('#reselect');

 let ticking=false;
 function nearResults(){
  if(ticking)return;ticking=true;requestAnimationFrame(()=>{
    ticking=false;
    const active=pickZone.getBoundingClientRect().bottom<=head.getBoundingClientRect().bottom+26;
    recall.hidden=!active;bar.classList.toggle('recall',active);
  })
 }
 nearResults();window.addEventListener('scroll',nearResults,{passive:true});window.addEventListener('resize',nearResults);
 if(!initial&&location.search&&!location.hash.startsWith('#faq')&&items.length<LIBRARY.total)requestAnimationFrame(()=>{if(!panel.open)showMatches(false,true)});
 if(initial)detail(initial.key);else if(new URL(location.href).searchParams.has('case'))urlSet();
 $('#finder').addEventListener('submit',e=>{e.preventDefault();$('#q').blur();render();revealResults()});
 $('#q').addEventListener('input',e=>{clearTimeout(searchTimer);if(!e.isComposing)searchTimer=setTimeout(()=>render(),230)});
 $('#q').addEventListener('compositionend',()=>render());
 $('#stage').onchange=$('#region').onchange=()=>render();$('#sort').onchange=()=>render();
 document.addEventListener('click',e=>{
  if(!e.target.closest('#burger')&&$('#nav').classList.contains('open'))setMenu(false);
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.topic){topic=b.dataset.topic===topic?'all':b.dataset.topic;render();track('category',topic);showMatches();return}
  if(b.dataset.group&&draftFilter){const g=b.dataset.group;draftFilter[g]=draftFilter[g]===b.dataset.pick?'all':b.dataset.pick;drawFilters();return}
  if(b.dataset.view){viewMode=b.dataset.view;render(false);return}
  if(b.dataset.clear){let k=b.dataset.clear;if(k==='topic')topic='all';else $('#'+k).value=k==='q'?'':'all';render();return}
  if(pending&&!['close'].includes(b.dataset.act)){e.preventDefault();return}
  const id=b.dataset.id;
  switch(b.dataset.act){
   case 'filters':filterSheet();break;
   case 'clearFilters':draftFilter={kind:'all',region:'all',stage:'all',q:''};drawFilters();break;
   case 'confirmFilters':confirmFilters();break;
   case 'allFields':draftFilter.kind='all';draftFilter.q='';drawFilters();break;
   case 'budgetJump':
    if(location.hash.startsWith('#faq'))history.replaceState(history.state,'',location.pathname+location.search);
    jumpBudget();break;
   case 'reselect':$('#find').scrollIntoView({block:'start'});$('#topics button[aria-pressed=true]').focus({preventScroll:true});break;
   case 'nav':setMenu(!$('#nav').classList.contains('open'));break;
   case 'reset':reset();revealResults();break;
   case 'more':{let old=limit;limit+=6;render(false);const next=$$('.card')[old];if(next){next.querySelector('h3 button').focus({preventScroll:true});next.scrollIntoView({block:'start'})}break}
   case 'save':toggleSave(id);break;
   case 'saved':savedPage();break;
   case 'detail':detail(id);break;
   case 'nextDetail':detail(id,true);break;
   case 'guide':guide();break;
   case 'sample':sampleDetail();break;
   case 'returnLocked':{const old=detour;detour='';detail(old,true);break}
   case 'savedReturn':savedPage(false);break;
   case 'compare':compare();break;
   case 'close':closePanel();break;
   case 'export':exportPreview(id);break;
   case 'csv':download();break;
   case 'document':case 'trial':startLead(b.dataset.act,id);break;
   case 'demoFill':fill();break;
   case 'formReturn':leadForm();break;
   case 'backDetail':activeLead=null;detail(selectedCase,true);break;
   case 'report':report();break;
   case 'file':deliver();break;
   case 'restart':{
    closePanel();CASES=LIBRARY.rows.slice();access='visitor';documentKey='';
    reset();$('#results').scrollIntoView({block:'start'});toast('申込前の表示に戻しました');break
   }
  }
 });
 panel.addEventListener('change',e=>{if(e.target.closest('#savedRows')){compareKeys=$$('#savedRows input:checked').map(el=>el.value);syncCompare()}});
 panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
 panel.addEventListener('click',e=>{if(e.target===panel)closePanel()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.open)setMenu(false)});
 window.addEventListener('popstate',e=>{
   if(panel.open&&!e.state?.portalPanel)closePanel(true);
   else if(!panel.open&&e.state?.portalPanel){const row=keyOf(new URL(location.href).searchParams.get('case'));if(row){history.replaceState(null,'',location.href);detail(row.key);return}}
   if(!panel.open)urlSet()
 });
 window.addEventListener('pageshow',()=>{if(!panel.open)syncSave()});
 window.addEventListener('resize',()=>{if(innerWidth>960&&$('#nav').classList.contains('open'))setMenu(false)});
 $('#burger').addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey&&$('#nav').classList.contains('open')){e.preventDefault();$('#nav a').focus()}});
}
init()
