import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const code=ts.transpileModule(readFileSync(new URL('../lib/tournament.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {initial,mutate,mvpRanking,playerLabel}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
function setup(){const s=initial();for(const name of ['A','B']){mutate(s,{type:'team',name,players:name+'1\n'+name+'2'},true);mutate(s,{type:'assign',letter:name,teamId:s.teams.at(-1).id},true)}return s}
test('only organizer changes numbers; duplicates, invalid players and invalid numbers are rejected',()=>{
 const s=setup(),t=s.teams[0];
 assert.throws(()=>mutate(s,{type:'player-numbers',teamId:t.id,numbers:{A1:7}},false));
 for(const numbers of [{A1:7,A2:7},{Other:1},{A1:0},{A1:100},{A1:1.5},{A1:'7'},null,[]])assert.throws(()=>mutate(s,{type:'player-numbers',teamId:t.id,numbers},true));
 mutate(s,{type:'player-numbers',teamId:t.id,numbers:{A1:7,A2:99}},true);assert.equal(playerLabel(t,'A1'),'#7 A1');assert.equal(playerLabel(t,'A2'),'#99 A2');
 mutate(s,{type:'player-numbers',teamId:t.id,numbers:{}},true);assert.equal(playerLabel(t,'A1'),'A1');
});
test('numbers stay editable during and after play without changing roster, scores or MVP identity',()=>{
 const s=setup(),m=s.matches[0],t=s.teams[0];mutate(s,{type:'start',id:m.id,court:1},true);mutate(s,{type:'mvp',id:m.id,values:['B1','A1','A:A1']},false);
 const before=JSON.stringify(m),players=[...t.players];mutate(s,{type:'player-numbers',teamId:t.id,numbers:{A1:12}},true);assert.equal(JSON.stringify(m),before);assert.deepEqual(t.players,players);
 m.status='done';m.sets=[[21,10],[21,11]];const rankBefore=mvpRanking(s);mutate(s,{type:'player-numbers',teamId:t.id,numbers:{A1:8}},true);assert.deepEqual(mvpRanking(s),rankBefore);assert.equal(playerLabel(t,'A1'),'#8 A1');
 assert.equal(JSON.parse(JSON.stringify(s)).teams[0].playerNumbers.A1,8);
});
test('roster editing preserves retained players numbers and removes departed players',()=>{
 const s=setup(),t=s.teams[0];mutate(s,{type:'player-numbers',teamId:t.id,numbers:{A1:1,A2:2}},true);mutate(s,{type:'team',teamId:t.id,name:'A',players:'A1\nA3'},true);assert.deepEqual(t.playerNumbers,{A1:1});
});
