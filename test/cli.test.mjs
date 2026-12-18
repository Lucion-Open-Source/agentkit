import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runCli} from '../dist/cli.js';
test('help',()=>assert.equal(runCli(['--help'],()=>{throw Error()}).exitCode,0));
test('invalid arguments',()=>assert.equal(runCli([],()=>{throw Error()}).exitCode,2));
test('valid input',()=>assert.equal(runCli(['instructions','AGENTS.md'],()=>'# Instructions').exitCode,0));
test('invalid input',()=>assert.equal(runCli(['instructions','AGENTS.md'],()=>'').exitCode,1));
test('read failure',()=>assert.equal(runCli(['task','task.json'],()=>{throw Error()}).exitCode,2));
