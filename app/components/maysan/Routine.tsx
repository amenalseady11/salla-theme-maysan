import { memo, useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { firstId, num, text } from '../../lib/maysan';
import { useSelectedProducts } from '../../hooks/useSelectedProducts';
import { MiniProduct, SectionHead, addToCart, productPrices, quickAddable } from './shared';

export interface RoutineStep {
  title?: string;
  text?: string;
  product?: unknown;
}

export interface RoutineData {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  steps?: RoutineStep[];
  [key: string]: unknown;
}

type Status = 'idle' | 'busy' | 'done' | 'partial';

/**
 * `home.maysan-routine`: a care routine in up to four steps, one product each,
 * with the routine's total and one button that adds every step to the cart.
 * Products with options can't be added without a choice, so they are left for
 * the shopper to open.
 */
export const Routine = memo(function Routine({ data }: { data: RoutineData }) {
  const { t } = useTranslation();
  const { format } = useMoney();
  const [status, setStatus] = useState<Status>('idle');
  const steps = (data.steps ?? []).filter((s) => text(s.title)).slice(0, 4);
  const { byId } = useSelectedProducts(steps.map((s) => s.product));
  if (!steps.length) return null;

  const products = steps
    .map((s) => byId.get(firstId(s.product) ?? -1))
    .filter((p): p is Product => Boolean(p));
  const addable = products.filter(quickAddable);
  const total = products.reduce((sum, p) => sum + num(productPrices(p).now), 0);

  const addAll = async () => {
    if (status === 'busy' || !addable.length) return;
    setStatus('busy');
    try {
      // One at a time: the SDK keeps one cart, and parallel adds race to create it.
      for (const product of addable) await addToCart(product);
      setStatus(addable.length === products.length ? 'done' : 'partial');
    } catch {
      setStatus('idle');
    }
  };

  const label =
    status === 'busy'
      ? t('blocks.maysan.adding', 'Adding…')
      : status === 'done'
        ? t('blocks.maysan.routine_added', 'Routine added to your cart')
        : status === 'partial'
          ? t('blocks.maysan.routine_partial', 'Added. Pick options for the rest')
          : t('blocks.maysan.add_routine', 'Add the whole routine');

  return (
    <div className="container">
      <SectionHead eyebrow={data.eyebrow} title={data.title} subtitle={data.subtitle} />
      <ol className={`maysan-routine maysan-routine--${steps.length}`}>
        {steps.map((step, index) => {
          const product = byId.get(firstId(step.product) ?? -1);
          return (
            <li key={index} className="maysan-routine__step">
              <span className="maysan-routine__num">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="maysan-routine__title">{text(step.title)}</h3>
              {text(step.text) && <p className="maysan-routine__text">{text(step.text)}</p>}
              {product && <MiniProduct product={product} />}
            </li>
          );
        })}
      </ol>
      {products.length > 1 && (
        <div className="maysan-routine__bar">
          <p className="maysan-routine__total">
            {t('blocks.maysan.routine_total', 'Routine total')} <strong>{format(total)}</strong>
          </p>
          <button
            type="button"
            className="maysan-btn"
            onClick={addAll}
            disabled={status === 'busy' || !addable.length}
            aria-live="polite"
          >
            {label}
          </button>
        </div>
      )}
    </div>
  );
});
