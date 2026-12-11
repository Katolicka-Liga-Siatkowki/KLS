import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const code=ts.transpileModule(readFileSync(new URL('../lib/tournament.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {initial,mutate,prepareSchedule,scheduleFor,makeMatch,standings,usesPointRatioRanking,usesSetPoints,formatSmallPointRatio}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
function ten(){const s=initial();s.teams=Array.from('ABCDEFGHIJ',l=>({id:l,name:l,players:[l+'1']}));s.slots=Object.fromEntries(s.teams.map(t=>[t.id,t.id]));prepareSchedule(s);return s}
function result(s,a,b,sets,status='done'){const m=makeMatch(s.matches.length+1,a,b,'Eliminacje');Object.assign(m,{sets,status,rules:{target:21,tie:15,format:'two'}});s.matches.push(m);return m}
test('ten teams play four rounds, twenty unique matches and four distinct opponents each',()=>{
 for(const letters of ['ABCDEFGHIJ','ACEFGIKMOP']){
  const matches=scheduleFor([...letters]);assert.equal(matches.length,20);
  assert.equal(new Set(matches.map(m=>[m.a,m.b].sort().join(''))).size,20);
  for(const l of letters){const opponents=matches.filter(m=>m.a===l||m.b===l).map(m=>m.a===l?m.b:m.a);assert.equal(opponents.length,4);assert.equal(new Set(opponents).size,4);assert(!opponents.includes(l))}
  for(let round=0;round<4;round++)assert.equal(new Set(matches.slice(round*5,round*5+5).flatMap(m=>[m.a,m.b])).size,10);
 }
});
test('an unstarted legacy schedule is refreshed but started fixtures and legacy history stay intact',()=>{
 const s=ten();delete s.settings.rankingMode;s.matches.push(...Array.from({length:5},(_,i)=>makeMatch(21+i,'A','B','Eliminacje')));prepareSchedule(s);assert.equal(s.matches.length,20);assert(usesPointRatioRanking(s));
 const old=ten();delete old.settings.rankingMode;old.settings.win20=3;old.matches[0].status='live';const before=JSON.stringify(old);prepareSchedule(old);assert.equal(JSON.stringify(old),before);assert(!usesPointRatioRanking(old));
});
test('won sets give one large point, including a finished set in a live match',()=>{
 const s=ten();s.matches=[];result(s,'A','B',[[21,10],[12,21]]);const live=result(s,'A','C',[[21,9]],'live');live.score=[5,4];
 assert(usesSetPoints(s));assert.equal(standings(s).find(r=>r.letter==='A').pts,1);
 const a=standings(s,{live:true}).find(r=>r.letter==='A');assert.equal(a.pts,2);assert.equal(a.sw,2);assert.equal(a.pw,59);assert.equal(a.pl,44);
});
test('with equal large points the point ratio beats match wins and set ratio',()=>{
 const s=ten();s.matches=[];
 result(s,'A','C',[[21,20],[21,20]]);
 result(s,'B','D',[[21,5],[19,21]]);result(s,'B','E',[[21,5],[19,21]]);
 const rows=standings(s),a=rows.find(r=>r.letter==='A'),b=rows.find(r=>r.letter==='B');
 assert.equal(a.pts,2);assert.equal(b.pts,2);assert.equal(a.w,1);assert.equal(b.w,0);assert.equal(a.sl,0);assert.equal(b.sl,2);assert(rows.indexOf(b)<rows.indexOf(a));
});
test('ratio is the quotient of total points, never an average of per-match ratios',()=>{
 const s=ten();s.matches=[];
 result(s,'A','C',[[21,0],[20,22]]);result(s,'A','D',[[0,21],[21,20]]);
 result(s,'B','E',[[21,7],[10,21]]);result(s,'B','F',[[21,7],[10,21]]);
 const rows=standings(s),a=rows.find(r=>r.letter==='A'),b=rows.find(r=>r.letter==='B');
 assert.equal(a.pw,62);assert.equal(a.pl,63);assert.equal(b.pw,62);assert.equal(b.pl,56);assert(rows.indexOf(b)<rows.indexOf(a));
 assert.equal(formatSmallPointRatio(0,0),'—');assert.equal(formatSmallPointRatio(21,0),'∞');
});
test('organizer can change scoring and refresh never replaces those saved values',()=>{
 const configured=ten();delete configured.settings.rankingMode;configured.settings.win20=7;configured.settings.confirmed=true;prepareSchedule(configured);assert.equal(configured.settings.win20,7);
 const s=ten();mutate(s,{type:'settings',value:{...s.settings,win20:5,draw11:2,confirmed:true}},true);prepareSchedule(s);
 assert.equal(s.settings.win20,5);assert.equal(s.settings.draw11,2);assert(!usesSetPoints(s));assert(usesPointRatioRanking(s));
 s.matches=[];result(s,'A','C',[[21,19],[21,19]]);result(s,'B','D',[[21,0],[20,22]]);result(s,'B','E',[[21,0],[20,22]]);
 const rows=standings(s),a=rows.find(r=>r.letter==='A'),b=rows.find(r=>r.letter==='B');assert.equal(a.pts,5);assert.equal(b.pts,4);assert(rows.indexOf(a)<rows.indexOf(b));
 assert.throws(()=>mutate(ten(),{type:'settings',value:{...s.settings,win20:9}},false));
});
