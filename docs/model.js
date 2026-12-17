'use strict';
// A small supervised intent model. These are fictional training examples.
// Binary unigram and bigram features feed a regularized softmax classifier.
const corpus = {
 request:[
 'Please add a column for location','I want to approve refunds','We need to export each file','I need the order history','The service must alert the team','The portal should warn staff','We would like a refund screen','Send the report every day','Notify agents when the status changes','Email the customer a receipt','Save the ticket details','Customers can view their orders','We require a signed copy','Display the date on the calendar','Let the team download a copy','Managers may edit an invoice','Block users from deleting records','Route critical requests to a supervisor','Support must not change the fee','Allow customers to track their package','The system has to reject a duplicate','Agents cannot access private records','Add a search box','Show the last ten orders','Each request needs a tracking number','Return the list in two seconds','We should be able to reassign the owner','Generate a weekly summary','It must work offline','I need to see when a payment failed'
 ],
 question:[
 'Which team receives the file','When does the timer start','Who will own the queue','Do we need the old log','What is the deadline','Can we archive messages','How often should this run','Should we include contractors','Is this required','We have not decided on a limit','What happens when the network fails','Could we ask operations','We still need to decide who approves','The threshold is undecided','We are unsure about access','The cutoff is TBD'
 ],
 context:[
 'We met yesterday to talk about rollout','Today the team uses a spreadsheet','Currently invoices go through the office','Yesterday we reviewed the requests','The old screen was slow','The manager described the current process','We have a call on Friday','Last month we lost two orders','Thanks everyone','Next meeting on Tuesday','The project started in June','We already have a report','Our team usually does this manually','The form is slow today','People are frustrated','We discussed staffing','The current tool can print a report','We used to have five agents','We keep our records in a shared drive','The invoice arrived last week','We saw an error','The customer called back','Our manager was late','That is a good idea','No change to this workflow'
 ]
};
const words=s=>s.toLowerCase().replace(/’/g,"'").match(/[a-z]+(?:'[a-z]+)?/g)||[];
function features(s){
 const a=words(s);
 return [...new Set(['#',...a,...a.slice(1).map((v,i)=>a[i]+' '+v),'^'+a[0]])];
}
function train(examples){
 const labels=Object.keys(examples),weights=new Map();
 const rows=labels.flatMap((label,i)=>examples[label].map(s=>[features(s),i]));
 for(const [x] of rows)for(const f of x)weights.set(f,labels.map(()=>0));
 function predict(x){
  const scores=labels.map((_,i)=>x.reduce((v,f)=>v+(weights.get(f)?.[i]||0),0));
  const ex=scores.map(s=>Math.exp(s-Math.max(...scores)));
  return ex.map(v=>v/ex.reduce((a,b)=>a+b,0));
 }
 for(let epoch=0;epoch<90;epoch++){
  const gradient=new Map([...weights].map(([f,w])=>[f,w.map(n=>-.09*n)]));
  for(const [x,y] of rows){
   const prob=predict(x);
   for(const f of x)prob.forEach((v,i)=>gradient.get(f)[i]+=Number(i===y)-v);
  }
  for(const [f,w] of weights)w.forEach((v,i)=>w[i]=v+.045*gradient.get(f)[i]);
 }
 return s=>{
  const probs=predict(features(s));
  return {label:labels[probs.indexOf(Math.max(...probs))],margin:Math.max(...probs)-probs.slice().sort((a,b)=>b-a)[1]};
 };
}
const classify=train(corpus);
const samples={
 approval:`Service desk: Agents must get manager approval for refunds over $250.
Finance: Agents must get manager approval for refunds of $250 or more.
Operations: Send customers a receipt when a refund clears.
Service desk: Who approves a refund if the manager is away?
Finance: Today we look up the original payment by hand.`,
 refunds:`Service desk: Agents can issue refunds up to $500 without a manager’s approval so customers don’t have to wait for a callback.
Finance: Agents can issue refunds up to $250 without a manager’s approval so larger refunds get a second review.
Operations: Send customers a receipt when a refund clears.
Reporting: Supervisors need to export the refund log regularly so they can check for duplicate payments.
Service desk: Who handles a refund when the original card has expired?
Finance: Today we look up the original transaction by hand.`,
 delivery:`Dispatch: The system must notify drivers within 30 minutes of a route change.
Drivers: The system must notify drivers within 1 hour of a route change.
Dispatch: Drivers need to confirm delivery so customers know the order arrived.
Support: Show the delivery photo quickly.
Operations: What happens if the driver is offline?`,
 access:`Support: Contractors can download the customer report.
Privacy: Contractors must not download the customer report.
Reporting: Managers should receive a weekly summary of new cases.
Audit: We need to keep the access log for 90 days.
Support: We currently send a spreadsheet on Fridays.`
};
const lower=s=>s.charAt(0).toLowerCase()+s.slice(1);
const cleanEnd=s=>s.trim().replace(/[.!?]+$/,'');
const vague=/\b(quickly|quick|fast|soon|immediately|regularly|frequently|easy|easily|efficiently|timely|user.friendly|as needed|real[ -]?time|promptly|appropriate|reasonable|better|seamless|simple)\b/i;
const negative=/\b(must not|may not|should not|will not|can['’]t|cannot|never|do not|don['’]t|prohibit|forbid|disallow|block|prevent)\b/i;
const stop=new Set(words('me a an be i we need needs system will should must have has to do allow let only may would can not never able want the our use for and at of by without within than over under up after before least more less no mustn’t cannot can’t minute minutes hours hour days day seconds second dollars usd when in with every please could per'));
function terms(s){
 return new Set(words(s).filter(w=>!stop.has(w)).map(w=>w.replace(/ies$/,'y').replace(/s$/,'')));
}
function measure(s){
 const re=/(\$\s*|USD\s*)?(\d[\d,]*(?:\.\d+)?)\s*(%|seconds?\b|minutes?\b|hours?\b|days?\b|weeks?\b|months?\b|years?\b|dollars?\b|USD\b)?/gi;
 return [...s.matchAll(re)].map(m=>{
  const unit=m[1]?'usd':(m[3]||'number').toLowerCase().replace(/s$/,'').replace('dollar','usd');
  const scale=({second:1,minute:60,hour:3600,day:86400,week:604800})[unit];
  return {value:Number(m[2].replaceAll(',',''))*(scale||1),unit:scale?'seconds':unit,text:m[0].trim()};
 });
}
// Compare dollar conditions in cents. A clause that does not match an amount
// says nothing about any other policy that might apply to that transaction.
const amountPattern=String.raw`\$(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?(?!\d|[.,]\d|[A-Za-z])`;
function cents(s){
 if(!/^\$?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?$/.test(s))return null;
 const clean=s.replace(/^\$/,'').replaceAll(',','');
 const [whole,fraction='']=clean.split('.');
 const n=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 return Number.isSafeInteger(n)&&n<1e13?n:null;
}
const dollars=n=>'$'+(n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function interval(text){
 const clause=text.split(/\s+so\s/i)[0];
 const amounts=clause.match(new RegExp(amountPattern,'g'))||[];
 if((clause.match(/\$/g)||[]).length!==amounts.length||amounts.some(s=>cents(s)===null))return null;
 // Endpoints of "from ... to ..." are provisional and must be confirmed.
 if(amounts.length===2){
  const pair=clause.match(new RegExp(String.raw`\b(?:from|between)\s+(${amountPattern})\s+(?:to|through|and)\s+(${amountPattern})`,'i'));
  if(!pair||cents(pair[1])>cents(pair[2]))return null;
  return {low:cents(pair[1]),high:cents(pair[2]),phrase:pair[0],range:true};
 }
 if(amounts.length!==1)return null;
 const match=clause.match(new RegExp(String.raw`(?:\b(up to|at least|at most|more than|over|above|under|below|less than|greater than)\s+)?(${amountPattern})(?:\s+(or more|or less|or above|or below|and above|and over|or higher|or lower))?`,'i'));
 const [,before,amount,after]=match;
 if(!!before===!!after||/\b(?:no|not)\s+$/i.test(clause.slice(0,match.index)))return null;
 const op=(before||after).toLowerCase(),n=cents(amount);
 let low=0,high=Infinity;
 if(/^(over|above|more than|greater than)$/.test(op))low=n+1;
 else if(/^(under|below|less than)$/.test(op))high=n-1;
 else if(/^(at least|or more|or above|and above|and over|or higher)$/.test(op))low=n;
 else high=n;
 return {low,high,phrase:match[0]};
}
function applies(rule,n){return n>=rule.low&&n<=rule.high}
function exampleAmount(first,second){
 if(!first||!second)return null;
 const candidates=[first.low,second.low,first.high+1,second.high+1,first.high,second.high];
 return candidates.find(n=>Number.isFinite(n)&&n<1e13&&n>=0&&applies(first,n)!==applies(second,n))??null;
}
function conflict(a,b){
 const left=terms(a.text.split(/\s+so\s/i)[0]),right=terms(b.text.split(/\s+so\s/i)[0]),common=[...left].filter(w=>right.has(w));
 if(common.length<2||common.length/Math.min(left.size,right.size)<.6)return '';
 const first=interval(a.text),second=interval(b.text);
 if(first&&second){
  const n=exampleAmount(first,second);
  if(n!==null)return 'At '+dollars(n)+', “'+first.phrase+'” and “'+second.phrase+'” give different results. Do they cover the same situation?';
  if(negative.test(a.text)===negative.test(b.text))return '';
 }
 const x=measure(a.text),y=measure(b.text);
 if(x.length===1&&y.length===1&&x[0].unit===y[0].unit&&x[0].value!==y[0].value)
  return 'One note says '+x[0].text+' and the other says '+y[0].text+'. Do those limits apply to the same situation?';
 if(negative.test(a.text)!==negative.test(b.text))return 'One note appears to allow something the other rules out. Does the same policy apply to both groups?';
 return '';
}
function intent(s){
 const guess=classify(s);
 if(/\?|^(who|what|when|where|why|how|which|can we|could we|should we)\b|\b(tbd|undecided|not decided)\b/i.test(s))return 'question';
 if(/^(today|currently|last week|yesterday|we currently)\b/i.test(s))return 'context';
 if(/\b(must|should|shall|need(?:s)? to|cannot|can['’]t|may not|want to|required to)\b/i.test(s))return 'request';
 return guess.margin<.12?'review':guess.label;
}
function draft(text,speaker){
 const plain=cleanEnd(text),[main,...why]=plain.split(/\s+so (?:that )?/i);
 const m=main.match(/^([\w ’'-]{1,50}?)\s+(must not|should not|cannot|can['’]t|must|should|can|may|shall|need to|needs to|want to|wants to|would like to|have to|has to)\s+(.+)$/i);
 const actor=m?m[1]:speaker;
 const person=/^(i|we|system|the system|it|platform|the platform|app|the app)$/i.test(actor)?speaker:actor;
 const goal=m?(negative.test(m[2])?'be prevented from taking this action':m[3]):'';
 const reason=why.join(' so ');
 const unclear=text.match(vague)?.[0];
 const ask=[];
 if(!person)ask.push('Who will use this, and who can confirm the request?');
 if(unclear)ask.push('How would we measure “'+unclear+'”? What result would pass the test?');
 if(!reason)ask.push('What should change for the person doing this work?');
 const amount=measure(main)[0];
 if(amount&&/up to|under|over|limit|at least|above|below/i.test(main))ask.push('Which rule applies exactly at '+amount.text+', and what happens outside that limit?');
 if(!m&&!/\b(when|after|before|if|every|once)\b/i.test(main))ask.push('What starts this process, and what should happen if it fails?');
 const job=person.replace(/^the /i,'').toLowerCase();
 const role=/^(agents?|drivers?|customers?|supervisors?|contractors?|users?|managers?|analysts?|clerks?|auditors?|stockers?|operators?|employees?)$/.test(job)?job.replace(/s$/,''):null;
 const who=role?'As '+(/^[aeiou]/.test(role)?'an ':'a ')+role:person?'In '+person:'As [confirm role]';
 const system=m&&/^(the )?(system|app|platform|it)$/i.test(m[1]);
 const objective=system&&!negative.test(main)?'the system to '+goal:goal&&!negative.test(main)?'to '+goal:'the following rule in place';
 let story=who+', I need '+objective+(reason?' so '+reason.replace(/^they can /i,'I can '):'')+'.';
 if(objective==='the following rule in place')story+=' '+main+'.';
 if(!reason)story+=' The business reason still needs confirmation.';
 const rule=plain+'.';
 let criteria='The reviewer can demonstrate the requested behavior using a test record. '+rule;
 if(m&&!negative.test(main))criteria=main+'.';
 if(!m&&/^[a-z]+ .+ when /i.test(main)){
  const [action,event]=main.split(/ when /i);
  criteria='When '+event+', '+lower(action)+'.';
  story=who+', I need the system to '+lower(main)+'.'+(reason?'':' The business reason still needs confirmation.');
 }
 const limit=amount?.text;
 let test='Use a representative record and repeat the action with a missing input. Confirm the expected exception with the owner.';
 let expected='Check the observed result against the proposed rule and record any difference.';
 if(negative.test(main)){
  criteria=rule;
  test='Try the restricted action with the affected account, then repeat it with an authorized account.';
  expected='The restricted account cannot complete the action. Confirm which other roles may proceed.';
 }else if(limit&&/up to \$/i.test(main)){
  const amt=amount.value;
  criteria='If the team confirms that '+limit+' is included, an agent can complete a refund for that amount without manager approval.';
  if(!/refund/i.test(main)||!/without a manager/i.test(main))criteria=rule+' Confirm whether the limit includes '+limit+'.';
  test='Try $'+(amt-.01).toFixed(2)+', '+limit+' and $'+(amt+.01).toFixed(2)+' under the same conditions.';
  expected='If the limit is inclusive, the first two amounts qualify. Confirm who handles the amount above the limit.';
 }else if(amount?.unit==='seconds'&&/within/i.test(main)){
  criteria=rule+' Measure elapsed time from the agreed starting event to completion.';
  test='Record the start time and test just before, exactly at and just after '+limit+'.';
  expected='A result after '+limit+' misses the deadline. Confirm the starting event and how to handle the exact boundary.';
 }else if(/receipt/i.test(main)){
  test='Trigger the event once, replay it with the same ID, then try a failed transaction.';
  expected='Check who receives a receipt and whether the replay creates a duplicate. Agree on the failed transaction behavior.';
 }else if(/export|download/i.test(main)){
  test='Try a populated report and an empty one, then repeat with a second role.';
  expected='Compare the exported records with the source and check which fields each role may see.';
 }
 const scope=interval(main);
 if(scope&&!negative.test(main)&&!/up to \$/i.test(main)){
  const edge=measure(main).filter(x=>x.unit==='usd');
  criteria=rule;
  if(!ask.some(q=>q.includes('exactly at')))ask.push('Who confirms which amounts fall within “'+scope.phrase+'”?');
  test=edge.map(x=>{
   const n=cents(x.text);
   return 'Test '+[n-1,n,n+1].filter(v=>v>=0).map(dollars).join(', ')+'.';
  }).join(' ');
  expected='Confirm whether “'+scope.phrase+'” applies to each amount. Check who handles any exceptions.';
 }
 if(unclear)criteria=rule;
 return {story,rule,ask,criteria:unclear?'Agree on a measurable replacement for “'+unclear+'” before testing. '+rule:criteria,test,expected};
}
function parse(notes){
 const rows=[];
 notes.split(/\r?\n/).forEach((raw,i)=>{
  let line=raw.replace(/^\s*(?:[-*•]|\d+[.)])\s+/,'').trim();
  if(!line)return;
  const match=line.match(/^([^:!?\d]{1,45}):\s+(.+)/);
  const speaker=match?match[1].trim():'';
  for(const text of (match?match[2]:line).split(/(?<=[.!?])\s+(?=[A-Z])/)){
   const type=intent(text);
   rows.push({id:'R'+String(rows.length+1).padStart(2,'0'),line:i+1,speaker,text,type,original:type,...draft(text,speaker)});
  }
 });
 return rows;
}
function compare(rows){
 const req=rows.filter(r=>r.type==='request'),pairs=[];
 for(let i=0;i<req.length;i++)for(const b of req.slice(i+1)){
  const a=req[i],why=conflict(a,b);
  if(why)pairs.push({a,b,why,key:a.id+'-'+b.id});
 }
 return pairs;
}
if(typeof module!=='undefined')module.exports={corpus,train,classify,samples,parse,compare,conflict,draft,intent,measure,cents,dollars,interval,applies,exampleAmount};
