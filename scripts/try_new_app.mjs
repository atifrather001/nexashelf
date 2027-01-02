// The launcher under test was built without NexaPage and Solitaire. Both have to
// show up from the list online, for check.yml.
import { chromium } from 'playwright-core';
import { execSync, spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
let bad = 0;
const ok = (what, right) => { console.log(right ? 'ok  ' : 'FAIL', what); if (!right) bad++; };
const close = async () => { try { execSync('taskkill /F /T /IM nexashelf.exe', { stdio: 'ignore' }); } catch {} await wait(3); };
async function open(env = {}) {
  spawn(process.argv[2], { detached: true, stdio: 'ignore', env: { ...process.env, ...env } }).unref();
  let browser, page;
  for (let i = 0; !browser; i++) {
    await wait(1);
    browser = await chromium.connectOverCDP('http://127.0.0.1:9222').catch((e) => { if (i > 30) throw e; });
  }
  while (!(page = browser.contexts()[0].pages()[0])) await wait(0.5);
  page.setDefaultTimeout(120000);
  await page.locator('#act-nexajot').waitFor();
  await wait(1);
  await page.waitForFunction(() => document.querySelector('#chk').textContent === 'Check for Updates');
  return page;
}
const offline = { HTTPS_PROXY: 'http://127.0.0.1:9' };
const names = (page) => page.locator('.app h3').allTextContents();
const logo = (page, id) => page.locator(`.app:has(#act-${id}) > img`).evaluate(async (i) => { await i.decode().catch(() => {}); return { from: i.src.slice(0, 16), wide: i.naturalWidth }; });

let page = await open(offline);
let shown = await names(page);
ok('it has never heard of NexaPage or Solitaire', shown.length === 14 && !shown.includes('NexaPage') && !shown.includes('Solitaire'));
await close();

page = await open();
shown = await names(page);
console.log(shown.join(', '));
ok('both show up from the list online', shown.length === 16 && shown.includes('NexaPage') && shown.includes('Solitaire'));
for (const id of ['nexapage', 'solitaire']) {
  const { from, wide } = await logo(page, id);
  ok(`${id} has its logo`, from === 'data:image/webp;' && wide > 50);
}
await page.click('[data-do=get][data-id=nexapage]');
await page.locator('.app:has(#act-nexapage)').getByText('up to date').waitFor();
ok('the new app installs', true);
writeFileSync('newapp.jpg', await page.screenshot({ type: 'jpeg', quality: 60 }));
await close();

page = await open(offline);
ok('without internet they are still there', (await names(page)).length === 16 && (await logo(page, 'nexapage')).from === 'data:image/webp;');
await close();
process.exit(bad ? 1 : 0);
