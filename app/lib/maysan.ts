/**
 * Small, pure helpers shared by the Maysan theme's own blocks
 * (`app/components/maysan`). Kept free of React so they are easy to test.
 */
import type { Product } from '@salla.sa/twilight-theme-engine/types';

/** A trimmed string, or `''` for anything that is not a string. */
export const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** A finite number from a number or numeric string, otherwise `fallback`. */
export function num(value: unknown, fallback = 0): number {
  const n = typeof value === 'number' ? value : Number(text(value));
  return Number.isFinite(n) ? n : fallback;
}

/** Clamp to 0–100, for percentages the merchant types (hotspot positions, progress). */
export const percent = (value: unknown, fallback = 50): number =>
  Math.min(100, Math.max(0, num(value, fallback)));

const scalar = (v: unknown): string => {
  if (Array.isArray(v)) return scalar(v[0]);
  if (v && typeof v === 'object') {
    const o = v as { value?: unknown; key?: unknown; id?: unknown };
    return scalar(o.value ?? o.key ?? o.id);
  }
  return v === null || v === undefined ? '' : String(v);
};

/** A full product the API already sent in place of a picker value. */
export const isFullProduct = (v: unknown): v is Product =>
  !!v && typeof v === 'object' && !Array.isArray(v) && 'name' in v && 'id' in v;

/**
 * The product id(s) a product picker holds. The editor sends a picker as an id,
 * an `{ id | value | key }` object, a list of those, or `{ source_value: [...] }`.
 */
export function toIds(v: unknown): number[] {
  if (v && typeof v === 'object' && !Array.isArray(v) && 'source_value' in v) {
    return toIds((v as { source_value?: unknown }).source_value);
  }
  if (isFullProduct(v)) return [Number(v.id)].filter((id) => id > 0);
  return (Array.isArray(v) ? v : v === null || v === undefined || v === '' ? [] : [v])
    .map((x) => (isFullProduct(x) ? Number(x.id) : Number(scalar(x))))
    .filter((id) => Number.isFinite(id) && id > 0);
}

/** The first product id a single-choice picker holds, or `null`. */
export const firstId = (v: unknown): number | null => toIds(v)[0] ?? null;

/** Unique ids, in first-seen order. */
export const uniqueIds = (ids: number[]): number[] => Array.from(new Set(ids));

/**
 * The end of an offer, from the text the merchant typed: `2026-12-31`,
 * `2026-12-31 23:59` or a full ISO time. A date with no time ends at 23:59:59,
 * and a time with no offset is read as Saudi time (UTC+3), the store's own
 * clock, so every visitor counts down to the same moment.
 */
export function parseEndDate(value: unknown): Date | null {
  const raw = text(value).replace(/\//g, '-');
  const m = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?\s*(Z|[+-]\d{2}:?\d{2})?$/i);
  if (!m) return null;
  const [, y, mo, d, h, mi, s, zone] = m;
  const pad = (x: string | undefined, def: string) => (x ?? def).padStart(2, '0');
  const time = h === undefined ? '23:59:59' : `${pad(h, '0')}:${mi}:${pad(s, '0')}`;
  let offset = zone ?? '+03:00';
  if (/^[+-]\d{4}$/.test(offset)) offset = `${offset.slice(0, 3)}:${offset.slice(3)}`;
  const date = new Date(`${y}-${pad(mo, '1')}-${pad(d, '1')}T${time}${offset.toUpperCase()}`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** True once the end has passed. */
  done: boolean;
}

/** What is left until `end`, counted from `now`, never below zero. */
export function remaining(end: Date, now: number): Remaining {
  const ms = Math.max(0, end.getTime() - now);
  const total = Math.floor(ms / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    done: ms === 0,
  };
}

export interface DescriptionSection {
  /** The heading's text, or `''` for the part before the first heading. */
  title: string;
  html: string;
}

const HEADING = /<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
const stripTags = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Splits a product description at its `<h2>`/`<h3>` headings, so the product
 * page can show "Ingredients", "How to use" and the like as tabs. Returns an
 * empty list when there are fewer than two headings: the description is then
 * shown whole, as before.
 */
export function splitDescriptionSections(html: string): DescriptionSection[] {
  const headings = Array.from(html.matchAll(HEADING));
  if (headings.length < 2) return [];
  const sections: DescriptionSection[] = [];
  const intro = html.slice(0, headings[0].index).trim();
  if (stripTags(intro)) sections.push({ title: '', html: intro });
  headings.forEach((match, i) => {
    const start = (match.index ?? 0) + match[0].length;
    const end = i + 1 < headings.length ? (headings[i + 1].index ?? html.length) : html.length;
    const title = stripTags(match[2]);
    const body = html.slice(start, end).trim();
    if (title) sections.push({ title, html: body });
  });
  return sections.filter((s) => s.title || s.html);
}

/** The store's free-shipping bar, as Salla sends it on the cart. */
export interface FreeShippingBar {
  minimum_amount?: number;
  has_free_shipping?: boolean;
  percent?: number;
  remaining?: number;
}

/** The bar's fill (0–100) and whether the cart already ships free, or `null` when the store has none. */
export function freeShippingState(bar: FreeShippingBar | null | undefined) {
  if (!bar || !(num(bar.minimum_amount) > 0)) return null;
  const done = Boolean(bar.has_free_shipping) || num(bar.remaining) <= 0;
  return { done, percent: done ? 100 : percent(bar.percent, 0), remaining: Math.max(0, num(bar.remaining)) };
}

/** Whether an address is a video file the browser can play inline. */
export const isVideoFile = (url: string): boolean => /\.(mp4|webm|ogg)(\?|#|$)/i.test(url);

/** Whether a link leaves the store, so it opens in a new tab. */
export const isExternal = (url: string): boolean => /^https?:\/\//i.test(url);

/** Only `tel:` digits, a leading `+` kept. */
export const telHref = (phone: string): string => `tel:${phone.replace(/[^\d+]/g, '')}`;
