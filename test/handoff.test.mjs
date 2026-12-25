import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateHandoff} from '../dist/handoff.js';
import {runCli} from '../dist/cli.js';
const valid={taskId:'T1',from:'A',to:'B',summary:'Tests pass',nextAction:'Review',completed:['Build'],blockers:[]};
test('valid handoff',()=>assert.equal(validateHandoff(valid).ok,true));
test('missing next action',()=>assert.deepEqual(validateHandoff({...valid,nextAction:''}).diagnostics,['INVALID_NEXTACTION']));
test('invalid blockers',()=>assert.equal(validateHandoff({...valid,blockers:[3]}).ok,false));
test('CLI handoff',()=>assert.equal(runCli(['handoff','handoff.json'],()=>JSON.stringify(valid)).exitCode,0));
