import type {Entry} from "./sales-flow";
export function history(logs:{detail:string;actorName:string;createdAt:Date}[]):Entry[]{
  return logs.map(l=>({...JSON.parse(l.detail),actor:l.actorName,at:l.createdAt.toISOString()}));
}
