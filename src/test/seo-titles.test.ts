import {describe,it,expect} from 'vitest';
import {brandedTitle,resolveTitles,metadataFields,titleWarnings,socialImage} from '@/lib/seo-titles';
describe('Independent managed titles',()=>{
 it('keeps H1 and uses independent short and Google titles',()=>{expect(resolveTitles('Full question','Original introduction',{short_title:'Short label',seo_title:'Search question',meta_description:'Saved description'})).toEqual({title:'Full question',shortTitle:'Short label',seoTitle:'Search question | MESSIAHERA',description:'Saved description'});});
 it('falls back safely for empty fields and strips intro markup',()=>{expect(resolveTitles('Original title','**Original** [intro](https://example.com)',{seo_title:' ',short_title:null,meta_description:''})).toEqual({title:'Original title',shortTitle:'Original title',seoTitle:'Original title | MESSIAHERA',description:'Original intro'});});
 it('uses no more than 150 introduction characters',()=>expect(resolveTitles('Title','a'.repeat(200)).description).toHaveLength(150));
 it('adds the brand once without truncating the saved title',()=>{expect(brandedTitle('Test | MESSIAHERA | MESSIAHERA')).toBe('Test | MESSIAHERA');expect(brandedTitle('x'.repeat(100))).toBe('x'.repeat(100)+' | MESSIAHERA');});
 it('clears optional values without modifying content',()=>expect(metadataFields({seo_title:'  Search ',short_title:' ',meta_description:null})).toEqual({seo_title:'Search',short_title:null,meta_description:null,og_image:null}));
 it('warns without blocking about unrelated or long titles',()=>{expect(titleWarnings('Original topic','',{seo_title:'Other subject '.repeat(10)}).join(' ')).toContain('share no words');expect(titleWarnings('Original topic','',{seo_title:'Other subject '.repeat(10)}).join(' ')).toContain('60 characters');});
 it('rejects unsafe image protocols',()=>{expect(socialImage('javascript:alert(1)')).toBeUndefined();expect(socialImage('/og-image.jpg')).toBe('https://messiahera.com/og-image.jpg');});
});
