import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateInstructions} from '../dist/validation.js';
test('nonempty instructions',()=>assert.deepEqual(validateInstructions('# Project\nRun tests.'),{ok:true,diagnostics:[]}));
test('empty instructions',()=>assert.deepEqual(validateInstructions(' \n'),{ok:false,diagnostics:['EMPTY_INSTRUCTIONS']}));
test('null character',()=>assert.deepEqual(validateInstructions('a\u0000b'),{ok:false,diagnostics:['INVALID_CONTROL_CHARACTER']}));
