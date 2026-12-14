import { useState, type ReactNode } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { getCdnImageSrcSet, getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { text } from '../../lib/maysan';

/** CDN widths for block photos, so the browser never downloads the original upload. */
export const WIDTHS = [360, 480, 640, 828, 1080, 1280] as const;

/** A merchant photo from Salla's CDN, sized by `sizes`. */
export function BlockImage({
  src,
  alt = '',
  sizes,
  eager = false,
  className,
  width,
  height,
}: {
  src: string;
  alt?: string;
  sizes: string;
  eager?: boolean;
  className?: string;
  width?: number;
  height?: number;
}) {
  return (
    <img
      src={getCdnImageUrl(src, { width: 828 }) ?? src}
      srcSet={getCdnImageSrcSet(src, [...WIDTHS])}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className={className}
    />
  );
}

/** The small label, title and line of text most Maysan blocks open with. */
export function SectionHead({
  eyebrow,
  title,
  subtitle,
  center = true,
  children,
}: {
  eyebrow?: unknown;
  title?: unknown;
  subtitle?: unknown;
  center?: boolean;
  children?: ReactNode;
}) {
  const e = text(eyebrow);
  const t = text(title);
  const s = text(subtitle);
  if (!e && !t && !s && !children) return null;
  return (
    <div className={`maysan-head${center ? ' maysan-head--center' : ''}`}>
      {e && <p className="maysan-head__eyebrow">{e}</p>}
      {t && <h2 className="maysan-head__title">{t}</h2>}
      {s && <p className="maysan-head__subtitle">{s}</p>}
      {children}
    </div>
  );
}

/** A link when there is somewhere to go, otherwise plain content. */
export function MaybeLink({
  to,
  className,
  children,
  label,
}: {
  to?: string;
  className?: string;
  children: ReactNode;
  label?: string;
}) {
  if (!to) return <div className={className}>{children}</div>;
  return (
    <Link to={to} className={className} aria-label={label}>
      {children}
    </Link>
  );
}

/** The price a shopper pays now, and the one it replaces when on sale. */
export function productPrices(product: Product): { now: number | string; was: number | string | null } {
  const sale = product.is_on_sale && product.sale_price ? product.sale_price : null;
  return sale ? { now: sale, was: product.regular_price ?? product.price } : { now: product.price, was: null };
}

/** Whether one tap can add the product: it is in stock and needs no options. */
export const quickAddable = (product: Product): boolean =>
  product.is_available !== false && product.status !== 'out' && product.status !== 'out-and-notify' && !product.has_options;

/** Adds one of a product to the cart through the Salla SDK. */
export async function addToCart(product: Product): Promise<void> {
  await window.salla?.cart.addItem({ id: product.id, quantity: 1 });
}

/** A compact product row: photo, name, price and a quick add button. */
export function MiniProduct({ product, className = '' }: { product: Product; className?: string }) {
  const { t } = useTranslation();
  const { format } = useMoney();
  const [busy, setBusy] = useState(false);
  const { now, was } = productPrices(product);
  const image = text(product.image?.url);
  const canAdd = quickAddable(product);

  const add = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await addToCart(product);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`maysan-mini ${className}`}>
      <Link to={product.url} className="maysan-mini__media" aria-label={product.name}>
        {image ? (
          <img src={getCdnImageUrl(image, { width: 240 }) ?? image} alt={product.image?.alt || product.name} loading="lazy" decoding="async" />
        ) : (
          <span className="maysan-mini__placeholder" aria-hidden="true" />
        )}
      </Link>
      <div className="maysan-mini__body">
        <Link to={product.url} className="maysan-mini__name">
          {product.name}
        </Link>
        <p className="maysan-mini__price">
          <span>{format(now)}</span>
          {was !== null && <del>{format(was)}</del>}
        </p>
      </div>
      {canAdd ? (
        <button
          type="button"
          className="maysan-mini__add"
          onClick={add}
          disabled={busy}
          aria-busy={busy}
          aria-label={`${t('blocks.maysan.add_to_cart', 'Add to cart')}: ${product.name}`}
        >
          <i className="sicon-shopping-bag" aria-hidden="true" />
        </button>
      ) : (
        <Link to={product.url} className="maysan-mini__add" aria-label={`${t('blocks.maysan.choose_options', 'Choose options')}: ${product.name}`}>
          <i className="sicon-arrow-left" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
