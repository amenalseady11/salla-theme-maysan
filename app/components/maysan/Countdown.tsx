import { memo, useEffect, useState } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { blockLinkUrl } from '../../lib/blockLink';
import { parseEndDate, remaining, text } from '../../lib/maysan';
import { BlockImage } from './shared';

export interface CountdownData {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  end_date?: string;
  ended_text?: string;
  image?: string;
  button_text?: string;
  url?: string;
  url__type?: string;
  [key: string]: unknown;
}

/**
 * `home.maysan-countdown`: an offer with the time left on it. The clock only
 * starts in the browser, so the server's page and the first paint match. Once
 * the offer ends the block shows the merchant's "ended" line, or hides.
 */
export const Countdown = memo(function Countdown({ data }: { data: CountdownData }) {
  const { t } = useTranslation();
  const [now, setNow] = useState<number | null>(null);
  const end = parseEndDate(data.end_date);

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const title = text(data.title);
  if (!title || !end) return null;
  const left = now === null ? null : remaining(end, now);
  if (left?.done && !text(data.ended_text)) return null;
  const href = blockLinkUrl(data);
  const image = text(data.image);

  const labels = {
    days: t('blocks.maysan.days', 'Days'),
    hours: t('blocks.maysan.hours', 'Hours'),
    minutes: t('blocks.maysan.minutes', 'Minutes'),
    seconds: t('blocks.maysan.seconds', 'Seconds'),
  };
  const units: Array<[keyof typeof labels, number | null]> = [
    ['days', left?.days ?? null],
    ['hours', left?.hours ?? null],
    ['minutes', left?.minutes ?? null],
    ['seconds', left?.seconds ?? null],
  ];

  return (
    <div className="container">
      <div className={`maysan-countdown${image ? ' has-image' : ''}`}>
        {image && (
          <BlockImage src={image} alt="" sizes="100vw" className="maysan-countdown__bg" />
        )}
        <div className="maysan-countdown__body">
          {text(data.eyebrow) && <p className="maysan-countdown__eyebrow">{text(data.eyebrow)}</p>}
          <h2 className="maysan-countdown__title">{title}</h2>
          {text(data.subtitle) && <p className="maysan-countdown__subtitle">{text(data.subtitle)}</p>}
          {left?.done ? (
            <p className="maysan-countdown__ended">{text(data.ended_text)}</p>
          ) : (
            <div className="maysan-countdown__clock" role="timer" aria-live="off">
              {units.map(([unit, value]) => (
                <span key={unit} className="maysan-countdown__unit">
                  <span className="maysan-countdown__value">{value === null ? '--' : String(value).padStart(2, '0')}</span>
                  <span className="maysan-countdown__label">{labels[unit]}</span>
                </span>
              ))}
            </div>
          )}
          {href && text(data.button_text) && !left?.done && (
            <Link to={href} className="maysan-btn maysan-btn--light">
              {text(data.button_text)}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
});
