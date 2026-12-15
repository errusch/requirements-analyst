const test=require('node:test'),assert=require('node:assert/strict');
const {samples,parse,compare,intent,measure,conflict,corpus,classify}=require('../docs/model');
test('the three workshops each include one comparison',()=>{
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
