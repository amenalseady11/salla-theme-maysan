import { memo, useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { telHref, text } from '../../lib/maysan';
import { BlockImage, SectionHead } from './shared';

export interface Branch {
  name?: string;
  city?: string;
  address?: string;
  hours?: string;
  phone?: string;
  map_url?: string;
  image?: string;
}

export interface BranchesData {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  branches?: Branch[];
  [key: string]: unknown;
}

/** Only a web address opens as the map link: no `javascript:` or other schemes. */
const safeMap = (url: string) => (/^https:\/\//i.test(url) ? url : '');

/** `home.maysan-branches`: the store's shops, one tab each, with hours, phone and directions. */
export const Branches = memo(function Branches({ data }: { data: BranchesData }) {
  const { t } = useTranslation();
  const [active, setActive] = useState(0);
  const branches = (data.branches ?? []).filter((b) => text(b.name)).slice(0, 6);
  if (!branches.length) return null;
  const current = branches[Math.min(active, branches.length - 1)];
  const map = safeMap(text(current.map_url));
  const phone = text(current.phone);

  return (
    <div className="container">
      <SectionHead eyebrow={data.eyebrow} title={data.title} subtitle={data.subtitle} />
      <div className="maysan-branches">
        {branches.length > 1 && (
          <div className="maysan-branches__tabs" role="tablist">
            {branches.map((branch, index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={index === active}
                className={`maysan-branches__tab${index === active ? ' is-active' : ''}`}
                onClick={() => setActive(index)}
              >
                {text(branch.name)}
                {text(branch.city) && <small>{text(branch.city)}</small>}
              </button>
            ))}
          </div>
        )}
        <div className="maysan-branches__card" role="tabpanel">
          {text(current.image) && (
            <BlockImage src={text(current.image)} alt={text(current.name)} sizes="(min-width: 1024px) 40vw, 100vw" className="maysan-branches__img" />
          )}
          <div className="maysan-branches__info">
            <h3 className="maysan-branches__name">{text(current.name)}</h3>
            <dl className="maysan-branches__facts">
              {text(current.address) && (
                <div>
                  <dt>
                    <i className="sicon-location" aria-hidden="true" /> {t('blocks.maysan.address', 'Address')}
                  </dt>
                  <dd>{text(current.address)}</dd>
                </div>
              )}
              {text(current.hours) && (
                <div>
                  <dt>
                    <i className="sicon-clock" aria-hidden="true" /> {t('blocks.maysan.hours_open', 'Opening hours')}
                  </dt>
                  <dd>{text(current.hours)}</dd>
                </div>
              )}
              {phone && (
                <div>
                  <dt>
                    <i className="sicon-phone" aria-hidden="true" /> {t('blocks.maysan.phone', 'Phone')}
                  </dt>
                  <dd>
                    <a href={telHref(phone)} dir="ltr">
                      {phone}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
            {map && (
              <a href={map} target="_blank" rel="noopener noreferrer" className="maysan-btn">
                {t('blocks.maysan.directions', 'Get directions')}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
