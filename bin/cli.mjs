#!/usr/bin/env node
import {readFileSync,statSync} from 'node:fs';
import {runCli} from '../dist/cli.js';
const result=runCli(process.argv.slice(2),path=>{
  const info=statSync(path);
  if(!info.isFile() || info.size>1048576) throw Error('Invalid input file');
  return readFileSync(path,'utf8');
});
console.log(result.output);
process.exitCode=result.exitCode;
