import { memo } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { blockLinkUrl } from '../../lib/blockLink';
import { isVideoFile, text } from '../../lib/maysan';
import { useSelectedProducts } from '../../hooks/useSelectedProducts';
import { BlockImage, MiniProduct } from './shared';

export interface HeroData {
  image?: string;
  video?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  button_text?: string;
  url?: string;
  url__type?: string;
  second_button_text?: string;
  second_url?: string;
  second_url__type?: string;
  rating_text?: string;
  products?: unknown;
  position?: number;
  [key: string]: unknown;
}

/**
 * `home.maysan-hero`: the opening section. A photo or a short muted video, the
 * offer in large type, two buttons, and up to two of the store's products
 * floating over the media as cards the shopper can add straight to the cart.
 */
export const Hero = memo(function Hero({ data }: { data: HeroData }) {
  const title = text(data.title);
  const image = text(data.image);
  const video = text(data.video);
  const { byId } = useSelectedProducts([data.products]);
  if (!title && !image && !video) return null;

  const eager = !data.position;
  const primary = blockLinkUrl(data);
  const secondary = blockLinkUrl({ url: data.second_url, url__type: data.second_url__type });
  const products = Array.from(byId.values()).slice(0, 2);

  return (
    <div className="container">
      <div className="maysan-hero">
        <div className="maysan-hero__copy">
          {text(data.eyebrow) && <p className="maysan-hero__eyebrow">{text(data.eyebrow)}</p>}
          {title && <h2 className="maysan-hero__title">{title}</h2>}
          {text(data.description) && <p className="maysan-hero__desc">{text(data.description)}</p>}
          <div className="maysan-hero__actions">
            {primary && text(data.button_text) && (
              <Link to={primary} className="maysan-btn">
                {text(data.button_text)}
              </Link>
            )}
            {secondary && text(data.second_button_text) && (
              <Link to={secondary} className="maysan-btn maysan-btn--ghost">
                {text(data.second_button_text)}
              </Link>
            )}
          </div>
          {text(data.rating_text) && (
            <p className="maysan-hero__rating">
              <span className="maysan-hero__stars" aria-hidden="true">
                ★★★★★
              </span>
              {text(data.rating_text)}
            </p>
          )}
        </div>
        <div className="maysan-hero__media">
          {video && isVideoFile(video) ? (
            <video
              className="maysan-hero__video"
              src={video}
              poster={image ? getCdnImageUrl(image, { width: 1080 }) : undefined}
              autoPlay
              muted
              loop
              playsInline
              preload={eager ? 'auto' : 'none'}
              aria-hidden="true"
            />
          ) : (
            image && (
              <BlockImage
                src={image}
                alt={title}
                sizes="(min-width: 1024px) 50vw, 100vw"
                eager={eager}
                className="maysan-hero__img"
                width={1080}
                height={1200}
              />
            )
          )}
          {products.length > 0 && (
            <div className="maysan-hero__floats">
              {products.map((product) => (
                <MiniProduct key={product.id} product={product} className="maysan-hero__float" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
