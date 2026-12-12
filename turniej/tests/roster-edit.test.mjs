import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const code=ts.transpileModule(readFileSync(new URL('../lib/tournament.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {initial,mutate,mvpRanking}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
function setup(){const s=initial();for(const name of ['A','B']){mutate(s,{type:'team',name,players:'Shared\n'+name+'2'},true);mutate(s,{type:'assign',letter:name,teamId:s.teams.at(-1).id},true)}const m=s.matches[0];mutate(s,{type:'start',id:m.id,court:1},true);mutate(s,{type:'mvp',id:m.id,values:['Shared','Shared','A:Shared']},false);mutate(s,{type:'player-numbers',teamId:s.teams[0].id,numbers:{Shared:7,A2:8}},true);return s}
test('rename and additions during play preserve results, jersey number and team-scoped MVP identity',()=>{
 const s=setup(),t=s.teams[0],m=s.matches[0];m.sets=[[21,10]];m.score=[8,7];
 mutate(s,{type:'edit-roster',teamId:t.id,players:['Corrected','A2','New player'],changes:{Shared:'Corrected',A2:'A2'}},true);
 assert.deepEqual(t.players,['Corrected','A2','New player']);assert.deepEqual(t.playerNumbers,{Corrected:7,A2:8});assert.deepEqual(m.mvp,['Shared','Corrected','A:Corrected']);assert.deepEqual(m.sets,[[21,10]]);assert.deepEqual(m.score,[8,7]);assert.equal(m.status,'live');
});
test('completed matches retain renamed votes while removal clears only the removed player votes',()=>{
 const s=setup(),m=s.matches[0],t=s.teams[0];m.status='done';m.sets=[[21,10],[21,11]];
 mutate(s,{type:'edit-roster',teamId:t.id,players:['Corrected','A2'],changes:{Shared:'Corrected',A2:'A2'}},true);
 assert.equal(mvpRanking(s).find(r=>r.teamId===t.id).total,2);
 mutate(s,{type:'edit-roster',teamId:t.id,players:['A2'],changes:{Corrected:null,A2:'A2'}},true);
 assert.deepEqual(m.mvp,['Shared','','']);assert.deepEqual(t.playerNumbers,{A2:8});assert.equal(m.status,'done');assert.deepEqual(m.sets,[[21,10],[21,11]]);
});
test('invalid edits and stale rosters are rejected before changing scores or votes',()=>{
 const s=setup(),t=s.teams[0],action={type:'edit-roster',teamId:t.id,players:['Corrected','A2'],changes:{Shared:'Corrected',A2:'A2'}};
 assert.throws(()=>mutate(s,action,false));
 for(const bad of [{players:[]},{players:['Same','Same']},{changes:{Missing:'Corrected',A2:'A2'}},{changes:{Shared:'Corrected'}},{changes:{Shared:'Corrected',A2:'Corrected'}},{players:['Corrected\nOther','A2']}]){const before=JSON.stringify(s);assert.throws(()=>mutate(s,{...action,...bad},true));assert.equal(JSON.stringify(s),before)}
});
