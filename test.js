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
console.log('All tests passed.');
