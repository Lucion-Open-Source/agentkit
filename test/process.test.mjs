import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const run=(args)=>spawnSync(process.execPath,['bin/cli.mjs',...args],{encoding:'utf8',timeout:5000});
test('process help',()=>assert.equal(run(['--help']).status,0));
test('process validation and bounded input',()=>{
 const dir=mkdtempSync(join(tmpdir(),'kit-test-'));
 try{
 const file=join(dir,'input.txt');
 const args=['instructions',file];
 writeFileSync(file,'# Instructions');
 const good=run(args);assert.equal(good.status,0);assert.equal(JSON.parse(good.stdout).ok,true);
 writeFileSync(file,'');assert.equal(run(args).status,1);
 writeFileSync(file,Buffer.alloc(1048577));assert.equal(run(args).status,2);
 writeFileSync(file,Buffer.from([255]));assert.equal(run(args).status,2);
 rmSync(file);assert.equal(run(args).status,2);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('process workflow validates bundled examples',()=>{
 const result=run(['workflow','examples/AGENTS.md','examples/task.json','examples/context.json','examples/handoff.json']);
 assert.equal(result.status,0,result.stderr);
 assert.deepEqual(JSON.parse(result.stdout),{ok:true,diagnostics:[]});
});
