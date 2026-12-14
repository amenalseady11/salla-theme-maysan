import { useQuery } from '@tanstack/react-query';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { isFullProduct, toIds, uniqueIds } from '../lib/maysan';

/**
 * The products a block's pickers name, in one request. A picker the API already
 * filled with a full product is used as is; the rest are fetched together with
 * `source: 'selected'`. Returns a lookup by id, so each block keeps its own order.
 */
export function useSelectedProducts(pickers: unknown[]): {
  byId: Map<number, Product>;
  isLoading: boolean;
} {
  const ready = new Map<number, Product>();
  const wanted: number[] = [];
  for (const picker of pickers) {
    if (isFullProduct(picker)) ready.set(Number(picker.id), picker);
    else wanted.push(...toIds(picker));
  }
  const ids = uniqueIds(wanted.filter((id) => !ready.has(id)));

  const { data, isLoading } = useQuery({
    ...productApi.queries.list({ source: 'selected', sourceValue: ids, perPage: Math.max(ids.length, 1) }),
    enabled: ids.length > 0,
  });

  const byId = new Map(ready);
  for (const item of data?.items ?? []) byId.set(Number(item.id), item);
  return { byId, isLoading: ids.length > 0 && isLoading };
}
