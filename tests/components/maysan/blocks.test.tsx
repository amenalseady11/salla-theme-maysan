import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { listMock, makeProduct } from './mocks';
import {
  Announcement,
  BeforeAfter,
  Branches,
  CategoryTiles,
  Countdown,
  Faq,
  Hero,
  PromoMosaic,
  Routine,
  ShopTheLook,
  SkinFinder,
  TrustBadges,
} from '../../../app/components/maysan';

function withQuery(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

const addItem = vi.fn();

beforeEach(() => {
  listMock.mockReset();
  addItem.mockReset().mockResolvedValue(undefined);
  (window as unknown as { salla: unknown }).salla = { cart: { addItem } };
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Announcement', () => {
  it('shows the message and copies the coupon', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<Announcement data={{ message: 'خصم 15٪', coupon: 'MAYSAN15' }} />);
    expect(screen.getByText('خصم 15٪')).toBeTruthy();
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => expect(screen.getByText('Copied')).toBeTruthy());
    expect(writeText).toHaveBeenCalledWith('MAYSAN15');
  });

  it('renders nothing without a message or a coupon', () => {
    const { container } = render(<Announcement data={{}} />);
    expect(container.innerHTML).toBe('');
  });
});

describe('Hero', () => {
  it('shows the copy, both buttons and the picked products over the photo', async () => {
    listMock.mockResolvedValue({ items: [makeProduct(1), makeProduct(2)], next: null });
    const { container } = withQuery(
      <Hero
        data={{
          title: 'بشرة صافية',
          image: 'https://cdn.salla.sa/hero.jpg',
          button_text: 'تسوّق',
          url: '/offers',
          second_button_text: 'روتينك',
          second_url: '/routine',
          products: [1, 2],
        }}
      />
    );
    expect(screen.getByRole('heading', { name: 'بشرة صافية' })).toBeTruthy();
    expect(screen.getByText('تسوّق').getAttribute('href')).toBe('/offers');
    expect(screen.getByText('روتينك').getAttribute('href')).toBe('/routine');
    await waitFor(() => expect(container.querySelectorAll('.maysan-hero__float')).toHaveLength(2));
    expect(listMock).toHaveBeenCalledWith(expect.objectContaining({ source: 'selected', sourceValue: [1, 2] }));
  });

  it('plays a video file in place of the photo', () => {
    const { container } = withQuery(
      <Hero data={{ title: 'T', image: 'https://cdn.salla.sa/p.jpg', video: 'https://cdn.example.com/v.mp4' }} />
    );
    const video = container.querySelector('video');
    expect(video?.getAttribute('src')).toBe('https://cdn.example.com/v.mp4');
    expect(video?.muted).toBe(true);
  });

  it('does not ask for products when none are picked', () => {
    withQuery(<Hero data={{ title: 'T' }} />);
    expect(listMock).not.toHaveBeenCalled();
  });
});

describe('CategoryTiles and PromoMosaic', () => {
  it('drops tiles without a photo or a name', () => {
    const { container } = render(
      <CategoryTiles
        data={{
          title: 'الأقسام',
          tiles: [
            { image: 'a.jpg', title: 'العطور', url: '/c1' },
            { image: '', title: 'بدون صورة' },
            { image: 'b.jpg', title: 'المكياج' },
          ],
        }}
      />
    );
    expect(container.querySelectorAll('.maysan-tiles__item')).toHaveLength(2);
    expect(screen.getByText('العطور').closest('a')?.getAttribute('href')).toBe('/c1');
  });

  it('lays out up to three banners, the first one large', () => {
    const { container } = render(
      <PromoMosaic data={{ banners: [{ image: 'a.jpg', title: 'A' }, { image: 'b.jpg' }, { image: 'c.jpg' }, { image: 'd.jpg' }] }} />
    );
    expect(container.querySelectorAll('.maysan-mosaic__item')).toHaveLength(3);
    expect(container.querySelector('.maysan-mosaic--3 .maysan-mosaic__item--main')).toBeTruthy();
  });
});

describe('ShopTheLook', () => {
  it('places a numbered point per product and highlights the one pressed', async () => {
    listMock.mockResolvedValue({ items: [makeProduct(4), makeProduct(5)], next: null });
    const { container } = withQuery(
      <ShopTheLook
        data={{
          image: 'look.jpg',
          title: 'الإطلالة',
          spots: [
            { product: 4, x: 20, y: 30 },
            { product: [{ id: 5 }], x: '70', y: 200 },
          ],
        }}
      />
    );
    await waitFor(() => expect(container.querySelectorAll('.maysan-look__spot')).toHaveLength(2));
    const spots = container.querySelectorAll<HTMLButtonElement>('.maysan-look__spot');
    expect(spots[1].style.top).toBe('100%');
    fireEvent.click(spots[1]);
    expect(spots[1].getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelectorAll('.maysan-look__row')[1].className).toContain('is-active');
    expect(listMock).toHaveBeenCalledTimes(1);
  });
});

