'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync(__dirname+'/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({});vm.runInContext(script.slice(0,script.indexOf('// UI START')),ctx);
const run=expr=>JSON.parse(JSON.stringify(vm.runInContext(expr,ctx)));

let result=run('analyzeTrace(JSON.stringify([{name:"A",durationMs:30,status:"ok",inputTokens:10},{name:"B",durationMs:70,status:"error",outputTokens:5}]))');
assert.equal(result.duration,100);assert.equal(result.tokens,15);assert.equal(result.errors,1);assert.equal(result.slowest.name,'B');
assert.throws(()=>run('analyzeTrace("not json")'));assert.throws(()=>run('analyzeTrace("[]")'));assert.throws(()=>run('analyzeTrace(JSON.stringify([{name:"A",durationMs:-1,status:"ok"}]))'));assert.throws(()=>run('analyzeTrace(JSON.stringify([{name:"A",durationMs:1,status:"wrong"}]))'));

const sorted=run('(()=>{const a=[{name:"a",durationMs:1,inputTokens:10,outputTokens:2},{name:"b",durationMs:20,inputTokens:1,outputTokens:1}];return [sortSteps(a,"duration").map(r=>r.name),sortSteps(a,"tokens").map(r=>r.name),a.map(r=>r.name)]})()');
assert.deepEqual(sorted,[['b','a'],['a','b'],['a','b']]);
assert.throws(()=>run('sortSteps([],"bad")'));
// Exercise the real file/input/reset handlers with deferred reads and a minimal DOM.
function element(){return {value:'',textContent:'',className:'',children:[],listeners:{},
  addEventListener(type,handler){this.listeners[type]=handler;},
  replaceChildren(){this.children=[];},append(...nodes){this.children.push(...nodes);},setAttribute(){}};}
const elements=new Map();
const get=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id);};
const trace=name=>JSON.stringify([{name,durationMs:1,status:'ok'}]);
get('trace').value=trace('Sample');get('filter').value='all';get('sort').value='input';
const fakeDocument={getElementById:get,createElement:element,createTextNode:text=>({textContent:text})};
vm.runInContext(script,vm.createContext({document:fakeDocument}));
const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return {promise,resolve,reject};};
function select(read){get('file').files=[{size:100,text:()=>read.promise}];return get('file').onchange();}
async function testFileReads(){
  const old=deferred(),newer=deferred();const first=select(old),second=select(newer);
  newer.resolve(trace('Newer'));await second;old.resolve(trace('Older'));await first;
  assert.equal(get('trace').value,trace('Newer'));
  const editing=deferred(),pendingEdit=select(editing);get('trace').value=trace('Manual edit');get('trace').listeners.input();
  editing.resolve(trace('Stale file'));await pendingEdit;assert.equal(get('trace').value,trace('Manual edit'));
  const resetting=deferred(),pendingReset=select(resetting);get('reset').onclick();
  resetting.resolve(trace('Stale file'));await pendingReset;assert.equal(get('trace').value,trace('Sample'));
  const failed=deferred(),latest=deferred();const failing=select(failed),succeeding=select(latest);
  latest.resolve(trace('Latest'));await succeeding;failed.reject(Error('Read failed'));await failing;
  assert.equal(get('trace').value,trace('Latest'));assert.equal(get('error').textContent,'');
  const unreadable=deferred(),pendingFailure=select(unreadable);unreadable.reject(Error('Read failed'));await pendingFailure;
  assert.equal(get('error').textContent,'Unable to read file.');
  const pending=deferred(),pendingRead=select(pending);get('file').files=[{size:2_000_001,text:()=>{throw Error('Must not read oversize file');}}];await get('file').onchange();
  pending.resolve(trace('Stale file'));await pendingRead;assert.equal(get('trace').value,trace('Latest'));assert.equal(get('error').textContent,'File exceeds 2 MB.');
}
testFileReads().then(()=>console.log('All trace analysis and file-loading tests passed.')).catch(error=>{console.error(error);process.exitCode=1;});
