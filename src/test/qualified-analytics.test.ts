import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { blockedReason, eligibleTime, isPreviewHost } from '../../supabase/functions/collect-analytics/policy';
import { analyticsSessionId, canTrackPage, trackPageView, qualifiedSignupAttribution } from '@/lib/analytics';
const { invoke, getSession } = vi.hoisted(()=>({invoke:vi.fn(),getSession:vi.fn()}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{functions:{invoke},auth:{getSession}}}));
let visibility='visible';
let cleanup=()=>{};
beforeEach(()=>{
  vi.useFakeTimers();vi.stubGlobal('location',{hostname:'messiahera.com'});
  vi.spyOn(performance,'now').mockImplementation(()=>Date.now());
  vi.spyOn(document,'visibilityState','get').mockImplementation(()=>visibility as DocumentVisibilityState);
  Object.defineProperty(navigator,'webdriver',{configurable:true,value:false});
  visibility='visible';sessionStorage.clear();
  invoke.mockReset().mockImplementation(async(_name,{body})=>({data:body.action==='begin'?{accepted:true,ticket:'signed'}:{accepted:true},error:null}));
  getSession.mockResolvedValue({data:{session:null}});vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true}));
});
afterEach(()=>{cleanup();cleanup=()=>{};vi.useRealTimers();vi.restoreAllMocks();vi.unstubAllGlobals();});
const views=()=>invoke.mock.calls.filter(([,o])=>o.body.type==='view');
describe('Qualified view rules',()=>{
  it('attributes a signup only after a qualified view and expires the reading ticket',async()=>{
    vi.setSystemTime(new Date('2030-01-01'));
    cleanup=trackPageView('/seven-laws');await vi.advanceTimersByTimeAsync(0);
    expect(qualifiedSignupAttribution()).toBeUndefined();
    await vi.advanceTimersByTimeAsync(5020);expect(qualifiedSignupAttribution()).toEqual({ticket:'signed'});
    await vi.advanceTimersByTimeAsync(1800001);expect(qualifiedSignupAttribution()).toBeUndefined();
  });
  it('requires five seconds both on server clock and in the visible page',()=>{
    expect(eligibleTime(1000,5999,5)).toBe(false);
    expect(eligibleTime(1000,6000,4)).toBe(false);
    expect(eligibleTime(1000,6000,5)).toBe(true);
    expect(eligibleTime(1000,6000,900)).toBe(false);
    expect(eligibleTime(1000,1801001,1800)).toBe(false);
  });
  it('filters bots and non-JavaScript callers',()=>{
    for(const ua of ['Googlebot','HeadlessChrome','curl','facebookexternalhit','']) expect(blockedReason('messiahera.com',ua,false,true)).toBe('bot');
    expect(blockedReason('messiahera.com','Chrome',true,true)).toBe('bot');
    expect(blockedReason('messiahera.com','Chrome',false,false)).toBe('bot');
    expect(blockedReason('messiahera.com','Chrome',false,true)).toBeNull();
  });
  it('excludes preview, draft, commit, local and unknown hosts',()=>{
    for(const host of ['id-preview--id.lovable.app','id-preview-6--id.lovable.app','preview-abc123--site.lovable.app','live--a50b2b3a-76bc-47d1-a3c0-9755976b9c90.work.lovable.app','localhost','test.example.com']) expect(blockedReason(host,'Chrome',false,true)).toBe('preview');
    expect(isPreviewHost('messiahera.lovable.app')).toBe(false);
    expect(canTrackPage('messiahera.com','/admin/articles',false)).toBe(false);
    expect(canTrackPage('messiahera.com','/seven-laws',false)).toBe(true);
  });
  it('uses a random tab session across reloads, with a storage-denied fallback',()=>{
    expect(analyticsSessionId()).toBe(analyticsSessionId());
    vi.spyOn(Storage.prototype,'getItem').mockImplementation(()=>{throw new Error('denied');});
    expect(analyticsSessionId()).toBe(analyticsSessionId());
  });
  it('sends no view before five seconds, then exactly one for the page mount',async()=>{
    cleanup=trackPageView('/seven-laws','en');await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(4999);expect(views()).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(21);expect(views()).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(10000);expect(views()).toHaveLength(1);
  });
  it('pauses time in hidden tabs and resumes the five-second threshold',async()=>{
    cleanup=trackPageView('/seven-laws','he');await vi.advanceTimersByTimeAsync(2000);
    visibility='hidden';document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(30000);expect(views()).toHaveLength(0);
    visibility='visible';document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(3020);expect(views()).toHaveLength(1);
    expect(views()[0][1].body.seconds).toBe(5);
  });
  it('does not record engagement for a server-rejected duplicate view',async()=>{
    invoke.mockImplementation(async(_name,{body})=>({data:body.action==='begin'?{accepted:true,ticket:'signed'}:{accepted:false},error:null}));
    cleanup=trackPageView('/seven-laws');await vi.advanceTimersByTimeAsync(5020);
    visibility='hidden';document.dispatchEvent(new Event('visibilitychange'));await vi.advanceTimersByTimeAsync(0);
    expect(fetch).not.toHaveBeenCalled();
  });
  it('retries a transient recording error without treating it as a rejected duplicate',async()=>{
    let failed=false;
    invoke.mockImplementation(async(_name,{body})=>{
      if(body.action==='begin') return {data:{accepted:true,ticket:'signed'},error:null};
      if(body.type==='view' && !failed) {failed=true;return {data:null,error:new Error('network')};}
      return {data:{accepted:true},error:null};
    });
    cleanup=trackPageView('/seven-laws');await vi.advanceTimersByTimeAsync(6020);
    expect(views()).toHaveLength(2);
    visibility='hidden';document.dispatchEvent(new Event('visibilitychange'));await vi.advanceTimersByTimeAsync(0);
    expect(fetch).toHaveBeenCalledOnce();
  });
  it('records each reached scroll threshold once, only after qualification',async()=>{
    Object.defineProperty(document.documentElement,'scrollHeight',{configurable:true,value:2000});
    vi.stubGlobal('innerHeight',1000);vi.stubGlobal('scrollY',950);
    cleanup=trackPageView('/articles/example');await vi.advanceTimersByTimeAsync(0);
    window.dispatchEvent(new Event('scroll'));
    expect(invoke.mock.calls.some(([,o])=>o.body.type==='read_90')).toBe(false);
    await vi.advanceTimersByTimeAsync(5020);
    window.dispatchEvent(new Event('scroll'));await vi.advanceTimersByTimeAsync(0);
    for(const type of ['read_50','read_90']) expect(invoke.mock.calls.filter(([,o])=>o.body.type===type)).toHaveLength(1);
  });
  it('sends cumulative visible seconds on hide without including hidden time',async()=>{
    cleanup=trackPageView('/seven-laws');await vi.advanceTimersByTimeAsync(6020);
    visibility='hidden';document.dispatchEvent(new Event('visibilitychange'));await vi.advanceTimersByTimeAsync(0);
    expect(JSON.parse(vi.mocked(fetch).mock.calls[0][1]!.body as string).seconds).toBe(6);
    await vi.advanceTimersByTimeAsync(20000);
    visibility='visible';document.dispatchEvent(new Event('visibilitychange'));await vi.advanceTimersByTimeAsync(2000);
    visibility='hidden';document.dispatchEvent(new Event('visibilitychange'));await vi.advanceTimersByTimeAsync(0);
    expect(JSON.parse(vi.mocked(fetch).mock.calls[1][1]!.body as string).seconds).toBe(8);
  });
  it('cancels pending qualification when navigating away',async()=>{
    cleanup=trackPageView('/seven-laws');await vi.advanceTimersByTimeAsync(2000);cleanup();
    await vi.advanceTimersByTimeAsync(10000);expect(views()).toHaveLength(0);
  });
});
