#!/usr/bin/env node
import {openSync,closeSync,fstatSync,readSync,constants} from 'node:fs';
import {runCli} from '../dist/cli.js';
const fail=(message,code)=>{throw Object.assign(Error(message),{code});};
const result=runCli(process.argv.slice(2),path=>{
  const fd=openSync(path,constants.O_RDONLY | (constants.O_NONBLOCK ?? 0));
  try {
    const info=fstatSync(fd);
    if(!info.isFile()) fail('Invalid input file','NOT_A_FILE');
    if(info.size>1048576) fail('Input too large','INPUT_TOO_LARGE');
    const buffer=Buffer.alloc(1048577);
    let total=0;
    while(total<buffer.length){
      const count=readSync(fd,buffer,total,buffer.length-total,null);
      if(count===0) break;
      total+=count;
    }
    if(total>1048576) fail('Input too large','INPUT_TOO_LARGE');
    return new TextDecoder('utf-8',{fatal:true}).decode(buffer.subarray(0,total));
  } finally {closeSync(fd);}
});
console.log(result.output);
process.exitCode=result.exitCode;
