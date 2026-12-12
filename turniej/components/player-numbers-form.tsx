'use client';
import type {Team} from '@/lib/tournament';

export default function PlayerNumbersForm({team,pending,onSave}:{team:Team,pending:boolean,onSave:(numbers:Record<string,number>)=>Promise<unknown>}){
 if(!team.players.length)return <p className="muted">Uzupełnij skład drużyny, aby przypisać numery zawodnikom.</p>;
 return <form className="player-numbers-form" onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget);const entries=team.players.flatMap((player,index)=>{const value=String(form.get('number-'+index)||'').trim();return value?[[player,Number(value)] as const]:[]});void onSave(Object.fromEntries(entries))}}><p className="muted">Numery koszulek: od 1 do 99, bez powtórzeń w drużynie. Puste pole usuwa numer. Możesz je zmieniać również w trakcie turnieju.</p><ul className="player-numbers-list">{team.players.map((player,index)=><li key={player}><label><span>{player}</span><input type="number" inputMode="numeric" min={1} max={99} step={1} name={'number-'+index} aria-label={'Numer zawodnika: '+player} defaultValue={team.playerNumbers?.[player]??''} placeholder="—" disabled={pending}/></label></li>)}</ul><button className="primary" disabled={pending}>Zapisz numery zawodników</button></form>;
}
