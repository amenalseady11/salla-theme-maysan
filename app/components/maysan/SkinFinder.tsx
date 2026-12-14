import { memo, useState } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { blockLinkUrl } from '../../lib/blockLink';
import { text } from '../../lib/maysan';
import { SectionHead } from './shared';

export interface FinderOption {
  label?: string;
  hint?: string;
  result_title?: string;
  result_text?: string;
  button_text?: string;
  url?: string;
  url__type?: string;
}

export interface SkinFinderData {
  eyebrow?: string;
  title?: string;
  question?: string;
  options?: FinderOption[];
  [key: string]: unknown;
}

/**
 * `home.maysan-skin-finder`: one question with a few answers ("What is your skin
 * type?"). Choosing one shows the merchant's advice for it and a link to the
 * matching collection.
 */
export const SkinFinder = memo(function SkinFinder({ data }: { data: SkinFinderData }) {
  const { t } = useTranslation();
  const [chosen, setChosen] = useState<number | null>(null);
  const options = (data.options ?? []).filter((o) => text(o.label)).slice(0, 6);
  if (!options.length) return null;
  const pick = chosen === null ? null : options[chosen];
  const href = pick ? blockLinkUrl(pick) : undefined;

  return (
    <div className="container">
      <div className="maysan-finder">
        <SectionHead eyebrow={data.eyebrow} title={data.title} subtitle={data.question} />
        {pick ? (
          <div className="maysan-finder__result" aria-live="polite">
            <p className="maysan-finder__chosen">{text(pick.label)}</p>
            {text(pick.result_title) && <h3 className="maysan-finder__title">{text(pick.result_title)}</h3>}
            {text(pick.result_text) && <p className="maysan-finder__text">{text(pick.result_text)}</p>}
            <div className="maysan-finder__actions">
              {href && (
                <Link to={href} className="maysan-btn">
                  {text(pick.button_text) || t('blocks.maysan.see_products', 'See the products')}
                </Link>
              )}
              <button type="button" className="maysan-btn maysan-btn--ghost" onClick={() => setChosen(null)}>
                {t('blocks.maysan.start_over', 'Start over')}
              </button>
            </div>
          </div>
        ) : (
          <ul className="maysan-finder__options" role="list">
            {options.map((option, index) => (
              <li key={index}>
                <button type="button" className="maysan-finder__option" onClick={() => setChosen(index)}>
                  <span className="maysan-finder__label">{text(option.label)}</span>
                  {text(option.hint) && <span className="maysan-finder__hint">{text(option.hint)}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
});
