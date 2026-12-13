import {describe,it,expect} from 'vitest';
import { acceptsAllCommandments, suggestedEmail, typedSignatureMatches } from '@/lib/community-join';

describe('Community requires all seven commandments', () => {
  it('accepts exactly seven explicit confirmations', () => {
    expect(acceptsAllCommandments(Array(7).fill(true))).toBe(true);
  });
  it('rejects every partially accepted combination', () => {
    for(let mask=0; mask<127; mask++) {
      const values=Array.from({length:7}, (_,index)=>!!(mask & (1<<index)));
      expect(acceptsAllCommandments(values)).toBe(false);
    }
  });
  it('rejects missing, malformed, extra, and truthy but not boolean acceptance', () => {
    for(const input of [undefined,null,true,[],Array(6).fill(true),Array(8).fill(true),Array(7).fill('true'),Array(7).fill(1),{accepted:true}]) expect(acceptsAllCommandments(input)).toBe(false);
  });
});
describe('Accessible signature and email help', () => {
  it('requires the typed signature to match the full name', () => {
    expect(typedSignatureMatches(' Jane   Doe ', 'Jane Doe')).toBe(true);
    expect(typedSignatureMatches('Jane', 'Jane Doe')).toBe(false);
    expect(typedSignatureMatches('', '')).toBe(false);
  });
  it('only suggests recognized typos without silently changing valid addresses', () => {
    expect(suggestedEmail('jane@gmail.cpom')).toBe('jane@gmail.com');
    expect(suggestedEmail('jane@gmail.com')).toBeNull();
    expect(suggestedEmail('jane@mycompany.example')).toBeNull();
  });
});