describe('BeforeAfter', () => {
  it('moves the split with the slider', () => {
    const { container } = render(<BeforeAfter data={{ before_image: 'b.jpg', after_image: 'a.jpg', before_label: 'قبل' }} />);
    const slider = screen.getByRole('slider');
    fireEvent.change(slider, { target: { value: '30' } });
    expect((container.querySelector('.maysan-ba__frame') as HTMLElement).style.getPropertyValue('--split')).toBe('30%');
  });

  it('needs both photos', () => {
    const { container } = render(<BeforeAfter data={{ before_image: 'b.jpg' }} />);
    expect(container.innerHTML).toBe('');
  });
});

describe('Routine', () => {
  it('totals the steps and adds every simple product, one after another', async () => {
    listMock.mockResolvedValue({
      items: [makeProduct(1), makeProduct(2, { is_on_sale: true, sale_price: 15 }), makeProduct(3, { has_options: true })],
      next: null,
    });
    withQuery(
      <Routine
        data={{
          title: 'روتين',
          steps: [
            { title: 'تنظيف', product: 1 },
            { title: 'سيروم', product: 2 },
            { title: 'ترطيب', product: 3 },
          ],
        }}
      />
    );
    await waitFor(() => expect(screen.getByText('55 SAR')).toBeTruthy());
    fireEvent.click(screen.getByText('Add the whole routine'));
    await waitFor(() => expect(screen.getByText('Added. Pick options for the rest')).toBeTruthy());
    expect(addItem.mock.calls.map(([payload]) => payload)).toEqual([
      { id: 1, quantity: 1 },
      { id: 2, quantity: 1 },
    ]);
  });
});

describe('SkinFinder', () => {
  it('shows the advice for the answer picked, and starts over', () => {
    render(
      <SkinFinder
        data={{
          title: 'نوع بشرتك',
          options: [
            { label: 'لامعة', result_title: 'بشرتك دهنية', url: '/oily' },
            { label: 'جافة', result_title: 'بشرتك جافة' },
          ],
        }}
      />
    );
    fireEvent.click(screen.getByText('لامعة'));
    expect(screen.getByText('بشرتك دهنية')).toBeTruthy();
    expect(screen.getByText('See the products').getAttribute('href')).toBe('/oily');
    fireEvent.click(screen.getByText('Start over'));
    expect(screen.getByText('جافة')).toBeTruthy();
  });
});

describe('Countdown', () => {
  it('counts down to the end once in the browser', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-30T20:59:00Z'));
    const { container } = render(<Countdown data={{ title: 'خصم', end_date: '2026-12-31 23:59' }} />);
    const values = () => Array.from(container.querySelectorAll('.maysan-countdown__value')).map((n) => n.textContent);
    expect(values()).toEqual(['01', '00', '00', '00']);
    act(() => {
      vi.advanceTimersByTime(61_000);
    });
    expect(values()).toEqual(['00', '23', '58', '59']);
  });

  it('hides once ended, unless there is an ended line', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-05T00:00:00Z'));
    const { container, rerender } = render(<Countdown data={{ title: 'خصم', end_date: '2026-12-31' }} />);
    expect(container.innerHTML).toBe('');
    rerender(<Countdown data={{ title: 'خصم', end_date: '2026-12-31', ended_text: 'انتهى العرض' }} />);
    expect(screen.getByText('انتهى العرض')).toBeTruthy();
  });

  it('renders nothing for a date it cannot read', () => {
    const { container } = render(<Countdown data={{ title: 'خصم', end_date: 'soon' }} />);
    expect(container.innerHTML).toBe('');
  });
});

describe('Faq, Branches and TrustBadges', () => {
  it('lists answered questions only, the first one open', () => {
    const { container } = render(
      <Faq data={{ items: [{ question: 'س1', answer: 'ج1' }, { question: 'س2' }, { question: 'س3', answer: 'ج3' }] }} />
    );
    const items = container.querySelectorAll('details');
    expect(items).toHaveLength(2);
    expect(items[0].open).toBe(true);
  });

  it('switches branches and only links safe map addresses', () => {
    render(
      <Branches
        data={{
          branches: [
            { name: 'جدة', phone: '055 123', map_url: 'https://maps.app.goo.gl/x' },
            { name: 'الرياض', map_url: 'javascript:alert(1)' },
          ],
        }}
      />
    );
    expect(screen.getByText('Get directions').getAttribute('href')).toBe('https://maps.app.goo.gl/x');
    expect(screen.getByText('055 123').getAttribute('href')).toBe('tel:055123');
    fireEvent.click(screen.getByRole('tab', { name: 'الرياض' }));
    expect(screen.queryByText('Get directions')).toBeNull();
  });

  it('keeps only Salla icon classes', () => {
    const { container } = render(
      <TrustBadges data={{ badges: [{ icon: 'sicon-rotate', title: 'إرجاع' }, { icon: 'x" onclick', title: 'دفع' }] }} />
    );
    const icons = Array.from(container.querySelectorAll('.maysan-trust__icon i')).map((i) => i.className);
    expect(icons).toEqual(['sicon-rotate', 'sicon-star2']);
  });
});
