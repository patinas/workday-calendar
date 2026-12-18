import {copy} from './i18n.js';
import {countDays,addDays,iso,parseDate,move,csv,ics} from './calendar.js';
const lang=document.documentElement.lang, t=copy[lang], $=id=>document.getElementById(id);
let mode='count', result=null;
const today=new Date(), localToday=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
$('start').value=localToday;$('end').value=iso(move(parseDate(localToday),30));
function track(e){try{if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;const i=new Image();i.src='/beacon-'+e+'.svg?x='+Date.now()}catch{}}
function settings(){
  const extra=$('extra').value.split(/[\n,]/).map(x=>x.trim()).filter(Boolean);
  const start=parseDate($('start').value),end=mode==='count'?parseDate($('end').value):move(start,Math.sign(Number($('amount').value))*3660);
  const min=Math.min(start.getUTCFullYear(),end.getUTCFullYear()),max=Math.max(start.getUTCFullYear(),end.getUTCFullYear());
  for(const box of document.querySelectorAll('[data-extra]:checked'))for(let y=min;y<=max;y++)extra.push(`${y}-${box.dataset.extra}`);
  return {denmark:$('denmark').checked,extra,weekdays:[...document.querySelectorAll('[data-weekday]:checked')].map(x=>Number(x.dataset.weekday)),includeStart:$('include-start').checked,includeEnd:$('include-end').checked};
}
function format(date){return new Intl.DateTimeFormat(lang==='da'?'da-DK':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(parseDate(date));}
function clearResult(){result=null;$('error').hidden=true;$('result-content').hidden=true;$('result-empty').hidden=false;$('result-actions').hidden=true;$('excluded-details').hidden=true;$('status').textContent='';}
for(const button of document.querySelectorAll('[data-mode]'))button.addEventListener('click',()=>{
 mode=button.dataset.mode;for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b===button));
 $('ui-form-heading').textContent=mode==='count'?t.count:t.add;
 $('ui-ready-text').textContent=mode==='count'?t.readyText:(lang==='da'?'Vælg en startdato og et antal arbejdsdage.':'Choose a start date and a number of working days.');
 $('end-field').hidden=mode!=='count';$('amount-field').hidden=mode!=='add';$('endpoints').hidden=mode!=='count';$('amount-help').hidden=mode!=='add';clearResult();
});
$('calculator').addEventListener('input',()=>{clearResult();updateExtraCount();});
$('calculator').addEventListener('submit',event=>{
 event.preventDefault();clearResult();
 try{
  const s=settings(),start=$('start').value;
  if(mode==='count')result={...countDays(start,$('end').value,s),start,end:$('end').value,mode};
  else{
    const amount=Number($('amount').value);if(!$('amount').value.trim())throw new Error('amount');
    const end=addDays(start,amount,s);result={start,end,amount,mode,rows:[],working:Math.abs(amount)};
  }
  $('result-empty').hidden=true;$('result-content').hidden=false;$('result-title').textContent=mode==='count'?t.result:t.resultDate;
  $('main-result').className=mode==='count'?'number':'date-result';$('main-result').textContent=mode==='count'?new Intl.NumberFormat(lang).format(result.working):format(result.end);
  $('main-label').textContent=mode==='count'?unit(result.working):'';
  showResult(s);
  $('metrics').hidden=mode!=='count';$('total-result').textContent=result.total??'';$('excluded-result').textContent=result.excluded??'';
  $('export-actions').hidden=mode!=='count';$('export-help').hidden=mode!=='count';$('result-actions').hidden=false;
  const excluded=result.rows.filter(r=>r.reason);$('excluded-details').hidden=mode!=='count';const body=$('excluded-body');body.replaceChildren();
  for(const row of excluded){const tr=document.createElement('tr');for(const text of [row.date,t.holidays[row.reason]]){const td=document.createElement('td');td.textContent=text;tr.append(td);}body.append(tr);}
  $('no-excluded').hidden=excluded.length>0;$('excluded-table').hidden=!excluded.length;
  track('calculate');
 }catch(error){$('error').textContent=t.errors[error.message]??t.errors.date;$('error').hidden=false;$('error').focus();}
});
function download(data,type,name){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('csv').addEventListener('click',()=>{if(result)download(csv(result.rows,lang==='da'?{date:'Dato',status:'Status',working:'Arbejdsdag'}:undefined),'text/csv;charset=utf-8','working-days.csv');});
$('ics').addEventListener('click',()=>{if(result)download(ics(result.rows,t.working),'text/calendar;charset=utf-8','working-days.ics');});
$('copy').addEventListener('click',async()=>{if(!result)return;const text=mode==='count'?`${result.start} → ${result.end}: ${result.working} ${t.working.toLowerCase()}`:format(result.end);try{await navigator.clipboard.writeText(text);$('status').textContent=t.copied;}catch{$('status').textContent=text;}});
$('language').addEventListener('change',()=>{
 const target=$('language').value, state={start:$('start').value,end:$('end').value,amount:$('amount').value,mode,denmark:$('denmark').checked,includeStart:$('include-start').checked,includeEnd:$('include-end').checked,extra:$('extra').value,weekdays:[...document.querySelectorAll('[data-weekday]:checked')].map(x=>Number(x.dataset.weekday)),optional:[...document.querySelectorAll('[data-extra]:checked')].map(x=>x.dataset.extra)};
 try{sessionStorage.setItem('workday-state',JSON.stringify(state));}catch{}
 location.href=`/${target}/`;
});
try{
 const state=JSON.parse(sessionStorage.getItem('workday-state')||'null');
 if(state){for(const field of ['start','end','amount','extra'])if(state[field]!==undefined)$(field).value=state[field];for(const [field,key] of [['denmark','denmark'],['include-start','includeStart'],['include-end','includeEnd']])$(field).checked=state[key];for(const e of document.querySelectorAll('[data-weekday]'))e.checked=state.weekdays.includes(Number(e.dataset.weekday));for(const e of document.querySelectorAll('[data-extra]'))e.checked=state.optional.includes(e.dataset.extra);if(state.mode==='add')document.querySelector('[data-mode=add]').click();}
}catch{}

const isDa=lang==='da';
const locale=isDa?'da-DK':'en-GB';
function unit(n){return isDa?(n===1?'arbejdsdag':'arbejdsdage'):(n===1?'working day':'working days');}
function updateExtraCount(){
 const entries=$('extra').value.split(/[\n,]/).map(x=>x.trim()).filter(Boolean);
 const unique=new Set(entries.filter(value=>{try{parseDate(value);return true;}catch{return false;}}));
 $('ui-extra-count').textContent=String(unique.size+document.querySelectorAll('[data-extra]:checked').length);
}
function showResult(settings){
 const count=mode==='count';
 $('ui-count-rows').hidden=!count;
 $('ui-excluded-badge').hidden=!count;
 $('ui-excluded-badge').textContent=count?`${result.excluded} ${isDa?'udeladt':'excluded'}`:'';
 const rangeFormat=new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const range=count?rangeFormat.formatRange(parseDate(result.start),parseDate(result.end)):rangeFormat.format(parseDate(result.start));
 const endpointText=settings.includeStart&&settings.includeEnd?(isDa?'begge datoer med':'both dates included'):'';
 const weekText=settings.weekdays.join(',')==='1,2,3,4,5'?(isDa?'man. til fre.':'Mon to Fri'):'';
 const offset=`${new Intl.NumberFormat(locale,{signDisplay:'exceptZero'}).format(result.amount??0)} ${unit(Math.abs(result.amount??0))}`;
 $('ui-result-context').textContent=count?[range,endpointText,weekText].filter(Boolean).join(' · '):`${range} · ${offset}`;
 const tiles=$('ui-day-tiles');tiles.replaceChildren();
 $('ui-preview-note').textContent=count?(result.rows.length>5?(isDa?`Viser de første 5 af ${result.rows.length} datoer.`:`Showing the first 5 of ${result.rows.length} dates.`):''):'';
 if(!count)return;
 const weekday=new Intl.DateTimeFormat(locale,{weekday:'short',timeZone:'UTC'});
 const day=new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',timeZone:'UTC'});
 for(const row of result.rows.slice(0,5)){
  const d=parseDate(row.date),tile=document.createElement('li'),head=document.createElement('span'),date=document.createElement('time'),status=document.createElement('span');
  const reason=row.reason;
  tile.className=reason?'ui-tile-excluded':'ui-tile-counted';head.textContent=weekday.format(d);
  date.dateTime=row.date;date.textContent=day.format(d).replace(/\.$/,'');
  status.textContent=reason?(isDa?'Udeladt':'Excluded'):(isDa?'✓ Talt':'✓ Counted');
  if(reason)status.setAttribute('aria-label',`${status.textContent}: ${t.holidays[reason]}`);
  tile.append(head,date,status);tiles.append(tile);
 }
}
for(const b of document.querySelectorAll('[data-ui-language]'))b.addEventListener('click',()=>{if(b.dataset.uiLanguage!==lang){$('language').value=b.dataset.uiLanguage;$('language').dispatchEvent(new Event('change'));}});
updateExtraCount();
