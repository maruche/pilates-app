import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir } from 'node:fs/promises';

const root = process.cwd();
const out = resolve(root, 'design-preview/captures');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
for (const variant of ['a', 'b', 'c']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const file = pathToFileURL(resolve(root, `design-preview/${variant}.html`)).href;
  await page.goto(file, { waitUntil: 'networkidle' });
  await page.screenshot({ path: resolve(out, `${variant}-desktop-1440.png`), fullPage: true });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.reload({ waitUntil: 'networkidle' });
  await page.screenshot({ path: resolve(out, `${variant}-mobile-360.png`), fullPage: true });
  await page.close();
}
await browser.close();
console.log('완료: design-preview/captures/ 아래 PC 3장 + 모바일 3장');
