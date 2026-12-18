import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectName } from '../dist/index.js';
test('foundation exports project name', () => assert.equal(projectName, 'agentkit'));
