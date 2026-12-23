import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const dir=mkdtempSync(join(tmpdir(),'package-acceptance-'));
const npm=(args,cwd)=>execFileSync('npm',args,{cwd,encoding:'utf8',timeout:60000});
try {
 const [pack]=JSON.parse(npm(['pack','--ignore-scripts','--json','--pack-destination',dir],process.cwd()));
 const paths=pack.files.map(f=>f.path);
 for(const file of ['package.json','README.md','LICENSE','NOTICE','CHANGELOG.md','bin/cli.mjs','dist/cli.js','dist/index.js','dist/index.d.ts','dist/workflow.js','dist/workflow.d.ts']) assert(paths.includes(file),file);
 for(const path of paths) assert(/^(package\.json|README\.md|LICENSE|NOTICE|CHANGELOG\.md|(?:bin|dist|examples)\/[^/]+)$/.test(path),'Unexpected package file: '+path);
 writeFileSync(join(dir,'package.json'),JSON.stringify({name:'isolated-test',version:'0.0.0',private:true}));
 npm(['install','--offline','--ignore-scripts','--no-audit','--no-fund',join(dir,pack.filename)],dir);
 const executable=join(dir,'node_modules','.bin','agentkit');
 const installed=join(dir,'node_modules','@lucion-open-source','agentkit','examples');
 for(const args of [['instructions','AGENTS.md'],['task','task.json'],['handoff','handoff.json'],['context','context.json']]){
   const index=1;
   args[index]=resolve(installed,args[index]);
   const result=JSON.parse(execFileSync(executable,args,{cwd:dir,encoding:'utf8',timeout:5000}));
   assert.equal(result.ok,true);
 }
 const workflow=JSON.parse(execFileSync(executable,['workflow',...['AGENTS.md','task.json','context.json','handoff.json'].map(file=>resolve(installed,file))],{cwd:dir,encoding:'utf8',timeout:5000}));
 assert.equal(workflow.ok,true);
 const api=execFileSync(process.execPath,['--input-type=module','-e',"import { validateWorkflow } from '@lucion-open-source/agentkit'; if (typeof validateWorkflow !== 'function') process.exit(1);"],{cwd:dir,encoding:'utf8',timeout:5000});
 assert.equal(api,'');
 console.log('Package acceptance passed:',pack.filename,paths.length,'files');
} finally {rmSync(dir,{recursive:true,force:true});}
