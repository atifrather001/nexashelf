// Clicks through the launcher on a throwaway Windows PC, for check.yml.
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

spawn(process.argv[2], { detached: true, stdio: 'ignore' }).unref();
let browser;
for (let i = 0; !browser; i++) {
  await new Promise((r) => setTimeout(r, 1000));
  browser = await chromium.connectOverCDP('http://127.0.0.1:9222').catch((e) => { if (i > 30) throw e; });
}
let page;
while (!(page = browser.contexts()[0].pages()[0])) await new Promise((r) => setTimeout(r, 500));
page.setDefaultTimeout(120000);
let bad = 0;
const ok = (what, right) => { console.log(right ? 'ok  ' : 'FAIL', what); if (!right) bad++; };
const card = (id) => page.locator(`.app:has(#act-${id})`);
const shot = async (name) => writeFileSync(`${name}.jpg`, await page.screenshot({ type: 'jpeg', quality: 60 }));

process.on('uncaughtException', async (e) => { console.log(e); await shot('end').catch(() => {}); process.exit(1); });

await page.locator('[data-do=get][data-id=nexapage]').waitFor();
ok('lists 13 apps', (await page.locator('.grid').first().locator('.app').count()) === 13);
ok('Mac-only apps are marked', /Mac only for now/.test(await card('nexaslate').textContent()));

// Every app's logo, in both views.
await page.setViewportSize({ width: 1100, height: 1500 }).catch(() => {});
for (const view of ['grid', 'table']) {
  if (view === 'table') await page.click('#vw');
  const logos = await page.locator('.grid').first().locator('.app > img').evaluateAll((all) => Promise.all(all.map(async (i) => {
    await i.decode().catch(() => {});
    const box = i.getBoundingClientRect();
    return { file: i.src.split('/').pop(), right: i.naturalWidth > 0 && box.width > 20 && box.height > 20 };
  })));
  console.log(logos.map((l) => l.file).join(' '));
  ok(`13 different logos show in the ${view}`, new Set(logos.filter((l) => l.right).map((l) => l.file)).size === 13);
  await shot(view);
}
await page.click('#vw');

// The version before the newest, from the Versions window.
await page.click('[data-do=versions][data-id=nexapage]');
await page.locator('#dlg [data-do=get]').nth(1).click();
await card('nexapage').getByText('Installing').waitFor();
await card('nexapage').getByText('Staying on').waitFor();
ok('an older version installs, and stays', true);
await page.click('[data-do=versions][data-id=nexapage]');
await page.click('[data-do=unpin]');
await page.click('[data-do=all]');
await card('nexapage').getByText('up to date').waitFor();
ok('Update All brings the newest', !/is out/.test(await card('nexapage').textContent()));
await shot('screen');

await page.click('#abt');
await page.click('#self');
await page.waitForFunction(() => !/^(Checking…)?$/.test(document.querySelector('#selfsays').textContent));
console.log(await page.textContent('#selfsays'), '|', await page.textContent('#dlg pre'));
await shot('about');
await page.click('#dlg [data-do=close]');

await page.click('[data-do=open][data-id=nexapage]');
await page.waitForTimeout(12000);
await page.click('[data-do=versions][data-id=nexapage]');
await page.locator('#dlg [data-do=back]').first().click();
await page.click('#dlg [data-do=get]');
await card('nexapage').locator('.err').waitFor();
ok('an open app is left alone', /is open/.test(await card('nexapage').locator('.err').textContent()));
await browser.close();
process.exit(bad ? 1 : 0);
