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

const memberPages = [
  ['home', 'screens/회원/01-홈.html'],
  ['timetable', 'screens/회원/02-수업 시간표.html'],
  ['reservations', 'screens/회원/06-내 예약.html'],
  ['credits', 'screens/회원/07-잔여 횟수.html'],
];
const failures = [];
for (const [name, path] of memberPages) {
  for (const mode of ['desktop', 'mobile']) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
    const file = pathToFileURL(resolve(root, path)).href + '?view=' + mode;
    await page.goto(file, { waitUntil: 'networkidle' });
    await page.screenshot({ path: resolve(out, 'member-' + name + '-' + mode + '.png'), fullPage: true });
    const metrics = await page.evaluate(() => ({
      mode: document.documentElement.dataset.preview,
      viewport: document.documentElement.clientWidth,
      body: Math.round(document.body.getBoundingClientRect().width),
      content: Math.round(document.querySelector('main')?.getBoundingClientRect().width || 0),
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
      text: document.body.innerText.trim().length
    }));
    console.log(name, mode, JSON.stringify(metrics));
    if (metrics.mode !== mode || metrics.text < 40 || metrics.overflow ||
        (mode === 'mobile' && metrics.body > 400) ||
        (mode === 'desktop' && metrics.content < 700)) {
      failures.push(name + '/' + mode + ': ' + JSON.stringify(metrics));
    }
    await page.close();
  }
}
if (failures.length) {
  console.error('회원 화면 검증 실패:', failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log('회원 4개 화면의 PC/모바일 총 8개 렌더링 검증 통과');
}

await browser.close();
console.log('완료: design-preview/captures/ 아래 PC 3장 + 모바일 3장');
