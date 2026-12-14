import '@salla.sa/twilight-theme-engine/types';

/** Maysan's own theme settings (twilight.json `settings`). */
declare module '@salla.sa/twilight-theme-engine/types' {
  interface ThemeSettings {
    /** Open the side cart when a product is added, in place of the toast. Default on. */
    maysan_side_cart?: boolean;
    /** Show a product description that has headings as tabs. Default on. */
    maysan_description_tabs?: boolean;
  }
}
