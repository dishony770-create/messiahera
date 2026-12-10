import { describe, expect, it } from 'vitest';
import { logFilters, questionCsv, selectedAskIds, type QuestionLogRow } from '@/lib/questions-log';
const row:QuestionLogRow={id:'g1',text:'What are the seven laws?',topic_id:'laws',lang:'en',source:'geula_ai',status:'new',times_asked:2,first_asked:'2026-12-10T01:00:00Z',last_asked:'2026-12-10T02:00:00Z',ask_ids:['a1','a2'],group_id:'g1',qa_item_id:null};
describe('Questions log controls',()=>{
 it('defaults to grouped, active, seven-day questions',()=>{expect(logFilters(new URLSearchParams())).toMatchObject({_days:7,_grouped:true,_trash:false,_offset:0});});
 it('keeps all asks, trash and validated filters in the URL',()=>{expect(logFilters(new URLSearchParams('view=all&trash=true&days=0&source=ask_rabbi&status=new&sort=most_asked&page=2'))).toMatchObject({_grouped:false,_trash:true,_days:0,_source:'ask_rabbi',_status:'new',_sort:'most_asked',_offset:100});});
 it('rejects invalid filter values and negative pages',()=>{expect(logFilters(new URLSearchParams('days=365&source=unknown&sort=invalid&page=-3'))).toMatchObject({_days:7,_source:'all',_sort:'newest',_offset:0});});
 it('bulk actions affect the selected asks only and deduplicate them',()=>{expect(selectedAskIds([row,{...row,id:'g2',ask_ids:['a2','a3']}],['g1','g2'])).toEqual(['a1','a2','a3']);expect(selectedAskIds([row],[])).toEqual([]);});
 it('exports times asked and UTF-8 BOM without recipient fields',()=>{const csv=questionCsv([row]);expect(csv.charCodeAt(0)).toBe(0xfeff);expect(csv).toContain('"2","geula_ai"');expect(csv).not.toContain('Email');expect(csv).not.toContain('submission_id');});
 it.each(['=SUM(1,2)','+cmd','-cmd','@cmd','  =cmd','\tcmd','\rcmd'])('neutralizes spreadsheet formula %s',text=>{expect(questionCsv([{...row,text}])).toContain(`"'${text}"`);});
 it('escapes embedded quotes, commas and multiline question text',()=>{expect(questionCsv([{...row,text:'Question, "quoted"\nline'}])).toContain('"Question, ""quoted""\nline"');});
});
