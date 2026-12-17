'use strict';
const $=id=>document.getElementById(id);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={request:'Requirement',question:'Question',context:'Background',review:'Check label'};
const fields={rule:'Business requirement',story:'User story',criteria:'Acceptance criteria',test:'Suggested test',expected:'Expected result or check'};
let notes='',rows=[],pairs=[],decisions=new Map(),view='issues',example='',changed=false;
const reqs=()=>rows.filter(r=>r.type==='request');
const questions=()=>rows.flatMap(r=>r.type==='question'?[{r,text:r.text}]:r.type==='request'?r.ask.map(text=>({r,text})):[]);
const answer=k=>(decisions.get(k)||'').trim();
const state=r=>pairs.some(p=>(p.a===r||p.b===r)&&!answer(p.key))?'Check conflict':r.type==='request'?'Draft':labels[r.type];
const source=r=>'<button class="ref" data-line="'+r.line+'">Line '+r.line+'</button>';
const quote=r=>'<div class="quote">'+source(r)+' <b>'+esc(r.speaker||'No speaker listed')+'</b><p>'+esc(r.text)+'</p></div>';
function refresh(){
 const label=(n,word)=>n+' '+word+(n===1?'':'s');
 $('summary').textContent=rows.length?[label(reqs().length,'draft requirement'),label(questions().length,'question'),label(pairs.filter(p=>!answer(p.key)).length,'open comparison')].join(', '):'';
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
const exampleQuestions = {
 refunds:'Can an agent issue a $300 refund without a manager’s approval?',
 delivery:'How soon do drivers need to hear about a route change?',
 access:'Can contractors download the customer report?'
};
function questionFor(a,b,why){
 if(notes===samples[example] && a.line===1 && b.line===2)return exampleQuestions[example] || why;
 return why;
}
function render(){
 pairs=compare(rows);refresh();
 const groups={issues:'Conflicts',drafts:'Requirements',questions:'Questions',lines:'All notes'};
 $('views').innerHTML=rows.length?Object.entries(groups).map(([k,label])=>'<button data-view="'+k+'" aria-pressed="'+(k===view)+'">'+label+'</button>').join(''):'';
 $('download').disabled=!rows.length;
 arrangeReview();
 let html='';
 if(!rows.length)html='<p class="empty">Enter stakeholder notes or try one of the examples above. The review will appear here.</p>';
 else if(view==='issues'){
  html=pairs.map(({a,b,why,key})=>'<article class="compare"><h3>'+esc(questionFor(a,b,why))+'</h3>'+quote(a)+quote(b)+'<label for="'+key+'">What did the team decide?</label><textarea id="'+key+'" data-pair="'+key+'" rows="2" placeholder="Leave this open until someone confirms the rule.">'+esc(decisions.get(key)||'')+'</textarea><small>Update the affected requirements separately. The original notes stay as written.</small></article>').join('');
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
}
function analyze(){
 const value=$('notes').value;
 if(!value.trim()){warn('Add at least one note first.');return}
 const parsed=parse(value);
 if(!parsed.length){warn('Add a request or question first.');return}
 if(parsed.length>80||parsed.some(r=>r.text.length>700)){warn('Split this into smaller batches of up to 80 statements, with 700 characters per statement.');return}
 if(value!==notes){
  if(changed&&!confirm('Analyzing different notes will replace your edits. Continue?'))return;
  notes=value;rows=parsed;decisions.clear();changed=false;
  view=compare(rows).length?'issues':reqs().length?'drafts':'lines';
 }
 $('results').classList.remove('stale');$('message').textContent='';render();counts();
}
function warn(s){$('message').textContent=s;$('notes').focus()}
function counts(){
 $('count').textContent=$('notes').value.length.toLocaleString()+' of 10,000 characters';
 document.querySelectorAll('[data-example]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.example===example&&$('notes').value===samples[example]));
}
function choose(k){
 if((changed||$('notes').value!==notes||(!example&&notes))&&!confirm('Replace the current notes and review? Download your work first if you need a copy.'))return;
 example=k;notes='';rows=[];pairs=[];decisions.clear();changed=false;
 $('notes').value=samples[k]||'';$('results').classList.remove('stale');counts();
 if(k)analyze();else{render();$('message').textContent='';$('notes').focus()}
}
$('notes').oninput=()=>{
 counts();const stale=$('notes').value!==notes;
 $('results').classList.toggle('stale',stale);
 $('download').disabled=stale||!rows.length;
 $('message').textContent=stale?'Analyze your changes to refresh the review.':'';
};
$('run').onclick=()=>{const custom=$('notes').value!==samples[example];analyze();if(notes&&notes===$('notes').value){if(custom)example='';$('heading').focus();$('heading').scrollIntoView({block:'start'})}};
$('blank').onclick=()=>choose('');
document.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>choose(b.dataset.example));
$('results').onclick=e=>{
 const d=e.target.dataset;
 if(d.view){view=d.view;render();$('views').querySelector('[aria-pressed=true]').focus()}
 if(d.line){
  const lines=notes.split('\n'),idx=Number(d.line)-1,start=lines.slice(0,idx).reduce((t,l)=>t+l.length+1,0);
  $('notes').focus();$('notes').scrollIntoView({block:'center'});$('notes').setSelectionRange(start,start+lines[idx].length);
 }
};
$('out').onchange=e=>{
 const id=e.target.dataset.type;
 if(id){rows.find(r=>r.id===id).type=e.target.value;changed=true;render();$('type'+id).focus()}
};
$('out').oninput=e=>{
 const d=e.target.dataset;
 if(d.field)rows.find(r=>r.id===d.id)[d.field]=e.target.value;
 else if(d.pair||d.answer)decisions.set(d.pair||d.answer,e.target.value);
 else return;
 changed=true;refresh();
};
function matrix(){
 const csv=[['ID','Line','Speaker','Original statement','Label','Review status',...Object.values(fields),'Comparisons and decisions','Questions and answers']];
 for(const r of rows){
  const issues=pairs.filter(p=>p.a===r||p.b===r).map(p=>p.key+' '+p.why+' '+(answer(p.key)||'Open'));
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
  for(const p of pairs)lines.push('### '+p.key,block(p.why),block(answer(p.key)||'Open'));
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
choose('refunds');
