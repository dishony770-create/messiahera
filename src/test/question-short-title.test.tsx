import {render,screen,fireEvent} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {QuestionBox} from '@/components/qa/QuestionBox';
import {describe,it,expect,vi} from 'vitest';
vi.mock('@/integrations/supabase/client',()=>({supabase:{from:()=>({select:()=>({eq:()=>({order:()=>({order:()=>({limit:async()=>({data:[{question:'Full question about the Seven Noahide Laws?',short_title:'Seven Laws',search_count:1},{question:'Full question about prayer?',short_title:'Prayer',search_count:1},{question:'Full question about Moshiach?',short_title:'Moshiach',search_count:1}]})})})})})})}}));
describe('Short question labels',()=>{it('shows compact labels but still searches the original full question',async()=>{const ask=vi.fn();render(<MemoryRouter><QuestionBox onAsk={ask}/></MemoryRouter>);fireEvent.click(await screen.findByRole('button',{name:/^Seven Laws$/}));expect(ask).toHaveBeenCalledWith('Full question about the Seven Noahide Laws?','popular_chip');});});
