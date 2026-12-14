import { memo, useId, useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { blockLinkUrl } from '../../lib/blockLink';
import { text } from '../../lib/maysan';
import { BlockImage, SectionHead } from './shared';

export interface BeforeAfterData {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  before_image?: string;
  after_image?: string;
  before_label?: string;
  after_label?: string;
  note?: string;
  button_text?: string;
  url?: string;
  url__type?: string;
  [key: string]: unknown;
}

/** `home.maysan-before-after`: two photos of the same skin, compared with a slider. */
export const BeforeAfter = memo(function BeforeAfter({ data }: { data: BeforeAfterData }) {
  const { t } = useTranslation();
  const id = useId();
  const [split, setSplit] = useState(50);
  const before = text(data.before_image);
  const after = text(data.after_image);
  if (!before || !after) return null;
  const href = blockLinkUrl(data);

  return (
    <div className="container">
      <div className="maysan-ba">
        <div className="maysan-ba__copy">
          <SectionHead eyebrow={data.eyebrow} title={data.title} subtitle={data.subtitle} center={false} />
          {text(data.note) && <p className="maysan-ba__note">{text(data.note)}</p>}
          {href && text(data.button_text) && (
            <Link to={href} className="maysan-btn">
              {text(data.button_text)}
            </Link>
          )}
        </div>
        <div className="maysan-ba__frame" style={{ ['--split' as string]: `${split}%` }}>
          <BlockImage src={after} alt={text(data.after_label)} sizes="(min-width: 1024px) 50vw, 100vw" className="maysan-ba__img" width={1080} height={810} />
          <div className="maysan-ba__before" aria-hidden="true">
            <BlockImage src={before} alt="" sizes="(min-width: 1024px) 50vw, 100vw" className="maysan-ba__img" width={1080} height={810} />
          </div>
          {text(data.before_label) && <span className="maysan-ba__tag maysan-ba__tag--before">{text(data.before_label)}</span>}
          {text(data.after_label) && <span className="maysan-ba__tag maysan-ba__tag--after">{text(data.after_label)}</span>}
          <span className="maysan-ba__handle" aria-hidden="true" />
          <label htmlFor={id} className="sr-only">
            {t('blocks.maysan.compare', 'Compare before and after')}
          </label>
          <input
            id={id}
            type="range"
            min={0}
            max={100}
            value={split}
            onChange={(e) => setSplit(Number(e.target.value))}
            className="maysan-ba__range"
          />
        </div>
      </div>
    </div>
  );
});
