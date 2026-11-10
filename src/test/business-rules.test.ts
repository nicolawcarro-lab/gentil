import {describe,it,expect} from 'vitest';
import {isWorkday,spToIso,fmtTime,priceAfterDiscount,loyaltyMessage,LOYALTY_GOAL,LOYALTY_REWARD} from '@/lib/site';
describe('Gentil business rules',()=>{
it('opens Tuesday to Saturday, not Monday or Sunday',()=>{expect(['2026-11-09','2026-11-10','2026-11-11','2026-11-12','2026-11-13','2026-11-14','2026-11-15'].map(isWorkday)).toEqual([false,true,true,true,true,true,false])});
it('keeps São Paulo 08:00 consistent with UTC 11:00',()=>{expect(spToIso('2026-11-10','08:00')).toBe('2026-11-10T11:00:00.000Z');expect(fmtTime('2026-11-10T11:00:00Z')).toBe('08:00')});
it('subtracts the R$40 loyalty reward from R$70',()=>{expect(priceAfterDiscount(70,40)).toBe(30)});
it('never produces a negative final price',()=>{expect(priceAfterDiscount(15,40)).toBe(0)});
it('rewards every ten visits with R$40',()=>{expect(LOYALTY_GOAL).toBe(10);expect(LOYALTY_REWARD).toBe(40);expect(loyaltyMessage(7,0)).toContain('Faltam 3');expect(loyaltyMessage(10,1)).toContain('R$ 40')});
});
