import { memo } from 'react';
import { blockLinkUrl } from '../../lib/blockLink';
import { text } from '../../lib/maysan';
import { BlockImage, MaybeLink } from './shared';

export interface PromoBanner {
  image?: string;
  eyebrow?: string;
  title?: string;
  button_text?: string;
  url?: string;
  url__type?: string;
}

export interface PromoMosaicData {
  banners?: PromoBanner[];
  [key: string]: unknown;
}

/** `home.maysan-promo-mosaic`: one large offer beside two smaller ones. */
export const PromoMosaic = memo(function PromoMosaic({ data }: { data: PromoMosaicData }) {
  const banners = (data.banners ?? []).filter((b) => text(b.image)).slice(0, 3);
  if (!banners.length) return null;
  return (
    <div className="container">
      <div className={`maysan-mosaic maysan-mosaic--${banners.length}`}>
        {banners.map((banner, index) => {
          const title = text(banner.title);
          return (
            <MaybeLink
              key={index}
              to={blockLinkUrl(banner)}
              className={`maysan-mosaic__item${index === 0 ? ' maysan-mosaic__item--main' : ''}`}
              label={title || undefined}
            >
              <BlockImage
                src={text(banner.image)}
                alt={title}
                sizes={index === 0 ? '(min-width: 1024px) 60vw, 100vw' : '(min-width: 1024px) 40vw, 100vw'}
                className="maysan-mosaic__img"
              />
              {(title || text(banner.eyebrow)) && (
                <span className="maysan-mosaic__copy">
                  {text(banner.eyebrow) && <span className="maysan-mosaic__eyebrow">{text(banner.eyebrow)}</span>}
                  {title && <span className="maysan-mosaic__title">{title}</span>}
                  {text(banner.button_text) && <span className="maysan-mosaic__cta">{text(banner.button_text)}</span>}
                </span>
              )}
            </MaybeLink>
          );
        })}
      </div>
    </div>
  );
});
