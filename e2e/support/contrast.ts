import { type Page } from '@playwright/test';

export interface LowContrastText {
  text: string;
  /** Measured contrast ratio. */
  ratio: number;
  /** Ratio WCAG AA asks for: 4.5, or 3 for large text. */
  required: number;
  element: string;
}

/**
 * Waits for every animation and transition that ends (the infinite spinners never do), so colors
 * are measured at rest and not in the middle of a fade.
 */
export async function waitForAnimations(page: Page) {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter(animation => Number.isFinite(animation.effect?.getComputedTiming().endTime))
        .map(animation => animation.finished.catch(() => undefined)),
    ),
  );
}

/**
 * Lists the visible text whose contrast with its background is below WCAG AA (4.5:1, or 3:1 for
 * large text).
 *
 * axe-core cannot judge text on translucent or layered backgrounds: it reports those nodes as
 * "incomplete" instead of failing them, and that covers most of the header and the cards in dark
 * mode. This audit composites the background colors of each element's ancestors instead. It is an
 * approximation: text on images or gradients is skipped, as are punctuation-only decoration, text
 * hidden from view and disabled controls (WCAG exempts those).
 */
export async function findLowContrastText(page: Page): Promise<LowContrastText[]> {
  return page.evaluate(() => {
    type Rgba = [number, number, number, number];

    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true })!;

    // The canvas turns any CSS color (lab(), oklch(), color-mix() results ...) into sRGB bytes.
    const parse = (css: string): Rgba => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = '#000';
      context.fillStyle = css;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
      return [r, g, b, a / 255];
    };
    const over = (top: Rgba, bottom: Rgba): Rgba => [
      top[0] * top[3] + bottom[0] * (1 - top[3]),
      top[1] * top[3] + bottom[1] * (1 - top[3]),
      top[2] * top[3] + bottom[2] * (1 - top[3]),
      1,
    ];
    const luminance = ([r, g, b]: Rgba) => {
      const channel = (value: number) => {
        const v = value / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };
    const contrast = (a: Rgba, b: Rgba) => {
      const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (lighter + 0.05) / (darker + 0.05);
    };

    /** The color behind an element, or `null` when an image or gradient is involved. */
    const backgroundOf = (element: Element): Rgba | null => {
      const chain: Element[] = [];
      for (let node: Element | null = element; node; node = node.parentElement) chain.push(node);

      let background: Rgba = [255, 255, 255, 1];
      for (const node of chain.reverse()) {
        const style = getComputedStyle(node);
        const isRoot = node === document.body || node === document.documentElement;
        if (style.backgroundImage !== 'none' && !isRoot) return null;
        background = over(parse(style.backgroundColor), background);
      }
      return background;
    };

    const opacityOf = (element: Element) => {
      let opacity = 1;
      for (let node: Element | null = element; node; node = node.parentElement) {
        opacity *= parseFloat(getComputedStyle(node).opacity);
      }
      return opacity;
    };

    const problems: LowContrastText[] = [];
    const checked = new Set<Element>();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

    while (walker.nextNode()) {
      const text = walker.currentNode.textContent?.trim() ?? '';
      const element = walker.currentNode.parentElement;
      if (!element || checked.has(element)) continue;
      checked.add(element);

      // Punctuation-only text (a "|" separator) is decoration.
      if (!/[\p{L}\p{N}]/u.test(text)) continue;
      if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(element.tagName)) continue;
      if (element.closest(':disabled, [aria-disabled="true"]')) continue;

      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      // Zero-size and 1px boxes are visually hidden text (the skip link, screen-reader labels).
      if (box.width <= 1 || box.height <= 1) continue;
      if (style.visibility === 'hidden' || style.display === 'none') continue;

      const background = backgroundOf(element);
      if (!background) continue;

      const color = parse(style.color);
      if (color[3] === 0) continue; // gradient text: no single color to measure
      const foreground = over(
        [color[0], color[1], color[2], color[3] * opacityOf(element)],
        background,
      );

      const size = parseFloat(style.fontSize);
      const isBold = parseInt(style.fontWeight, 10) >= 700;
      const required = size >= 24 || (size >= 18.66 && isBold) ? 3 : 4.5;
      const ratio = contrast(foreground, background);

      if (ratio < required) {
        problems.push({
          text: text.slice(0, 40),
          ratio: Math.round(ratio * 100) / 100,
          required,
          element: `${element.tagName.toLowerCase()}.${element.className.toString().slice(0, 80)}`,
        });
      }
    }

    return problems;
  });
}
