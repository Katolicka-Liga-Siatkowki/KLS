export type Team={id:string,name:string,players:string[],playerNumbers?:Record<string,number>,logo?:string,registrationId?:string,temporary?:boolean};
export function playerLabel(team:Team|undefined,player:string){const number=team?.playerNumbers?.[player];return number===undefined?player:`#${number} ${player}`}
export type MatchFormat='one'|'two'|'best';
export type Match={id:number,a:string,b:string,stage:string,status:'waiting'|'live'|'done',court:number|null,sets:number[][],score:number[],history:number[],mvp:string[],rules?:{target:number,tie:number,winByTwo?:boolean,twoSets?:boolean,format?:MatchFormat}};
export type State={theme?:string,publicCompetition?:boolean,participants?:string[],title:string,description?:string,homeContent?:string,teams:Team[],slots:Record<string,string>,matches:Match[],refs:string[],settings:{rankingMode?:'points-ratio',courts:number,knockoutCourts?:number,winByTwo?:boolean,winByTwoElimination?:boolean,winByTwoQuarterfinal?:boolean,winByTwoSemifinal?:boolean,winByTwoFinal?:boolean,winByTwoKnockout?:boolean,early:number,quarter?:number,semi?:number,final?:number,late:number,tie:number,tieElimination?:number,tieQuarterfinal?:number,tieSemifinal?:number,tieFinal?:number,tieKnockout?:number,win10?:number,loss01?:number,win20:number,win21:number,loss12:number,loss02:number,draw11?:number,eliminationFormat?:MatchFormat,quarterFormat?:'one'|'best',semifinalFormat?:'one'|'best',finalFormat?:'one'|'best',eliminationTwoSets?:boolean,confirmed:boolean}};
export const letters='ABCDEFGHIJKLMNOP'.split('');
const pairs='AH BI CJ DK EL FM GN OP AE BF CG DH IM JN KO LP AJ BK CL DM EN FO GP HI AM BN CO DP EI FJ GK HL AN BO CP DI EJ FK GL HM'.split(' ');
export function initial():State{return {participants:[],title:'Charytatywny Turniej Siatkówki',teams:[],slots:{},refs:[],settings:{courts:3,knockoutCourts:2,winByTwo:true,early:21,quarter:21,semi:25,final:25,late:25,tie:15,tieElimination:15,tieQuarterfinal:15,tieSemifinal:15,tieFinal:15,win10:0,loss01:0,win20:0,win21:0,loss12:0,loss02:0,draw11:0,eliminationFormat:'best',quarterFormat:'best',semifinalFormat:'best',finalFormat:'best',eliminationTwoSets:false,confirmed:false},matches:[]}}
export function makeMatch(id:number,a:string,b:string,stage:string):Match{return {id,a,b,stage,status:'waiting',court:null,sets:[],score:[0,0],history:[],mvp:['','','']}}
export function team(s:State,l:string){return s.teams.find(t=>t.id===s.slots[l])}
export function activeLetters(s:State){return s.participants??letters}
export function qualifierCount(s:State){const n=activeLetters(s).length;return n>=8?8:n>=4?4:n>=2?2:0}
export function gamesPerTeam(n:number){return n<2?0:n<=6?n-1:n===10?4:n%2===0?5:4}
export function usesPointRatioRanking(s:State){return s.settings.rankingMode==='points-ratio'}
export function usesSetPoints(s:State){return usesPointRatioRanking(s)&&s.settings.win20===2&&s.settings.win21===2&&s.settings.loss12===1&&s.settings.loss02===0&&(s.settings.draw11??0)===1&&(s.settings.win10??0)===1&&(s.settings.loss01??0)===0}
export function smallPointRatio(won:number,lost:number){return lost?won/lost:won?Infinity:0}
export function formatSmallPointRatio(won:number,lost:number){return !won&&!lost?'—':lost?smallPointRatio(won,lost).toLocaleString('pl-PL',{minimumFractionDigits:3,maximumFractionDigits:3}):'∞'}
export function playoffStages(s:State){const n=qualifierCount(s);return n===8?['Ćwierćfinał','Półfinał','Finał','O 3. miejsce']:n===4?['Półfinał','Finał','O 3. miejsce']:n===2?['Finał']:[]}
export function playoffSummary(s:State){const n=qualifierCount(s);return n===8?'1 vs 8 · 2 vs 7 · 3 vs 6 · 4 vs 5':n===4?'1 vs 4 · 2 vs 3':n===2?'1 vs 2 · finał':'Przypisz co najmniej 2 drużyny'}
// Build a regular schedule: every team has the same number of distinct opponents.
export function scheduleFor(slots:string[]):Match[]{
 const n=slots.length;if(n<2)return [];
 if(n===16&&slots.join('')===letters.join(''))return pairs.map((p,i)=>makeMatch(i+1,p[0],p[1],'Eliminacje'));
 const rotation:(string|null)[]=[...slots];if(n%2)rotation.push(null);
 const result:Match[]=[];const degree=gamesPerTeam(n);
 for(let round=0;round<rotation.length-1;round++){
  for(let i=0;i<rotation.length/2;i++){
   const a=rotation[i],b=rotation[rotation.length-1-i];if(!a||!b)continue;
   // Odd fields above six use a four-regular cyclic graph, ordered by round-robin rounds.
   const distance=Math.abs(slots.indexOf(a)-slots.indexOf(b));
   const include=n<=6||(n%2===0?round<degree:Math.min(distance,n-distance)<=2);
   if(include)result.push(makeMatch(result.length+1,a,b,'Eliminacje'));
  }
  rotation.splice(1,0,rotation.pop()!);
 }
 return result;
}
// Legacy tournaments retain every played match. Before play, assignments drive the schedule.
export function phaseTarget(s:State,stage:string){return stage==='Eliminacje'?s.settings.early:stage==='Ćwierćfinał'?(s.settings.quarter??s.settings.early):stage==='Półfinał'?(s.settings.semi??s.settings.late):(s.settings.final??s.settings.late)}
export function phaseTie(s:State,stage:string){return stage==='Eliminacje'?(s.settings.tieElimination??s.settings.tie):stage==='Ćwierćfinał'?(s.settings.tieQuarterfinal??s.settings.tie):stage==='Półfinał'?(s.settings.tieSemifinal??s.settings.tieKnockout??s.settings.tie):(s.settings.tieFinal??s.settings.tieKnockout??s.settings.tie)}
export function phaseWinByTwo(s:State,stage:string){return stage==='Eliminacje'?(s.settings.winByTwoElimination??s.settings.winByTwo??true):stage==='Ćwierćfinał'?(s.settings.winByTwoQuarterfinal??s.settings.winByTwo??true):stage==='Półfinał'?(s.settings.winByTwoSemifinal??s.settings.winByTwoKnockout??s.settings.winByTwo??true):(s.settings.winByTwoFinal??s.settings.winByTwoKnockout??s.settings.winByTwo??true)}
export function phaseFormat(s:State,stage:string):MatchFormat{if(stage==='Eliminacje')return s.settings.eliminationFormat??(s.settings.eliminationTwoSets?'two':'best');if(stage==='Ćwierćfinał')return s.settings.quarterFormat??'best';if(stage==='Półfinał')return s.settings.semifinalFormat??'best';return s.settings.finalFormat??'best'}
export function courtCount(s:State,stage?:string){return (stage??(s.matches.some(m=>m.stage!=='Eliminacje')?'Pucharowa':'Eliminacje'))==='Eliminacje'?s.settings.courts:(s.settings.knockoutCourts??2)}
export function prepareSchedule(s:State){
 if(s.settings.knockoutCourts===undefined){s.settings.courts=3;s.settings.knockoutCourts=2;}
 if(s.matches.some(m=>m.status!=='waiting'))return s;
 const assigned=letters.filter(l=>team(s,l));
 // Persist the new scoring rule on prepared ten-team tournaments; archived and
 // already-started legacy tournaments keep their recorded rules and fixtures.
 if((s.teams.length===10||assigned.length===10)&&s.settings.rankingMode===undefined){
  const unconfigured=!s.settings.confirmed&&[s.settings.win20,s.settings.win21,s.settings.loss12,s.settings.loss02,s.settings.draw11??0].every(value=>value===0);
  s.settings.rankingMode='points-ratio';
  if(unconfigured)Object.assign(s.settings,{win10:1,loss01:0,win20:2,win21:2,loss12:1,loss02:0,draw11:1});
  else{s.settings.win10??=1;s.settings.loss01??=0}
 }
 else if(s.teams.length!==10&&assigned.length!==10&&usesPointRatioRanking(s))delete s.settings.rankingMode;
 const next=scheduleFor(assigned);
 const outdatedTenTeamSchedule=assigned.length===10&&(s.matches.length!==next.length||s.matches.some((m,i)=>m.a!==next[i]?.a||m.b!==next[i]?.b||m.stage!=='Eliminacje'));
 if(!s.participants||assigned.join('')!==s.participants.join('')||outdatedTenTeamSchedule){s.participants=assigned;s.matches=next}
 return s;
}
export function setWins(m:Match){return [m.sets.filter(x=>x[0]>x[1]).length,m.sets.filter(x=>x[1]>x[0]).length]}
export function usesTwoSets(s:State,m:Match){return (m.status==='waiting'?phaseFormat(s,m.stage):m.rules?.format??(m.rules?.twoSets?'two':'best'))==='two'}
export function usesOneSet(s:State,m:Match){return (m.status==='waiting'?phaseFormat(s,m.stage):m.rules?.format??'best')==='one'}
export function matchComplete(m:Match){const format=m.rules?.format??(m.rules?.twoSets?'two':'best');return format==='one'?m.sets.length>=1:format==='two'?m.sets.length>=2:setWins(m).includes(2)}
export function winner(m:Match){const [a,b]=setWins(m);return a===b?'':a>b?m.a:m.b}
export function loser(m:Match){const w=winner(m);return !w?'':w===m.a?m.b:m.a}
export function standings(s:State,options:{live?:boolean}={}){
 const rows=activeLetters(s).map(l=>({letter:l,name:team(s,l)?.name||`Drużyna ${l}`,played:0,w:0,d:0,pts:0,sw:0,sl:0,pw:0,pl:0,live:false,awaitingApproval:false}));
 for(const m of s.matches.filter(m=>m.stage==='Eliminacje'&&(m.status==='done'||options.live&&m.status==='live'))){
  const a=rows.find(r=>r.letter===m.a),b=rows.find(r=>r.letter===m.b);if(!a||!b)continue;
  const [x,y]=setWins(m),resolved=m.status==='done'||matchComplete(m);
  if(m.status==='live'){a.live=b.live=true;a.awaitingApproval=b.awaitingApproval=resolved}
  a.sw+=x;a.sl+=y;b.sw+=y;b.sl+=x;
  for(const p of m.sets){a.pw+=p[0];a.pl+=p[1];b.pw+=p[1];b.pl+=p[0]}
  if(m.status==='live'){a.pw+=m.score[0];a.pl+=m.score[1];b.pw+=m.score[1];b.pl+=m.score[0]}
  if(resolved){a.played++;b.played++;if(x===y){a.d++;b.d++;a.pts+=s.settings.draw11??0;b.pts+=s.settings.draw11??0;continue}const win=x>y?a:b,loss=x>y?b:a;win.w++;if(x+y===1){win.pts+=s.settings.win10??s.settings.win20;loss.pts+=s.settings.loss01??s.settings.loss02}else{win.pts+=Math.min(x,y)===0?s.settings.win20:s.settings.win21;loss.pts+=Math.min(x,y)===0?s.settings.loss02:s.settings.loss12}}
 }
 if(usesPointRatioRanking(s)){
  if(usesSetPoints(s))for(const row of rows)row.pts=row.sw;
  // Compare exact fractions, never rounded values or the number of match wins.
  return rows.sort((a,b)=>b.pts-a.pts||(a.pl&&b.pl?b.pw*a.pl-a.pw*b.pl:smallPointRatio(b.pw,b.pl)-smallPointRatio(a.pw,a.pl))||a.letter.localeCompare(b.letter));
 }
 const ratio=smallPointRatio;
 return rows.sort((a,b)=>b.pts-a.pts||b.w-a.w||ratio(b.sw,b.sl)-ratio(a.sw,a.sl)||ratio(b.pw,b.pl)-ratio(a.pw,a.pl)||a.letter.localeCompare(b.letter));
}
export function eligible(s:State){const busy=new Set(s.matches.filter(m=>m.status==='live').flatMap(m=>[m.a,m.b]));return s.matches.filter(m=>m.status==='waiting'&&!busy.has(m.a)&&!busy.has(m.b))}
export function advance(s:State){
 if(!s.settings.confirmed)return;
 const stage=(name:string)=>s.matches.filter(m=>m.stage===name);
 const eliminations=stage('Eliminacje');
 const add=(a:string,b:string,name:string)=>s.matches.push(makeMatch(Math.max(0,...s.matches.map(m=>m.id))+1,a,b,name));
 if(eliminations.length&&eliminations.every(m=>m.status==='done')&&!s.matches.some(m=>m.stage!=='Eliminacje')){
  const t=standings(s).map(x=>x.letter),n=qualifierCount(s);
  if(n===8)[[0,7],[3,4],[1,6],[2,5]].forEach(([a,b])=>add(t[a],t[b],'Ćwierćfinał'));
  else if(n===4)[[0,3],[1,2]].forEach(([a,b])=>add(t[a],t[b],'Półfinał'));
  else if(n===2)add(t[0],t[1],'Finał');
 }
 const q=stage('Ćwierćfinał');
 if(q.length===4&&q.every(m=>m.status==='done')&&!stage('Półfinał').length){add(winner(q[0]),winner(q[1]),'Półfinał');add(winner(q[2]),winner(q[3]),'Półfinał')}
 const f=stage('Półfinał');
 if(f.length===2&&f.every(m=>m.status==='done')&&!stage('Finał').length){add(loser(f[0]),loser(f[1]),'O 3. miejsce');add(winner(f[0]),winner(f[1]),'Finał')}
}
export function point(m:Match,side:number){if(matchComplete(m))throw Error('Mecz jest zakończony. Uzupełnij MVP i zatwierdź wynik.');m.history.push(side);m.score[side]++;const target=(m.rules?.format??'best')==='best'&&m.sets.length===2?m.rules!.tie:m.rules!.target;if(Math.max(...m.score)>=target&&(m.rules?.winByTwo===false||Math.abs(m.score[0]-m.score[1])>=2)){m.sets.push([...m.score]);m.score=[0,0]}}
export function undo(m:Match){const h=m.history.slice(0,-1);m.score=[0,0];m.sets=[];m.history=[];for(const side of h)point(m,side)}
function need(ok:unknown,msg:string):asserts ok{if(!ok)throw Error(msg)}
function editRoster(s:State,action:any){
 const t=s.teams.find(t=>t.id===action.teamId);need(t,'Nie znaleziono drużyny.');
 need(Array.isArray(action.players)&&action.players.length>0&&action.players.length<=30&&action.players.every((p:unknown)=>typeof p==='string'&&p.trim().length>0&&p.trim().length<=100&&!/[\r\n]/.test(p)),'Podaj od 1 do 30 zawodników, z nazwiskami do 100 znaków.');
 const players:string[]=action.players.map((p:string)=>p.trim());need(new Set(players).size===players.length,'Nazwiska zawodników muszą być unikalne w zespole.');
 const changes=action.changes;need(changes&&typeof changes==='object'&&!Array.isArray(changes),'Nieprawidłowa edycja składu.');
 const entries=Object.entries(changes);need(entries.length===t.players.length&&entries.every(([from,to])=>t.players.includes(from)&&(to===null||typeof to==='string'&&to===to.trim()&&players.includes(to))),'Skład zmienił się na innym urządzeniu. Otwórz edycję ponownie.');
 const retained=entries.flatMap(([,to])=>to===null?[]:[to]);need(new Set(retained).size===retained.length,'Każdy zawodnik musi mieć osobne nazwisko.');
 const letter=letters.find(l=>s.slots[l]===t.id);
 if(letter)for(const m of s.matches){
  m.mvp=m.mvp.map((vote,index)=>{
   const votedTeam=index===0?m.b:index===1?m.a:vote[0];if(!vote||votedTeam!==letter)return vote;
   const player=index===2?vote.slice(2):vote;if(!Object.hasOwn(changes,player))return vote;
   const name=changes[player] as string|null;return name===null?'':index===2?letter+':'+name:name;
  });
 }
 if(t.playerNumbers)t.playerNumbers=Object.fromEntries(entries.flatMap(([from,to])=>to!==null&&t.playerNumbers?.[from]!==undefined?[[to,t.playerNumbers[from]]]:[]));
 t.players=players;
}
export function mutate(s:State,action:any,organizer:boolean){prepareSchedule(s);const m=s.matches.find(m=>m.id===action.id);const admin=['delete-team','new-tournament','team','edit-roster','player-numbers','logo','assign-team','assign','settings','refs','title','description','home-content'].includes(action.type);need(!admin||organizer,'Tylko organizator może zmienić te dane.');switch(action.type){case 'delete-team':{const t=s.teams.find(t=>t.id===action.teamId);need(t,'Nie znaleziono drużyny.');const assigned=Object.values(s.slots).includes(t.id);need(!assigned||!s.matches.some(m=>m.status!=='waiting'),'Nie można usunąć przypisanej drużyny po rozpoczęciu turnieju.');s.teams=s.teams.filter(team=>team.id!==t.id);for(const [letter,id] of Object.entries(s.slots))if(id===t.id)delete s.slots[letter];prepareSchedule(s);break}case 'new-tournament':{need(action.confirmed===true,'Potwierdź utworzenie nowego turnieju.');s.teams=[];s.matches=[];s.slots={};s.participants=[];s.publicCompetition=false;break}case 'team':{need(!s.matches.some(m=>m.status!=='waiting'),'Składy są zablokowane po rozpoczęciu turnieju.');const name=String(action.name||'').trim();const players=String(action.players||'').split('\n').map(x=>x.trim()).filter(Boolean);need(name.length>0&&name.length<=100&&players.length>0&&players.length<=30&&players.every(x=>x.length<=100),'Podaj nazwę i od 1 do 30 zawodników.');need(new Set(players).size===players.length,'Nazwiska zawodników muszą być unikalne w zespole.');const old=s.teams.find(t=>t.id===action.teamId);need(!s.teams.some(t=>t.name===name&&t!==old),'Drużyna o tej nazwie już istnieje.');if(old){old.name=name;old.players=players;if(old.playerNumbers)old.playerNumbers=Object.fromEntries(Object.entries(old.playerNumbers).filter(([player])=>players.includes(player)))}else{s.teams.push({id:crypto.randomUUID(),name,players})}break}
case 'edit-roster':editRoster(s,action);break;
case 'player-numbers':{const t=s.teams.find(t=>t.id===action.teamId);need(t,'Nie znaleziono drużyny.');const numbers=action.numbers;need(numbers&&typeof numbers==='object'&&!Array.isArray(numbers),'Podaj numery zawodników.');const entries=Object.entries(numbers);need(entries.every(([player,number])=>t.players.includes(player)&&Number.isInteger(number)&&Number(number)>=1&&Number(number)<=99),'Numery muszą być liczbami od 1 do 99 i dotyczyć zawodników tej drużyny.');need(new Set(entries.map(([,number])=>number)).size===entries.length,'Numer nie może powtarzać się w tej samej drużynie.');t.playerNumbers=Object.fromEntries(entries) as Record<string,number>;break}
case 'logo':{const t=s.teams.find(t=>t.id===action.teamId);need(!!t,'Nie znaleziono drużyny.');const logo=action.logo;need(typeof logo==='string'&&logo.length<=140000,'Logotyp jest za duży.');if(logo){need(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(logo),'Wybierz obraz PNG, JPG lub WebP.');let bytes='';try{bytes=atob(logo.split(',')[1])}catch{need(false,'Nieprawidłowy obraz.')}const mime=logo.slice(11,logo.indexOf(';'));need(mime==='png'?bytes.startsWith('\x89PNG\r\n\x1a\n'):mime==='jpeg'?bytes.startsWith('\xff\xd8\xff'):bytes.startsWith('RIFF')&&bytes.slice(8,12)==='WEBP','Nieprawidłowy format obrazu.')}t!.logo=logo||undefined;break}
case 'assign-team':{need(!s.matches.some(m=>m.status!=='waiting'),'Przypisania są zablokowane po rozpoczęciu turnieju.');need(s.teams.some(t=>t.id===action.teamId),'Nie znaleziono drużyny.');const letter=action.letter;need(letter===''||letters.includes(letter),'Nieprawidłowa litera.');need(!letter||!s.slots[letter]||s.slots[letter]===action.teamId,'Ta litera jest już przypisana do innej drużyny.');for(const [l,id] of Object.entries(s.slots))if(id===action.teamId)delete s.slots[l];if(letter)s.slots[letter]=action.teamId;prepareSchedule(s);break}
case 'assign':{need(!s.matches.some(m=>m.status!=='waiting'),'Przypisania są zablokowane po rozpoczęciu turnieju.');need(letters.includes(action.letter),'Nieprawidłowa litera.');need(!action.teamId||s.teams.some(t=>t.id===action.teamId),'Nie znaleziono drużyny.');need(!action.teamId||!Object.entries(s.slots).some(([l,id])=>l!==action.letter&&id===action.teamId),'Drużyna ma już przypisaną literę.');s.slots[action.letter]=action.teamId;prepareSchedule(s);break}
case 'refs':need(Array.isArray(action.emails)&&action.emails.length<=30&&action.emails.every((x:any)=>typeof x==='string'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x)),'Podaj poprawne adresy e-mail.');s.refs=action.emails.map((x:string)=>x.toLowerCase());break;
case 'appearance':{need(organizer,'Tylko organizator może zmienić wygląd.');need(['green','blue','purple','red','amber','slate','tournament'].includes(action.theme),'Wybierz prawidłowy kolor.');s.theme=action.theme;break}case 'visibility':{need(organizer,'Tylko organizator może publikować turniej.');need(typeof action.visible==='boolean','Wybierz widoczność turnieju.');s.publicCompetition=action.visible;break}
case 'settings':{const v=action.value;if(v){v.rankingMode=s.settings.rankingMode;v.draw11??=s.settings.draw11??0;v.win10??=s.settings.win10??s.settings.win20;v.loss01??=s.settings.loss01??s.settings.loss02;v.eliminationFormat??=v.eliminationTwoSets?'two':'best';v.quarterFormat??=s.settings.quarterFormat??'best';v.semifinalFormat??=s.settings.semifinalFormat??'best';v.finalFormat??=s.settings.finalFormat??'best';v.eliminationTwoSets=v.eliminationFormat==='two';for(const [key,fallback] of [['quarter','early'],['semi','late'],['final','late'],['tieElimination','tie'],['tieQuarterfinal','tie'],['tieSemifinal','tieKnockout'],['tieFinal','tieKnockout'],['tieKnockout','tie']])if(v[key]===undefined)v[key]=(s.settings as any)[key]??v[fallback];for(const [key,fallback] of [['winByTwoSemifinal','winByTwoKnockout'],['winByTwoFinal','winByTwoKnockout']])if(v[key]===undefined)v[key]=(s.settings as any)[key]??v[fallback]??v.winByTwo;}need(v&&['one','two','best'].includes(v.eliminationFormat),'Wybierz format meczów I fazy.');need(['quarterFormat','semifinalFormat','finalFormat'].every(k=>['one','best'].includes(v[k])),'Faza pucharowa musi wyłonić zwycięzcę: wybierz 1 set albo do 2 wygranych.');if(v&&v.winByTwo===undefined)v.winByTwo=s.settings.winByTwo??true;if(v&&v.knockoutCourts===undefined)v.knockoutCourts=s.settings.knockoutCourts??2;const positive=['courts','knockoutCourts','early','quarter','semi','final','late','tie','tieElimination','tieQuarterfinal','tieSemifinal','tieFinal','tieKnockout'],points=['win10','loss01','win20','win21','loss12','loss02','draw11'];need(v&&[...positive,...points].every(k=>Number.isInteger(v[k])&&v[k]>=(positive.includes(k)?1:0)&&v[k]<=(['courts','knockoutCourts'].includes(k)?8:99)),'Nieprawidłowe ustawienia.');need(typeof v.confirmed==='boolean','Zatwierdź ustawienia.');need(typeof v.winByTwo==='boolean'&&['winByTwoElimination','winByTwoQuarterfinal','winByTwoSemifinal','winByTwoFinal','winByTwoKnockout'].every(k=>v[k]===undefined||typeof v[k]==='boolean'),'Wybierz grę z przewagami lub bez przewag dla każdej fazy.');need(!s.matches.some(m=>m.status==='live'&&m.court!>(m.stage==='Eliminacje'?v.courts:v.knockoutCourts)),'Na usuwanym boisku trwa mecz.');if(s.matches.some(m=>m.stage!=='Eliminacje'))need(['win10','loss01','win20','win21','loss12','loss02','draw11','confirmed'].every(k=>((s.settings as any)[k]??0)===v[k]),'Punktacja jest zablokowana po utworzeniu fazy pucharowej.');s.settings={...v};advance(s);break}
case 'title':need(typeof action.title==='string'&&action.title.trim().length>0&&action.title.length<=100,'Podaj nazwę turnieju.');s.title=action.title.trim();break;
case 'home-content':need(typeof action.content==='string'&&action.content.trim().length>0&&action.content.length<=30000,'Podaj cały wpis (maksymalnie 30000 znaków).');s.homeContent=action.content.trim();break;
case 'description':need(typeof action.description==='string'&&action.description.trim().length>0&&action.description.length<=2000,'Podaj opis turnieju (maksymalnie 2000 znaków).');s.description=action.description.trim();break;
case 'start':{need(m&&m.status==='waiting','Mecz nie oczekuje na rozpoczęcie.');need(!usesPointRatioRanking(s)||s.teams.length!==10||activeLetters(s).length===10,'Przypisz wszystkie 10 drużyn do liter losowania przed rozpoczęciem turnieju.');need(activeLetters(s).length>=2&&activeLetters(s).every(l=>team(s,l)?.players.length),'Najpierw przypisz co najmniej 2 drużyny ze składami do liter A–P.');need(Number.isInteger(action.court)&&action.court>=1&&action.court<=courtCount(s,m.stage),'Nieprawidłowe boisko.');need(!s.matches.some(x=>x.status==='live'&&x.court===action.court),'Boisko jest zajęte.');need(eligible(s).includes(m),'Jedna z drużyn rozgrywa poprzedni mecz.');const format=phaseFormat(s,m.stage);m.status='live';m.court=action.court;m.rules={target:phaseTarget(s,m.stage),tie:phaseTie(s,m.stage),winByTwo:phaseWinByTwo(s,m.stage),twoSets:format==='two',format};break}
case 'point':need(m&&m.status==='live'&&(action.side===0||action.side===1),'Nieprawidłowy mecz.');point(m,action.side);break;
case 'undo':need(m&&m.status==='live','Mecz nie jest w toku.');undo(m);break;
case 'mvp':need(m&&m.status==='live'&&Array.isArray(action.values)&&action.values.length===3,'Nieprawidłowy arkusz MVP.');need(action.values.every((v:string,i:number)=>v===''||(i===0?team(s,m.b)?.players:i===1?team(s,m.a)?.players:[...team(s,m.a)!.players.map(p=>m.a+':'+p),...team(s,m.b)!.players.map(p=>m.b+':'+p)])?.includes(v)),'Wybierz zawodników właściwych drużyn.');m.mvp=action.values;break;
case 'finish':need(m&&m.status==='live'&&matchComplete(m),'Rozegraj wymagane sety przed zatwierdzeniem meczu.');need(m.mvp.every(Boolean),'Uzupełnij trzy wskazania MVP.');m.status='done';advance(s);break;
default:throw Error('Nieznana operacja.')}return s}
export type MvpRow={teamId:string,letter:string,teamName:string,player:string,captainVotes:number,refereeVotes:number,total:number,matches:number,rank:number};
export type MvpPhase='regular'|'knockout';
export function mvpRanking(s:State,phase:MvpPhase='regular'):MvpRow[]{
 const rows=new Map<string,MvpRow>();
 for(const m of s.matches.filter(m=>m.status==='done'&&(phase==='regular'?m.stage==='Eliminacje':['Ćwierćfinał','Półfinał','Finał','O 3. miejsce'].includes(m.stage)))){
  const nominated=new Set<string>();
  for(let i=0;i<3;i++){
   const value=m.mvp[i];if(!value)continue;
   const letter=i===0?m.b:i===1?m.a:value[0];
   const player=i===2?value.slice(2):value;
   if(i===2&&(value[1]!==':'||![m.a,m.b].includes(letter)))continue;
   const t=team(s,letter);if(!t?.players.includes(player))continue;
   const key=JSON.stringify([t.id,player]);
   let row=rows.get(key);
   if(!row){row={teamId:t.id,letter,teamName:t.name,player,captainVotes:0,refereeVotes:0,total:0,matches:0,rank:0};rows.set(key,row)}
   if(i===2)row.refereeVotes++;else row.captainVotes++;
   row.total++;if(!nominated.has(key)){row.matches++;nominated.add(key)}
  }
 }
 const result=[...rows.values()].sort((a,b)=>b.total-a.total||a.player.localeCompare(b.player,'pl')||a.teamName.localeCompare(b.teamName,'pl')||a.letter.localeCompare(b.letter));
 result.forEach((r,i)=>r.rank=i>0&&r.total===result[i-1].total?result[i-1].rank:i+1);
 return result;
}
