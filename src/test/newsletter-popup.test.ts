import {describe,it,expect} from 'vitest';
import {popupAllowed,popupDue,popupSuppressed,dismissPopup} from '@/lib/newsletter-popup';
const DAY=86400000;
describe('Newsletter popup reader eligibility',()=>{
 it('only displays on Home and public article/question pages',()=>{
  for(const path of ['/','/qa','/qa/a-question','/articles/an-article']) expect(popupAllowed(path)).toBe(true);
  for(const path of ['/community/join','/contact','/admin','/unsubscribe','/privacy','/igrot-kodesh','/unknown']) expect(popupAllowed(path)).toBe(false);
 });
 it('never displays on arrival, even after rapid scrolling',()=>{
  expect(popupDue(14999,.9)).toBe(false);
  expect(popupDue(15000,.6)).toBe(true);
 });
 it('requires 45 visible seconds and at least 25 percent for timed display',()=>{
  expect(popupDue(44999,.25)).toBe(false);
  expect(popupDue(45000,.24)).toBe(false);
  expect(popupDue(45000,.25)).toBe(true);
 });
 it('requires reading and 15 seconds for desktop exit intent',()=>{
  expect(popupDue(14999,.3,true)).toBe(false);
  expect(popupDue(15000,.24,true)).toBe(false);
  expect(popupDue(15000,.25,true)).toBe(true);
 });
});
describe('Newsletter frequency',()=>{
 it('caps once per session',()=>expect(popupSuppressed({},true,0)).toBe(true));
 it('pauses for fourteen days on dismissal and ninety after the third dismissal',()=>{
  const first=dismissPopup({},0);
  expect(first.pauseUntil).toBe(14*DAY);
  expect(popupSuppressed(first,false,14*DAY-1)).toBe(true);
  expect(popupSuppressed(first,false,14*DAY)).toBe(false);
  expect(dismissPopup({dismissals:2},0).pauseUntil).toBe(90*DAY);
 });
 it('suppresses after signup for 365 days',()=>{
  expect(popupSuppressed({subscribedAt:0},false,365*DAY-1)).toBe(true);
  expect(popupSuppressed({subscribedAt:0},false,365*DAY)).toBe(false);
 });
});
