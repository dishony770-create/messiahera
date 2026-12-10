import { supabase } from '@/integrations/supabase/client';
export type QuestionLogRow = { id: string; text: string; topic_id: string; lang: string; source: string; status: string; times_asked: number; first_asked: string; last_asked: string; ask_ids: string[]; qa_item_id: string | null; group_id: string };
export type QuestionLogPage = { rows: QuestionLogRow[]; total: number; asks: number };
export function logFilters(params: URLSearchParams) {
  const choice = (key: string, options: string[], fallback: string) => options.includes(params.get(key) ?? '') ? params.get(key)! : fallback;
  return { _search: (params.get('search') ?? '').slice(0,500), _days: Number(choice('days',['0','1','7','30'],'7')), _source: choice('source',['all','geula_ai','ask_rabbi','popular_chip'],'all'), _topic: choice('topic',['all','laws','moshiach','rebbe','prayer','conversion','life','other'],'all'), _status: choice('status',['all','new','answered','published','archived'],'all'), _grouped: params.get('view') !== 'all', _trash: params.get('trash') === 'true', _sort: choice('sort',['newest','oldest','most_asked'],'newest'), _offset: Math.max(0, Math.min(100000, Number(params.get('page') || 0) || 0)) * 50, _limit: 50 };
}
export async function fetchQuestionLog(filters: ReturnType<typeof logFilters>): Promise<QuestionLogPage> {
 const {data,error} = await supabase.rpc('questions_log_list',filters);
 if (error) throw new Error('Could not load the questions log. Please retry.');
 return data as unknown as QuestionLogPage;
}
export function questionCsv(rows: QuestionLogRow[]) {
 const cell = (value: unknown) => {
  let text=String(value ?? '');
  if (/^[\s]*[=+\-@]|^[\t\r\n]/.test(text)) text="'"+text;
  return '"'+text.replace(/"/g,'""')+'"';
 };
 return '\uFEFF'+[['Question','Times asked','Source','Topic','Language','Status','First asked (UTC)','Last asked (UTC)'],...rows.map(r=>[r.text,r.times_asked,r.source,r.topic_id,r.lang,r.status,r.first_asked,r.last_asked])].map(r=>r.map(cell).join(',')).join('\r\n');
}
export function downloadQuestionCsv(csv: string) {
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 const anchor=document.createElement('a');anchor.href=url;anchor.download=`questions-${new Date().toISOString().slice(0,10)}.csv`;document.body.appendChild(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
export function selectedAskIds(rows: QuestionLogRow[], selected: string[]) { return [...new Set(rows.filter(r=>selected.includes(r.id)).flatMap(r=>r.ask_ids))]; }
