import { memo, useEffect, useRef, useState } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { blockLinkUrl } from '../../lib/blockLink';
import { text } from '../../lib/maysan';

export interface AnnouncementData {
  message?: string;
  coupon?: string;
  link_text?: string;
  url?: string;
  url__type?: string;
  [key: string]: unknown;
}

/** `home.maysan-announcement`: a slim line of offer text with a coupon to copy. */
export const Announcement = memo(function Announcement({ data }: { data: AnnouncementData }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const message = text(data.message);
  const coupon = text(data.coupon);
  if (!message && !coupon) return null;
  const href = blockLinkUrl(data);
  const linkText = text(data.link_text);

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(coupon);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="maysan-announcement">
      <div className="container maysan-announcement__inner">
        {message && <p className="maysan-announcement__text">{message}</p>}
        {coupon && (
          <button type="button" className="maysan-announcement__coupon" onClick={copy}>
            <span className="maysan-announcement__code">{coupon}</span>
            <span className="maysan-announcement__copy" aria-live="polite">
              {copied ? t('blocks.maysan.copied', 'Copied') : t('blocks.maysan.copy_code', 'Copy code')}
            </span>
          </button>
        )}
        {href && linkText && (
          <Link to={href} className="maysan-announcement__link">
            {linkText}
          </Link>
        )}
      </div>
    </div>
  );
});
