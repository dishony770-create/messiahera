import {TOPICS,FORMATS,TONES,countWords,lengthLabel,readingLength,type ContentClassification as Classification} from '@/lib/content-taxonomy';
export function ContentClassification({value,onChange,text,required=true}:{value:Classification;onChange:(next:Classification)=>void;text:string;required?:boolean}){
 const words=countWords(text);
 return <fieldset className="space-y-3 rounded-2xl border border-border bg-card p-4"><legend className="px-2 font-semibold">Content classification</legend>
 <p className="text-xs text-muted-foreground">Used for Insights only. Existing page categories and links stay unchanged.</p>
 {([{key:'analytics_topic',label:'Insight topic',options:TOPICS},{key:'analytics_format',label:'Insight format',options:FORMATS},{key:'analytics_tone',label:'Insight tone',options:TONES}] as const).map(field=><label key={field.key} className="block text-sm font-medium">{field.label}<select required={required} aria-label={field.label} className="mt-1 block w-full rounded-full border border-input bg-background px-3 py-2" value={value[field.key]??''} onChange={e=>onChange({...value,[field.key]:e.target.value||null})}><option value="">Choose…</option>{field.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></label>)}
 <p className="text-xs text-muted-foreground">{words} words · {lengthLabel(readingLength(words))} · estimated at 200 words/minute</p>
 </fieldset>;
}
