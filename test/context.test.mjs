import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateContext} from '../dist/context.js';
import {runCli} from '../dist/cli.js';
const valid={taskId:'T1',summary:'Review',references:[{kind:'file',value:'missing.md'},{kind:'url',value:'https://example.invalid'}]};
test('inert references',()=>assert.equal(validateContext(valid).ok,true));
test('invalid kind',()=>assert.equal(validateContext({...valid,references:[{kind:'execute',value:'test'}]}).ok,false));
test('invalid root',()=>assert.equal(validateContext(null).ok,false));
test('context CLI',()=>assert.equal(runCli(['context','context.json'],()=>JSON.stringify(valid)).exitCode,0));
