import {topicLabel} from './content-taxonomy';
export const SIGNALS = ['reads','finish','time','signups','questions'] as const;
export type Signal = typeof SIGNALS[number];
export type Weights = Record<Signal,number>;
export const PRESETS:Record<string,Weights>={
 Balanced:{reads:25,finish:25,time:15,signups:20,questions:15},
 Engagement:{reads:10,finish:40,time:35,signups:5,questions:10},
 Growth:{reads:30,finish:10,time:5,signups:50,questions:5},
 Curiosity:{reads:15,finish:15,time:10,signups:10,questions:50},
};
export type TopicMetrics={topic:string;views:number;completions:number;seconds:number;signups:number;questions:number};
export type RankedTopic=TopicMetrics&{score:number;finishRate:number;averageTime:number};
export function validWeights(w:Weights){return SIGNALS.every(k=>Number.isInteger(w[k])&&w[k]>=0&&w[k]<=100)&&SIGNALS.reduce((s,k)=>s+w[k],0)>0;}
export function rankTopics(rows:TopicMetrics[],w:Weights):RankedTopic[]{
 const metrics=rows.map(r=>({...r,finishRate:r.views?Math.min(1,r.completions/r.views):0,averageTime:r.views?r.seconds/r.views:0}));
 const values=(r:typeof metrics[number])=>({reads:r.views,finish:r.finishRate,time:r.averageTime,signups:r.signups,questions:r.questions});
 const maxima=Object.fromEntries(SIGNALS.map(k=>[k,Math.max(0,...metrics.map(r=>values(r)[k]))])) as Weights;
 const total=SIGNALS.reduce((s,k)=>s+w[k],0);
 return metrics.map(r=>({...r,score:total?Math.round(SIGNALS.reduce((s,k)=>s+(maxima[k]?w[k]*values(r)[k]/maxima[k]:0),0)/total*100):0})).sort((a,b)=>b.score-a.score||b.views-a.views||a.topic.localeCompare(b.topic));
}
export function periodChange(current:number,previous:number){return previous>0?`${current>=previous?'+':''}${Math.round((current-previous)/previous*100)}%`:current>0?'No prior baseline':'No change';}
export function insightsSummary(rows:RankedTopic[],formats:TopicMetrics[],lengths:TopicMetrics[]){
 const total=rows.reduce((s,r)=>s+r.views,0), asks=rows.reduce((s,r)=>s+r.questions,0);
 if(!total) return [asks?`${asks} questions were logged. Qualified reading data is not available for this period yet.`:'No qualified reading data is available for this period yet. Publish the updated site and allow the nightly summaries to accumulate.'];
 const out=[`${topicLabel(rows[0].topic)} leads with your current weights (relative score ${rows[0].score}/100).`];
 if(total<30) out.push(`Only ${total} qualified views are available. Treat this ranking as preliminary, not a content recommendation.`);
 const eligible=rows.filter(r=>r.views>=10&&r.signups>0).sort((a,b)=>b.signups/b.views-a.signups/a.views);
 if(eligible.length) out.push(`${topicLabel(eligible[0].topic)} has the highest attributed signup rate (${(eligible[0].signups/eligible[0].views*100).toFixed(1)}%).`);
 const short=lengths.find(r=>r.topic==='short'),long=lengths.find(r=>r.topic==='long');
 if(short&&long&&short.views>=10&&long.views>=10&&long.completions>0) out.push(`Short pieces have ${(short.completions/short.views/(long.completions/long.views)).toFixed(1)}× the scroll-finish rate of long pieces.`);
 if(!rows.some(r=>r.signups)) out.push('No verified, attributed signups were recorded for this period. This is not the total number of community members or subscribers.');
 if(formats.filter(r=>r.views>=10).length<2) out.push('More data is needed before comparing formats reliably.');
 return out;
}
