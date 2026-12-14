import React from 'react';
import { vi } from 'vitest';

/** Shared mocks for the Maysan block tests. */
export const listMock = vi.fn();

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({
    to,
    children,
    className,
    onClick,
    'aria-label': ariaLabel,
  }: {
    to: string;
    children?: React.ReactNode;
    className?: string;
    onClick?: () => void;
    'aria-label'?: string;
  }) => (
    <a href={to} className={className} onClick={onClick} aria-label={ariaLabel}>
      {children}
    </a>
  ),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useMoney', () => ({
  useMoney: () => ({ format: (v: unknown) => `${v} SAR` }),
}));

vi.mock('@salla.sa/twilight-theme-engine/utils/cdn-image', () => ({
  getCdnImageUrl: (url: string) => url,
  getCdnImageSrcSet: () => undefined,
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: {
    queries: {
      list: (params: Record<string, unknown>) => ({
        queryKey: ['products', 'list', params],
        queryFn: () => listMock(params),
      }),
    },
  },
}));

export const makeProduct = (id: number, extra: Record<string, unknown> = {}) => ({
  id,
  name: `Product ${id}`,
  url: `/p${id}`,
  price: id * 10,
  regular_price: id * 10,
  sale_price: null,
  is_on_sale: false,
  is_available: true,
  status: 'sale',
  has_options: false,
  image: { url: `https://cdn.salla.sa/p${id}.jpg`, alt: '' },
  ...extra,
});
