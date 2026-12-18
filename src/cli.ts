import {validateContext} from './context.js';
import {validateHandoff} from './handoff.js';
import {validateInstructions} from './validation.js';
import {validateTaskManifest} from './check.js';
export function runCli(args: string[], read: (path:string)=>string) {
  if (args.length === 1 && args[0] === '--help') return {exitCode:0,output:'Usage: agentkit instructions FILE | agentkit task FILE | agentkit handoff FILE | agentkit context FILE'};
  if (args.length !== 2 || !['instructions','task','handoff','context'].includes(args[0]) || !args[1]) return {exitCode:2,output:JSON.stringify({error:'INVALID_ARGUMENTS'})};
  try {
    const content = read(args[1]);
    const result = args[0]==='instructions'?validateInstructions(content):args[0]==='context'?validateContext(JSON.parse(content)):args[0]==='handoff'?validateHandoff(JSON.parse(content)):validateTaskManifest(JSON.parse(content));
    return {exitCode:result.ok?0:1,output:JSON.stringify(result)};
  } catch { return {exitCode:2,output:JSON.stringify({error:'INVALID_OR_UNREADABLE_INPUT'})}; }
}
