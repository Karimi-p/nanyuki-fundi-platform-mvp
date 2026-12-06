import { expect, test } from "@playwright/test";

const WIDTHS = [320, 360, 390, 768, 1280];
const PAGES = ["/en", "/sw", "/en/services/internet-tv-setup", "/sw/book", "/en/join", "/ops"];

for (const width of WIDTHS) {
  test(`no horizontal overflow at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of PAGES) {
      await page.goto(path);
      const overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        const wide = [...document.querySelectorAll<HTMLElement>("body *")]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && (r.right > doc.clientWidth + 1 || r.left < -1) && !el.closest(".hp");
          })
          .slice(0, 5)
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 80));
        return { scroll: doc.scrollWidth, client: doc.clientWidth, wide };
      });
      expect(overflow.wide, `${path} at ${width}px`).toEqual([]);
      expect(overflow.scroll, `${path} at ${width}px`).toBeLessThanOrEqual(overflow.client);
      if (process.env.SCREENSHOTS) {
        await page.screenshot({
          path: `${process.env.SCREENSHOTS}/${width}${path.replaceAll("/", "_")}.png`,
          fullPage: true,
        });
      }
    }
    void info;
  });
}
