import { describe, it, expect } from 'vitest';
import {
  firstId,
  freeShippingState,
  parseEndDate,
  percent,
  remaining,
  splitDescriptionSections,
  telHref,
  text,
  toIds,
} from '../../app/lib/maysan';

describe('maysan helpers', () => {
  it('trims text and ignores non-strings', () => {
    expect(text('  hi ')).toBe('hi');
    expect(text(5)).toBe('');
    expect(text(null)).toBe('');
  });

  it('clamps percentages and falls back on junk', () => {
    expect(percent(140)).toBe(100);
    expect(percent(-3)).toBe(0);
    expect(percent('30')).toBe(30);
    expect(percent('x', 50)).toBe(50);
  });

  it('reads product ids from every picker shape', () => {
    expect(toIds(12)).toEqual([12]);
    expect(toIds('12')).toEqual([12]);
    expect(toIds([{ id: 3 }, { value: '4' }, null])).toEqual([3, 4]);
    expect(toIds({ source_value: [7, 8] })).toEqual([7, 8]);
    expect(toIds({ id: 9, name: 'Serum' })).toEqual([9]);
    expect(toIds('')).toEqual([]);
    expect(firstId([5, 6])).toBe(5);
    expect(firstId(undefined)).toBeNull();
  });

  it('reads an offer end as Saudi time unless it names a zone', () => {
    expect(parseEndDate('2026-12-31 23:59')?.toISOString()).toBe('2026-12-31T20:59:00.000Z');
    expect(parseEndDate('2026-12-31')?.toISOString()).toBe('2026-12-31T20:59:59.000Z');
    expect(parseEndDate('2026/1/5 9:30')?.toISOString()).toBe('2026-01-05T06:30:00.000Z');
    expect(parseEndDate('2026-12-31T10:00:00Z')?.toISOString()).toBe('2026-12-31T10:00:00.000Z');
    expect(parseEndDate('next friday')).toBeNull();
    expect(parseEndDate('')).toBeNull();
  });

  it('counts down and stops at zero', () => {
    const end = new Date('2026-01-02T00:00:00Z');
    const left = remaining(end, new Date('2026-01-01T00:58:30Z').getTime());
    expect(left).toEqual({ days: 0, hours: 23, minutes: 1, seconds: 30, done: false });
    expect(remaining(end, end.getTime() + 5000).done).toBe(true);
  });

  it('splits a description at its headings, keeping the part before them', () => {
    const html = '<p>Intro</p><h3>المكونات</h3><p>Aloe</p><h2 class="x">طريقة <b>الاستخدام</b></h2><p>Twice</p>';
    expect(splitDescriptionSections(html)).toEqual([
      { title: '', html: '<p>Intro</p>' },
      { title: 'المكونات', html: '<p>Aloe</p>' },
      { title: 'طريقة الاستخدام', html: '<p>Twice</p>' },
    ]);
  });

  it('leaves a description with fewer than two headings alone', () => {
    expect(splitDescriptionSections('<p>a</p><h3>One</h3><p>b</p>')).toEqual([]);
    expect(splitDescriptionSections('<p>plain</p>')).toEqual([]);
  });

  it('works out the free-shipping bar, or nothing when the store has none', () => {
    expect(freeShippingState(null)).toBeNull();
    expect(freeShippingState({ minimum_amount: 0 })).toBeNull();
    expect(freeShippingState({ minimum_amount: 200, percent: 40, remaining: 120 })).toEqual({
      done: false,
      percent: 40,
      remaining: 120,
    });
    expect(freeShippingState({ minimum_amount: 200, has_free_shipping: true, remaining: 0 })).toEqual({
      done: true,
      percent: 100,
      remaining: 0,
    });
  });

  it('builds a tel: link from a typed number', () => {
    expect(telHref('+966 55 123 4567')).toBe('tel:+966551234567');
  });
});
