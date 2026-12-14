import { memo } from 'react';
import { text } from '../../lib/maysan';
import { SectionHead } from './shared';

export interface FaqItem {
  question?: string;
  answer?: string;
}

export interface FaqData {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  items?: FaqItem[];
  [key: string]: unknown;
}

/** `home.maysan-faq`: questions shoppers ask before they buy, as an accordion. */
export const Faq = memo(function Faq({ data }: { data: FaqData }) {
  const items = (data.items ?? []).filter((item) => text(item.question) && text(item.answer));
  if (!items.length) return null;
  return (
    <div className="container">
      <div className="maysan-faq">
        <SectionHead eyebrow={data.eyebrow} title={data.title} subtitle={data.subtitle} center={false} />
        <div className="maysan-faq__list">
          {items.map((item, index) => (
            <details key={index} className="maysan-faq__item" open={index === 0}>
              <summary className="maysan-faq__q">{text(item.question)}</summary>
              <p className="maysan-faq__a">{text(item.answer)}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
});
