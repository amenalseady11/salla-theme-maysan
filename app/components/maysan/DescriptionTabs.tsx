import { useId, useRef, useState, type MouseEvent } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { DescriptionSection } from '../../lib/maysan';

/**
 * A product description shown as tabs, one per heading the merchant wrote
 * ("المكونات", "طريقة الاستخدام"…), from `splitDescriptionSections`. The HTML is
 * the merchant's own description, rendered the same way the page did before.
 */
export function DescriptionTabs({
  sections,
  onClick,
}: {
  sections: DescriptionSection[];
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}) {
  const { t } = useTranslation();
  const id = useId();
  const [active, setActive] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const tabId = (i: number) => `${id}-tab-${i}`;
  const panelId = (i: number) => `${id}-panel-${i}`;

  return (
    <div className="maysan-desc">
      <div className="maysan-desc__tabs" role="tablist">
        {sections.map((section, index) => (
          <button
            key={index}
            id={tabId(index)}
            ref={(el) => {
              tabs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-controls={panelId(index)}
            tabIndex={index === active ? 0 : -1}
            className={`maysan-desc__tab${index === active ? ' is-active' : ''}`}
            onClick={() => setActive(index)}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
              const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
              const step = (e.key === 'ArrowLeft') === rtl ? 1 : -1;
              const next = (index + step + sections.length) % sections.length;
              setActive(next);
              tabs.current[next]?.focus();
            }}
          >
            {section.title || t('blocks.maysan.overview', 'Overview')}
          </button>
        ))}
      </div>
      {sections.map((section, index) => (
        <article
          key={index}
          id={panelId(index)}
          role="tabpanel"
          aria-labelledby={tabId(index)}
          hidden={index !== active}
          className="maysan-desc__panel article--main"
          onClick={onClick}
          dangerouslySetInnerHTML={{ __html: section.html }}
        />
      ))}
    </div>
  );
}
