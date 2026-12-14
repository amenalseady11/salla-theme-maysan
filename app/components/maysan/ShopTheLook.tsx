import { memo, useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { firstId, percent, text } from '../../lib/maysan';
import { useSelectedProducts } from '../../hooks/useSelectedProducts';
import { BlockImage, MiniProduct, SectionHead } from './shared';

export interface LookSpot {
  product?: unknown;
  x?: number | string;
  y?: number | string;
}

export interface ShopTheLookData {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  image?: string;
  spots?: LookSpot[];
  [key: string]: unknown;
}

/**
 * `home.maysan-shop-the-look`: one styled photo with numbered points on it. Each
 * point is a product; tapping it highlights that product in the list beside the
 * photo, where it can go straight into the cart. All its products load in one request.
 */
export const ShopTheLook = memo(function ShopTheLook({ data }: { data: ShopTheLookData }) {
  const { t } = useTranslation();
  const [active, setActive] = useState(0);
  const spots = (data.spots ?? []).filter((s) => firstId(s.product) !== null);
  const { byId } = useSelectedProducts(spots.map((s) => s.product));
  const image = text(data.image);
  if (!image) return null;

  const items = spots
    .map((spot) => ({ spot, product: byId.get(firstId(spot.product) ?? -1) }))
    .filter((entry) => entry.product);

  return (
    <div className="container">
      <div className="maysan-look">
        <div className="maysan-look__media">
          <BlockImage src={image} alt={text(data.title)} sizes="(min-width: 1024px) 55vw, 100vw" className="maysan-look__img" width={1080} height={1080} />
          {items.map(({ spot, product }, index) => (
            <button
              key={product!.id}
              type="button"
              className={`maysan-look__spot${index === active ? ' is-active' : ''}`}
              style={{ insetInlineStart: `${percent(spot.x)}%`, top: `${percent(spot.y)}%` }}
              aria-pressed={index === active}
              aria-label={`${t('blocks.maysan.show_product', 'Show product')}: ${product!.name}`}
              onClick={() => setActive(index)}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <div className="maysan-look__side">
          <SectionHead eyebrow={data.eyebrow} title={data.title} subtitle={data.subtitle} center={false} />
          <ol className="maysan-look__list">
            {items.map(({ product }, index) => (
              <li
                key={product!.id}
                className={`maysan-look__row${index === active ? ' is-active' : ''}`}
                onMouseEnter={() => setActive(index)}
              >
                <span className="maysan-look__num" aria-hidden="true">
                  {index + 1}
                </span>
                <MiniProduct product={product!} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
});
