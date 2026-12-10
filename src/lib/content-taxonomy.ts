export const TOPICS = [
  {value:'moshiach',label:'Redemption & Messiah'}, {value:'laws',label:'Seven Noahide Laws'},
  {value:'rebbe',label:'The Rebbe'}, {value:'science',label:'Faith & Science'},
  {value:'purpose',label:'Happiness & Purpose'}, {value:'prayer',label:'Prayer & Practice'},
  {value:'770',label:'770'}, {value:'other',label:'Other / unclassified'},
];
export const FORMATS = [{value:'story',label:'Story'},{value:'essay',label:'Essay'},{value:'qa',label:'Q&A'},{value:'video',label:'Video'}];
export const TONES = [{value:'practical',label:'Practical'},{value:'inspirational',label:'Inspirational'},{value:'scholarly',label:'Scholarly'}];
export type ContentClassification = {analytics_topic?:string|null;analytics_format?:string|null;analytics_tone?:string|null};
export function readingLength(words:number){return words<600?'short':words<1600?'medium':'long';}
export function countWords(text:string){const plain=text.replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/<[^>]*>|[#*_`~]/g,'').trim();return plain?plain.split(/\s+/).length:0;}
export const topicLabel=(id:string)=>TOPICS.find(t=>t.value===id)?.label??TOPICS[7].label;
export const lengthLabel=(id:string)=>({short:'Short · <3 min',medium:'Medium · 3–<8 min',long:'Long · 8+ min',unknown:'Unclassified'}[id]??id);
export const formatLabel=(id:string)=>FORMATS.find(t=>t.value===id)?.label??'Unclassified';
export function completeClassification(value:ContentClassification){return TOPICS.some(o=>o.value===value.analytics_topic)&&FORMATS.some(o=>o.value===value.analytics_format)&&TONES.some(o=>o.value===value.analytics_tone);}
export function classificationFields(value:ContentClassification):ContentClassification{return {analytics_topic:value.analytics_topic,analytics_format:value.analytics_format,analytics_tone:value.analytics_tone};}
