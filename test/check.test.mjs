import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateTaskManifest} from '../dist/check.js';
test('valid task',()=>assert.equal(validateTaskManifest({id:'T1',title:'Build',objective:'Compile',acceptanceCriteria:['Tests pass']}).ok,true));
test('invalid root',()=>assert.deepEqual(validateTaskManifest(null).diagnostics,['INVALID_MANIFEST']));
test('invalid fields',()=>assert.deepEqual(validateTaskManifest({id:'',title:3,objective:'',acceptanceCriteria:[]}).diagnostics,['INVALID_ID','INVALID_TITLE','INVALID_OBJECTIVE','INVALID_ACCEPTANCE_CRITERIA']));
