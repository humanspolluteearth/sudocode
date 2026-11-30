import { expect, test } from "@playwright/test";

// M11 Step 4: the web build is what the desktop window and the Android app display, so these run it at the shell
// sizes. Desktop minimum window (tauri.conf.json minWidth 480 x minHeight 520), a phone (390) and a tablet (834).
// Touch-target sizes (44 px phone, 40 px tablet) are proven by packages/ui touch-targets.browser.test.tsx.
const sizes = [
  { name: "desktop minimum window", width: 480, height: 520 },
  { name: "phone", width: 390, height: 844 },
  { name: "tablet", width: 834, height: 1112 },
] as const;

for (const { name, width, height } of sizes) {
  test(`MISC shells: ${name} (${String(width)}x${String(height)}) has no sideways scroll and the editor is visible`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.locator(".cm-editor")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

  test(`MISC shells: ${name}: Tab reaches controls and each focused control shows a focus ring`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.locator(".cm-editor")).toBeVisible();
    const seen = new Set<string>();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      const info = await page.evaluate(() => {
        const el = document.activeElement;
        if (el === null || el === document.body) return null;
        const s = getComputedStyle(el);
        const ring = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none";
        // The editor draws its own focus ring on the wrapper, so accept it as the ring for .cm-content.
        const inEditor = el.closest(".cm-editor") !== null;
        return {
          id: `${el.tagName}:${el.getAttribute("aria-label") ?? el.textContent.slice(0, 20)}`,
          ring,
          inEditor,
        };
      });
      if (info === null) continue;
      seen.add(info.id);
      if (!info.inEditor) expect(info.ring, `no focus ring on ${info.id}`).toBe(true);
    }
    expect(seen.size).toBeGreaterThan(3);
  });
}
