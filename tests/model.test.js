const test=require('node:test'),assert=require('node:assert/strict');
const {samples,parse,compare,intent,measure,conflict,corpus,classify}=require('../docs/model');
test('the fictional workshops each include one comparison',()=>{
 for(const example of Object.values(samples)){
  const rows=parse(example);
  const pairs=compare(rows);
  assert.equal(pairs.length,1);
  assert.equal(pairs[0].key,'R01-R02');
  rows[1].type='context';
  assert.equal(compare(rows).length,0);
 }
});
test('the classifier handles held-out requests, questions and background',()=>{
 for(const [kind,examples] of Object.entries({
  request:['Please add a link','I need to review late invoices','The portal should reject a duplicate'],
  context:['We met yesterday to discuss the budget','Last month we received several calls','We already have a spreadsheet'],
  question:['What is the required total','Which team receives the report','Who will own the process']
 }))for(const s of examples){
   assert.ok(!Object.values(corpus).flat().includes(s));
   assert.equal(classify(s).label,kind,s);
 }
});
test('units and unrelated fields',()=>{
 const issues=(a,b)=>compare(parse(a+'\n'+b)).length;
 assert.equal(issues('Notify drivers within 60 minutes','Notify drivers within 1 hour'),0);
 assert.equal(issues('Agents should issue refunds up to $300','Agents should issue refunds up to $350'),1);
 assert.equal(issues('Users must export 1000 entries','Users must import 500 orders'),0);
 assert.equal(measure('up to $1,240.50')[0].value,1240.5);
});
test('context, ambiguity, source references and boundaries',()=>{
 const r=parse(samples.refunds);
 assert.match(r[0].test,/499.99/);
 assert.match(r[0].story,/As an agent/);
 assert.ok(r[3].ask.some(q=>q.includes('regularly')));
 assert.equal(r[4].type,'question');assert.equal(r[5].type,'context');
 assert.equal(parse('\nSam: I need an export. Who approves it?')[1].line,2);
 assert.deepEqual(parse('   '),[]);
});
const {cents,dollars,interval,applies,exampleAmount}=require('../docs/model');
test('the same refund needs review at exactly $250',()=>{
 const rows=parse(samples.approval);
 const [a,b]=rows.map(r=>interval(r.text));
 assert.equal(exampleAmount(a,b),25000);
 assert.match(compare(rows)[0].why,/\$250\.00/);
 for(const [n,x,y] of [[24999,false,false],[25000,false,true],[25001,true,true]]){
  assert.equal(applies(a,n),x);assert.equal(applies(b,n),y);
 }
 for(const row of rows.slice(0,2)){
  assert.match(row.criteria,/must get manager approval/);
  assert.match(row.test,/249\.99.*250\.00.*250\.01/);
 }
});
test('common dollar operators use exact cents and respect equivalent wording',()=>{
 const issues=(a,b)=>compare(parse([a,b].map(t=>'Agents must approve refunds '+t+'.').join('\n')));
 assert.equal(issues('at least $250','of $250 or more').length,0);
 assert.equal(issues('up to $250','of $250 or less').length,0);
 assert.equal(issues('over $250','at least $250.01').length,0);
 assert.equal(issues('under $250','at most $250').length,1);
 assert.equal(issues('over $250','of $250 or more').length,1);
 assert.equal(issues('from $20 to $250','from $20 to $500').length,1);
 assert.equal(issues('from $20 to $250','from $25 to $250').length,1);
 assert.equal(issues('from $20 to $250','between $20 and $250').length,0);
 const pair=issues('from $20 to $250','from $20 to $500')[0];
 assert.match(pair.why,/\$250\.01/);assert.match(pair.a.test,/19\.99.*250\.01/);
});
test('invalid or unsupported conditions do not generate a transaction test',()=>{
 assert.equal(cents('$1,234.50'),123450);
 assert.equal(dollars(123450),'$1,234.50');
 for(const s of ['','$','-5','1.001','1,20','0x10','1e6','12.','100000000000'])assert.equal(cents(s),null,s);
 for(const s of ['under $200.001','from $50 to $10','over $10 and under $50','not over $300','$20 fee','at least $1,2','no more than $50'])assert.equal(interval(s),null,s);
});
