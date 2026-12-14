import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { useScrollLock } from '../../hooks/useScrollLock';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { freeShippingState, num, text, type FreeShippingBar } from '../../lib/maysan';

type Amount = number | string | { amount?: number; formatted?: string } | null | undefined;

interface DrawerItem {
  id: number | string;
  product_name?: string;
  product_image?: string;
  url?: string;
  quantity?: number;
  total?: Amount;
}

export interface DrawerCart {
  items?: DrawerItem[];
  sub_total?: Amount;
  count?: number;
  free_shipping_bar?: FreeShippingBar | null;
}

interface CartApi {
  cart?: { api?: { details?: (id?: null, include?: string[]) => Promise<{ data?: { cart?: DrawerCart } }> } };
  url?: { get?: (key: string) => string | undefined };
  event?: {
    on?: (name: string, cb: (...args: unknown[]) => void) => void;
    off?: (name: string, cb: (...args: unknown[]) => void) => void;
  };
  onReady?: () => Promise<unknown>;
}

const sdk = () => window.salla as unknown as CartApi | undefined;

/** A cart amount as a number, whether the API sent a number or a money object. */
const amountOf = (value: Amount): number =>
  value && typeof value === 'object' ? num(value.amount) : num(value);

/**
 * The cart panel that slides in from the side when a product is added, in place
 * of the small "added" toast (theme setting `maysan_side_cart`). It lists the
 * cart, shows how far the cart is from the store's free shipping, and leads to
 * the cart page to check out.
 */
export function CartDrawer() {
  const { t } = useTranslation();
  const { format } = useMoney();
  const [cart, setCart] = useState<DrawerCart | null>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  useScrollLock(open);
  useDialogFocus(panelRef, open);

  useEffect(() => setMounted(true), []);

  const load = useCallback(async () => {
    try {
      const response = await sdk()?.cart?.api?.details?.(null, ['options']);
      const next = response?.data?.cart;
      if (next) {
        setCart(next);
        setOpen(true);
      }
    } catch {
      // The add itself already succeeded; the SDK shows its own message.
    }
  }, []);

  useEffect(() => {
    let boundTo: CartApi['event'];
    let cancelled = false;
    const onAdded = () => void load();
    const bind = () => {
      const event = sdk()?.event;
      if (boundTo || cancelled || !event?.on) return;
      boundTo = event;
      boundTo.on?.('cart::item.added', onAdded);
    };
    bind();
    document.addEventListener('theme::ready', bind);
    void sdk()?.onReady?.().then(bind);
    return () => {
      cancelled = true;
      document.removeEventListener('theme::ready', bind);
      boundTo?.off?.('cart::item.added', onAdded);
    };
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (!mounted || !cart) return null;

  const items = cart.items ?? [];
  const shipping = freeShippingState(cart.free_shipping_bar);
  const cartUrl = sdk()?.url?.get?.('cart') || '/cart';
  const money = (value: Amount): ReactNode =>
    value && typeof value === 'object' && value.formatted ? value.formatted : format(amountOf(value));

  return createPortal(
    <div className={`maysan-drawer${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}>
      <button
        type="button"
        className="maysan-drawer__overlay"
        tabIndex={-1}
        aria-label={t('blocks.maysan.close', 'Close')}
        onClick={() => setOpen(false)}
      />
      <div
        ref={panelRef}
        className="maysan-drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="maysan-drawer-title"
        tabIndex={-1}
      >
        <div className="maysan-drawer__head">
          <h2 id="maysan-drawer-title">
            {t('blocks.maysan.your_cart', 'Your cart')} <span>({cart.count ?? items.length})</span>
          </h2>
          <button type="button" className="maysan-drawer__close" onClick={() => setOpen(false)} aria-label={t('blocks.maysan.close', 'Close')}>
            <i className="sicon-cancel" aria-hidden="true" />
          </button>
        </div>

        {shipping && (
          <div className="maysan-drawer__shipping">
            <p>
              {shipping.done ? (
                t('blocks.maysan.free_shipping_done', 'Your order ships free')
              ) : (
                <>
                  {t('blocks.maysan.free_shipping_left', 'Add')} <strong>{format(shipping.remaining)}</strong>{' '}
                  {t('blocks.maysan.free_shipping_more', 'more for free shipping')}
                </>
              )}
            </p>
            <span className="maysan-drawer__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(shipping.percent)}>
              <span style={{ width: `${shipping.percent}%` }} />
            </span>
          </div>
        )}

        <ul className="maysan-drawer__items" role="list">
          {items.map((item) => (
            <li key={item.id} className="maysan-drawer__item">
              {text(item.product_image) ? (
                <img src={getCdnImageUrl(text(item.product_image), { width: 160 }) ?? text(item.product_image)} alt="" loading="lazy" />
              ) : (
                <span className="maysan-drawer__thumb" aria-hidden="true" />
              )}
              <div>
                {item.url ? (
                  <Link to={item.url} className="maysan-drawer__name" onClick={() => setOpen(false)}>
                    {item.product_name}
                  </Link>
                ) : (
                  <span className="maysan-drawer__name">{item.product_name}</span>
                )}
                <span className="maysan-drawer__qty">× {item.quantity ?? 1}</span>
              </div>
              <span className="maysan-drawer__price">{money(item.total)}</span>
            </li>
          ))}
        </ul>

        <div className="maysan-drawer__foot">
          <p className="maysan-drawer__subtotal">
            <span>{t('blocks.maysan.subtotal', 'Subtotal')}</span>
            <strong>{money(cart.sub_total)}</strong>
          </p>
          <Link to={cartUrl} className="maysan-btn maysan-btn--block" onClick={() => setOpen(false)}>
            {t('blocks.maysan.checkout', 'View cart and check out')}
          </Link>
          <button type="button" className="maysan-btn maysan-btn--ghost maysan-btn--block" onClick={() => setOpen(false)}>
            {t('blocks.maysan.keep_shopping', 'Keep shopping')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
