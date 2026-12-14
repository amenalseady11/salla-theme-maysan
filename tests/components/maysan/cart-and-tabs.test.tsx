import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import './mocks';
import { CartDrawer } from '../../../app/components/maysan/CartDrawer';
import { DescriptionTabs } from '../../../app/components/maysan/DescriptionTabs';

vi.mock('../../../app/hooks/useScrollLock', () => ({ useScrollLock: () => {} }));
vi.mock('../../../app/hooks/useDialogFocus', () => ({ useDialogFocus: () => {} }));

const listeners: Record<string, (...args: unknown[]) => void> = {};
const details = vi.fn();

beforeEach(() => {
  for (const key of Object.keys(listeners)) delete listeners[key];
  details.mockReset();
  (window as unknown as { salla: unknown }).salla = {
    cart: { api: { details } },
    url: { get: () => '/cart' },
    event: {
      on: (name: string, cb: (...args: unknown[]) => void) => {
        listeners[name] = cb;
      },
      off: vi.fn(),
    },
  };
});

describe('CartDrawer', () => {
  it('opens with the cart and the free-shipping progress once a product is added', async () => {
    details.mockResolvedValue({
      data: {
        cart: {
          count: 2,
          sub_total: 180,
          free_shipping_bar: { minimum_amount: 200, percent: 90, remaining: 20, has_free_shipping: false },
          items: [{ id: 1, product_name: 'سيروم', quantity: 2, total: 180, url: '/p1' }],
        },
      },
    });
    render(<CartDrawer />);
    expect(document.querySelector('.maysan-drawer')).toBeNull();
    await act(async () => {
      listeners['cart::item.added']?.({}, 1);
    });
    const drawer = document.querySelector('.maysan-drawer');
    expect(drawer?.className).toContain('is-open');
    expect(screen.getByText('سيروم')).toBeTruthy();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('90');
    expect(screen.getByText('View cart and check out').getAttribute('href')).toBe('/cart');
    fireEvent.click(screen.getByText('Keep shopping'));
    expect(drawer?.className).not.toContain('is-open');
  });

  it('shows no bar for a store without free shipping', async () => {
    details.mockResolvedValue({ data: { cart: { items: [], sub_total: 0 } } });
    render(<CartDrawer />);
    await act(async () => {
      listeners['cart::item.added']?.({}, 1);
    });
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});

describe('DescriptionTabs', () => {
  it('shows one panel at a time', () => {
    render(
      <DescriptionTabs
        sections={[
          { title: '', html: '<p>مقدمة</p>' },
          { title: 'المكونات', html: '<p>صبار</p>' },
        ]}
      />
    );
    const tabs = screen.getAllByRole('tab');
    expect(tabs[0].textContent).toBe('Overview');
    expect(screen.getByText('صبار').closest('[role="tabpanel"]')?.hasAttribute('hidden')).toBe(true);
    fireEvent.click(tabs[1]);
    expect(screen.getByText('صبار').closest('[role="tabpanel"]')?.hasAttribute('hidden')).toBe(false);
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
  });
});
