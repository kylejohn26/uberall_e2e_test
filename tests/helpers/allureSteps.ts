import { attachment, ContentType, step } from 'allure-js-commons';

import type { Page } from '@playwright/test';

function screenshotAttachmentName(title: string): string {
  const safe = title.replace(/[^\w\s-]/g, '').slice(0, 80);
  return `${safe || 'step'} — screenshot`;
}

/**
 * Records an Allure step with a full-page PNG of the current page.
 *
 * Use **after** a block of actions so tests stay linear (no `stepWithScreenshot(..., async () => { ... })` nesting)
 * while the report keeps the same step + screenshot pattern.
 *
 * @example
 * await account.depositAmount();
 * await screenshotStep(page, 'Deposit 100 and confirm success');
 */
export async function screenshotStep(page: Page, title: string): Promise<void> {
  await step(title, async () => {
    const png = await page.screenshot({ fullPage: true });
    await attachment(screenshotAttachmentName(title), Buffer.from(png), ContentType.PNG);
  });
}
