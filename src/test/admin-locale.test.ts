import { describe, it, expect } from 'vitest';
import { canBook, signedInHome, displayDateKey, parsePortugueseDate, parse24HourTime, fmtShortDate, fmtTime } from '@/lib/site';

describe('Administrative account and Portuguese dates', () => {
  it('opens the administrative panel for an administrator', () => { expect(signedInHome(true)).toBe('/admin'); });
  it('does not allow administrators to book as customers', () => { expect(canBook(true)).toBe(false); expect(canBook(false)).toBe(true); });
  it('keeps ordinary customers in their account', () => { expect(signedInHome(false)).toBe('/minha-conta'); });
  it('shows the day before the month', () => { expect(displayDateKey('2026-11-10')).toBe('10/11/2026'); expect(fmtShortDate('2026-11-10T15:00:00Z')).toBe('10/11/2026'); });
  it('submits Portuguese dates without swapping day and month', () => { expect(parsePortugueseDate('10/11/2026')).toBe('2026-11-10'); expect(parsePortugueseDate('31/02/2026')).toBe(''); });
  it('shows midnight as 00:00 and evening as 23:59 in São Paulo', () => { expect(fmtTime('2026-11-11T03:00:00Z')).toBe('00:00'); expect(fmtTime('2026-11-12T02:59:00Z')).toBe('23:59'); });
  it('accepts only 24-hour times from 00:00 to 23:59', () => { expect(parse24HourTime('00:00')).toBe('00:00'); expect(parse24HourTime('23:59')).toBe('23:59'); expect(parse24HourTime('24:00')).toBe(''); expect(parse24HourTime('11:59 PM')).toBe(''); });
});