import { memo } from 'react';
import { text } from '../../lib/maysan';

export interface TrustBadge {
  icon?: string;
  title?: string;
  text?: string;
}

export interface TrustBadgesData {
  badges?: TrustBadge[];
  [key: string]: unknown;
}

/** Only Salla's own icon classes (`sicon-…`) reach the page. */
const iconClass = (value: unknown) => {
  const v = text(value);
  return /^sicon-[a-z0-9-_]+$/i.test(v) ? v : 'sicon-star2';
};

/** `home.maysan-trust`: the store's promises (original products, fast delivery, easy returns). */
export const TrustBadges = memo(function TrustBadges({ data }: { data: TrustBadgesData }) {
  const badges = (data.badges ?? []).filter((b) => text(b.title)).slice(0, 4);
  if (!badges.length) return null;
  return (
    <div className="container">
      <ul className={`maysan-trust maysan-trust--${badges.length}`} role="list">
        {badges.map((badge, index) => (
          <li key={index} className="maysan-trust__item">
            <span className="maysan-trust__icon" aria-hidden="true">
              <i className={iconClass(badge.icon)} />
            </span>
            <span>
              <strong className="maysan-trust__title">{text(badge.title)}</strong>
              {text(badge.text) && <span className="maysan-trust__text">{text(badge.text)}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
});
