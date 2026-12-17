'use strict';
const $=id=>document.getElementById(id);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={request:'Requirement',question:'Question',context:'Background',review:'Check label'};
const fields={rule:'Business requirement',story:'User story',criteria:'Acceptance criteria',test:'Suggested test',expected:'Expected result or check'};
let notes='',rows=[],pairs=[],decisions=new Map(),view='issues',example='',changed=false;
const reqs=()=>rows.filter(r=>r.type==='request');
const questions=()=>rows.flatMap(r=>r.type==='question'?[{r,text:r.text}]:r.type==='request'?r.ask.map(text=>({r,text})):[]);
const answer=k=>(decisions.get(k)||'').trim();
const complete=k=>answer(k)&&answer(k+'-owner')&&answer(k+'-date')&&answer(k+'-confirmed');
const state=r=>pairs.some(p=>(p.a===r||p.b===r)&&!complete(p.key))?'Check conflict':r.type==='request'?'Draft':labels[r.type];
const source=r=>'<button class="ref" data-line="'+r.line+'">Line '+r.line+'</button>';
const quote=r=>'<div class="quote">'+source(r)+' <b>'+esc(r.speaker||'No speaker listed')+'</b><p>'+esc(r.text)+'</p></div>';
function refresh(){
 const label=(n,word)=>n+' '+word+(n===1?'':'s');
 $('summary').textContent=rows.length?[label(reqs().length,'draft requirement'),label(questions().length,'question'),label(pairs.filter(p=>!complete(p.key)).length,'open comparison')].join(', '):'';
}
// Keep keyboard order consistent with the visible order on small screens.
const compact = window.matchMedia('(max-width: 820px)');
function arrangeReview(){
 const results = $('results'), layout = results.parentElement;
 const first = compact.matches && rows.length && !$('download').disabled;
 if(first && results !== layout.firstElementChild)layout.prepend(results);
 if(!first && results !== layout.lastElementChild)layout.append(results);
}
compact.addEventListener('change',arrangeReview);
const trials=new Map();
let page=0;
const pageSize=8;
const exampleQuestions = {
 approval:'Does a $250 refund need a manager’s approval?',
 refunds:'Can an agent issue a $300 refund without a manager’s approval?',
 delivery:'How soon do drivers need to hear about a route change?',
 access:'Can contractors download the customer report?'
};
function questionFor(a,b,why){
 if(notes===samples[example]&&a.line===1&&b.line===2)return exampleQuestions[example]||why;
 return why;
}
function highlighted(r){
 const phrase=interval(r.text)?.phrase||measure(r.text)[0]?.text||r.text.match(negative)?.[0]||r.text.match(/\b(can|may|must)\b/i)?.[0];
 if(!phrase)return esc(r.text);
 const idx=r.text.indexOf(phrase);
 return esc(r.text.slice(0,idx))+'<mark>'+esc(phrase)+'</mark>'+esc(r.text.slice(idx+phrase.length));
}
function editing(on){
 $('editor').hidden=!on;
 $('transcript').hidden=on;
 $('edit').hidden=on||!rows.length;
}
function transcript(){
 $('transcript').innerHTML=rows.map(r=>{
  const issue=pairs.find(p=>p.a===r||p.b===r);
  const text=issue?'<button class="passage" data-jump="'+issue.key+'">'+highlighted(r)+'</button>':'<p>'+esc(r.text)+'</p>';
  return '<div class="statement">'+source(r)+'<b>'+esc(r.speaker||'Unassigned')+'</b>'+text+'</div>';
 }).join('');
}
function probeFor(p){
 const a=interval(p.a.text),b=interval(p.b.text);
 const amount=exampleAmount(a,b);
 if(amount===null)return null;
 const sample=notes===samples[example]&&p.a.line===1&&p.b.line===2;
 return {rules:[a,b],amount:sample&&example==='refunds'?30000:amount,
  labels:sample&&example==='approval'?['Not required','Approval required']:sample&&example==='refunds'?['Outside limit','Within limit']:['Outside','Applies']};
}
function verdict(probe,n){
 const outcomes=probe.rules.map(r=>applies(r,n));
 return {diff:outcomes[0]!==outcomes[1],texts:outcomes.map(v=>probe.labels[Number(v)])};
}
function trial(p){
 const probe=probeFor(p);
 if(!probe)return '';
 const val=trials.get(p.key)??(probe.amount/100).toFixed(2);
 const names=[p.a,p.b].map(r=>esc(r.speaker&&p.a.speaker!==p.b.speaker?r.speaker:'Line '+r.line));
 const options=[probe.amount-1,probe.amount,probe.amount+1].filter(n=>n>=0&&n<1e13);
 const rows=options.map(n=>{
  const result=verdict(probe,n);
  return '<tr'+(result.diff?' class="dispute"':'')+'><th scope="row"><button data-trial="'+p.key+'" data-value="'+n+'">'+dollars(n)+'</button></th><td>'+result.texts[0]+'</td><td>'+result.texts[1]+'</td></tr>';
 });
 return '<div class="trial"><table><caption>Test the wording</caption><thead><tr><th>Amount</th><th>'+names[0]+'</th><th>'+names[1]+'</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>'+
 '<div class="custom"><label for="amount'+p.key+'">Try an amount ($)</label><input name="amount" inputmode="decimal" autocomplete="off" id="amount'+p.key+'" value="'+esc(val)+'" data-amount="'+p.key+'" maxlength="20"></div><p id="check'+p.key+'" role="status"></p>'+
 '<small>'+(probe.rules.some(r=>r.range)?'The test assumes both ends of the range are included. Confirm them with the policy owner.':'Check each statement on its own. Other approval rules may apply.')+'</small></div>';
}
function recalc(p){
 const input=$('amount'+p.key);
 if(!input)return;
 const value=input.value.trim();
 const n=cents(value);
 const status=$('check'+p.key);
 input.setAttribute('aria-invalid',String(n===null));
 if(n===null){status.textContent='Enter an amount with up to two decimal places, such as 250.01.';return}
 const result=verdict(probeFor(p),n);
 const names=[p.a,p.b].map(r=>r.speaker&&p.a.speaker!==p.b.speaker?r.speaker:'Line '+r.line);
 if(notes===samples.approval&&p.a.line===1&&p.b.line===2){
  status.textContent=result.diff?'Only Finance requires approval at '+dollars(n)+'.':(result.texts[0]==='Not required'?'Neither rule calls for approval at ':'Both rules call for approval at ')+dollars(n)+'.';
  return;
 }
 const message=result.texts.map((s,i)=>names[i]+' ('+s.toLowerCase()+')').join(' and ');
 status.textContent=result.diff?'Different results at '+dollars(n)+' for '+message+'.':'Both statements give the same result at '+dollars(n)+' ('+result.texts[0].toLowerCase()+').';
}
function comparison(p){
 const {a,b,why,key}=p;
 const custom=notes!==samples[example];
 const ready=answer(key)&&answer(key+'-owner')&&answer(key+'-date');
 return '<article id="case'+key+'" class="compare" tabindex="-1"><h3>'+esc(questionFor(a,b,why))+'</h3>'+
 '<div class="evidence">'+[a,b].map(r=>'<div>'+source(r)+' <b>'+esc(r.speaker||'Unassigned')+'</b><p>'+highlighted(r)+'</p></div>').join('')+'</div>'+
 (custom?'<small>Confirm that these statements cover the same role and situation.</small>':'')+trial(p)+
 '<label for="'+key+'">What did the team decide?</label><textarea id="'+key+'" data-pair="'+key+'" rows="2" placeholder="Leave open until someone confirms the rule…">'+esc(answer(key))+'</textarea>'+
 '<div class="owner">'+['Policy owner','Effective date'].map((label,i)=>{
  const k=key+(i?'-date':'-owner');
  return '<label>'+label+'<input type="'+(i?'date':'text')+'" name="'+k+'" autocomplete="off" data-answer="'+k+'" value="'+esc(answer(k))+'"></label>';
 }).join('')+'</div>'+
 '<label class="confirm"><input type="checkbox" data-confirm="'+key+'" '+(complete(key)?'checked ':'')+(ready?'':'disabled')+'>The policy owner confirmed this decision and effective date.</label>'+
 '<small>Fill in all three fields before confirming. Update the affected drafts separately.</small></article>';
}
function record(p){
 const k=p.key;
 const probe=probeFor(p);
 const tests=[];
 if(probe){
  const n=probe.amount;
  for(const amount of [n-1,n,n+1].filter(v=>v>=0&&v<1e13)){
   const result=verdict(probe,amount);
   tests.push(dollars(amount)+'  '+[p.a,p.b].map((r,i)=>'Line '+r.line+' ('+result.texts[i]+')').join(', '));
  }
 }
 return [complete(k)?'Confirmed by reviewer':'Open',answer(k)||'No decision recorded','Policy owner: '+(answer(k+'-owner')||'Unconfirmed'),'Effective date: '+(answer(k+'-date')||'Unconfirmed'),...tests].join('\n');
}
function render(){
 pairs=compare(rows);refresh();transcript();
 const groups={issues:'Conflicts',drafts:'Requirements',questions:'Questions',lines:'All notes'};
 $('views').innerHTML=rows.length?Object.entries(groups).map(([k,label])=>'<button data-view="'+k+'" aria-pressed="'+(k===view)+'">'+label+'</button>').join(''):'';
 $('download').disabled=!rows.length||$('notes').value!==notes;
 arrangeReview();
 let html='';
 if(!rows.length)html='<p class="empty">Enter stakeholder notes or try one of the examples above. The review will appear here.</p>';
 else if(view==='issues'){
  page=Math.min(page,Math.max(0,Math.ceil(pairs.length/pageSize)-1));
  const start=page*pageSize,visible=pairs.slice(start,start+pageSize);
  if(pairs.length>pageSize){
   html='<div class="row"><button data-page="-1" '+(page?'':'disabled')+'>Previous</button><span>'+(start+1)+' to '+(start+visible.length)+' of '+pairs.length+'</span><button data-page="1" '+(start+visible.length===pairs.length?'disabled':'')+'>Next</button></div>';
  }
  html+=visible.map(comparison).join('');
  if(!pairs.length)html='<p class="empty">The tool found no conflicting amounts or permissions. Check the original notes for differences it may have missed.</p>';
  html+='<button class="forward" data-view="drafts">Review requirements</button>';
 }else if(view==='lines'){
  html=rows.map(r=>'<article>'+quote(r)+'<label for="type'+r.id+'">Treat this as</label><select id="type'+r.id+'" data-type="'+r.id+'">'+Object.entries(labels).map(([v,name])=>'<option value="'+v+'" '+(r.type===v?'selected':'')+'>'+name+'</option>').join('')+'</select></article>').join('');
 }else if(view==='questions'){
  html=questions().map(({r,text},i)=>'<article>'+source(r)+'<h3>'+esc(text)+'</h3><label for="q'+i+'">Answer or follow-up</label><textarea rows="2" id="q'+i+'" data-answer="'+r.id+'-'+r.ask.indexOf(text)+'">'+esc(decisions.get(r.id+'-'+r.ask.indexOf(text))||'')+'</textarea></article>').join('')||'<p>No questions came up. Check the labels under All notes.</p>';
 }else{
  html=reqs().map((r,i)=>'<details '+(i?'':'open')+'><summary><span class="id">'+r.id+' ('+state(r)+')'+'</span><span>'+esc(r.text)+'</span></summary>'+quote(r)+Object.entries(fields).map(([k,label])=>'<label for="'+k+r.id+'">'+label+'</label><textarea rows="3" id="'+k+r.id+'" data-field="'+k+'" data-id="'+r.id+'">'+esc(r[k])+'</textarea>').join('')+'</details>').join('')||'<p class="empty">There are no draft requirements yet. Under All notes, check whether a request was labeled as background.</p>';
 }
 $('out').innerHTML=html;
 for(const el of $('out').querySelectorAll('textarea,select')){
  el.name=el.id;el.autocomplete='off';
 }
 if(view==='issues')pairs.slice(page*pageSize,(page+1)*pageSize).forEach(recalc);
}
function analyze(){
 const value=$('notes').value;
 if(!value.trim()){warn('Add at least one note first.');return}
 const parsed=parse(value);
 if(!parsed.length){warn('Add a request or question first.');return}
 if(parsed.length>80||parsed.some(r=>r.text.length>700)){warn('Split this into smaller batches of up to 80 statements, with 700 characters per statement.');return}
 if(value!==notes){
  if(changed&&!confirm('Analyzing different notes will replace your edits. Continue?'))return;
  notes=value;rows=parsed;decisions.clear();trials.clear();page=0;changed=false;
  view=compare(rows).length?'issues':reqs().length?'drafts':'lines';
 }
 $('results').classList.remove('stale');$('out').inert=false;$('message').textContent='';render();counts();
}
function warn(s){$('message').textContent=s;$('notes').focus()}
function counts(){
 $('count').textContent=$('notes').value.length.toLocaleString()+' of 10,000 characters';
 document.querySelectorAll('[data-example]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.example===example&&$('notes').value===samples[example]));
}
function choose(k){
 if((changed||$('notes').value!==notes||(!example&&notes))&&!confirm('Replace the current notes and review? Download your work first if you need a copy.'))return;
 example=k;notes='';rows=[];pairs=[];decisions.clear();trials.clear();page=0;changed=false;
 $('notes').value=samples[k]||'';$('results').classList.remove('stale');$('out').inert=false;counts();
 if(k){analyze();editing(false)}else{editing(true);render();$('message').textContent='';$('notes').focus()}
}
$('notes').oninput=()=>{
 counts();const stale=$('notes').value!==notes;
 $('results').classList.toggle('stale',stale);$('out').inert=stale;
 $('download').disabled=stale||!rows.length;
 $('message').textContent=stale?'Analyze your changes to refresh the review.':'';
};
$('run').onclick=()=>{const custom=$('notes').value!==samples[example];analyze();if(notes&&notes===$('notes').value){if(custom)example='';else if(example)editing(false);$('heading').focus();$('heading').scrollIntoView({block:'start'})}};
$('edit').onclick=()=>{editing(true);$('notes').focus()};
$('transcript').onclick=e=>{
 const target=e.target.closest('button');
 if(!target)return;
 if(target.dataset.line){selectLine(target.dataset.line);return}
 page=Math.floor(pairs.findIndex(p=>p.key===target.dataset.jump)/pageSize);
 view='issues';render();
 const card=$('case'+target.dataset.jump);
 card.focus();card.scrollIntoView({block:'nearest'});
};
function selectLine(n){
 editing(true);
 const lines=notes.split('\n'),idx=Number(n)-1,start=lines.slice(0,idx).reduce((t,l)=>t+l.length+1,0);
 $('notes').focus();$('notes').scrollIntoView({block:'center'});$('notes').setSelectionRange(start,start+lines[idx].length);
}
$('blank').onclick=()=>choose('');
document.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>choose(b.dataset.example));
$('results').onclick=e=>{
 const d=e.target.dataset;
 if(d.view){view=d.view;render();$('views').querySelector('[aria-pressed=true]').focus()}
 if(d.page){page+=Number(d.page);render();$('heading').focus()}
 if(d.line)selectLine(d.line);
 if(d.trial){
  const input=$('amount'+d.trial);
  input.value=(Number(d.value)/100).toFixed(2);
  trials.set(d.trial,input.value);recalc(pairs.find(p=>p.key===d.trial));
 }
};
$('out').onchange=e=>{
 const id=e.target.dataset.type;
 if(id){rows.find(r=>r.id===id).type=e.target.value;changed=true;render();$('type'+id).focus()}
};
$('out').oninput=e=>{
 const d=e.target.dataset;
 if(d.amount){trials.set(d.amount,e.target.value);recalc(pairs.find(p=>p.key===d.amount));return}
 if(d.field)rows.find(r=>r.id===d.id)[d.field]=e.target.value;
 else if(d.confirm)decisions.set(d.confirm+'-confirmed',e.target.checked?'yes':'');
 else if(d.pair||d.answer){
  decisions.set(d.pair||d.answer,e.target.value);
  const toggle=e.target.closest('article').querySelector('[data-confirm]');
  if(toggle){
   const k=toggle.dataset.confirm;
   decisions.delete(k+'-confirmed');
   toggle.checked=false;
   toggle.disabled=!(answer(k)&&answer(k+'-owner')&&answer(k+'-date'));
  }
 }
 else return;
 changed=true;refresh();
};
function matrix(){
 const csv=[['ID','Line','Speaker','Original statement','Label','Review status',...Object.values(fields),'Comparisons and decisions','Questions and answers']];
 for(const r of rows){
  const issues=pairs.filter(p=>p.a===r||p.b===r).map(p=>p.key+' '+p.why+'\n'+record(p));
  const qs=questions().filter(q=>q.r===r).map(q=>q.text+' '+(answer(r.id+'-'+r.ask.indexOf(q.text))||'Open'));
  csv.push([r.id,r.line,r.speaker,r.text,labels[r.type],state(r),...Object.keys(fields).map(k=>r.type==='request'?r[k]:''),issues.join('\n'),qs.join('\n')]);
 }
 return csv;
}
function csvCell(v){
 let s=String(v);
 if(/^[\s\u0000-\u001f]*[=+@-]/.test(s))s="'"+s;
 return '"'+s.replaceAll('"','""')+'"';
}
function save(isCSV){
 if($('notes').value!==notes||!rows.length)return;
 const data=matrix();
 let content;
 if(isCSV)content='\ufeff'+data.map(row=>row.map(csvCell).join(',')).join('\r\n');
 else{
  const block=v=>String(v).split('\n').map(l=>'    '+l).join('\n');
  const lines=['# Signal Desk review','These drafts need human review. A recorded decision does not rewrite a requirement.','## Original notes',block(notes),'## Comparisons'];
  for(const p of pairs)lines.push('### '+p.key,block(p.why),block(record(p)));
  if(!pairs.length)lines.push('No potential conflicts were flagged.');
  for(const row of data.slice(1)){
   lines.push('## '+row[0]+' (line '+row[1]+') '+row[4]);
   for(const i of [2,3,5,6,7,8,9,10,12])if(row[i])lines.push('### '+data[0][i],block(row[i]));
  }
  content=lines.join('\n\n');
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:isCSV?'text/csv;charset=utf-8':'text/markdown;charset=utf-8'}));a.download='signal-desk.'+(isCSV?'csv':'md');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);$('export').close();
}
$('download').onclick=()=>$('export').showModal();
$('close').onclick=()=>$('export').close();
$('csv').onclick=()=>save(true);
$('md').onclick=()=>save(false);
choose('approval');
