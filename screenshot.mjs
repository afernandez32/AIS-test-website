import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const puppeteer = require('C:/Users/Taty-PC/AppData/Local/Temp/puppeteer-test/node_modules/puppeteer');
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { mkdir } from 'fs/promises';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const url = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] || '';

const screenshotsDir = join(__dirname, 'temporary screenshots');
if (!existsSync(screenshotsDir)) await mkdir(screenshotsDir, { recursive: true });

let n = 1;
while (existsSync(join(screenshotsDir, label ? `screenshot-${n}-${label}.png` : `screenshot-${n}.png`))) n++;
const filename = label ? `screenshot-${n}-${label}.png` : `screenshot-${n}.png`;
const outputPath = join(screenshotsDir, filename);

const browser = await puppeteer.launch({
  executablePath: 'C:/Users/Taty-PC/.cache/puppeteer/chrome/win64-149.0.7827.22/chrome-win64/chrome.exe',
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

const page = await browser.newPage();
const scrollY = process.argv[5] ? parseInt(process.argv[5]) : 0;
await page.setViewport({ width: 1440, height: 900 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
await new Promise(r => setTimeout(r, 1500));
// Force reveal all scroll-animated elements and set counters to final values
await page.evaluate(() => {
  document.querySelectorAll('.rv').forEach(el => el.classList.add('on'));
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    const fmt = el.dataset.fmt || '';
    if(fmt === 'K+') el.textContent = Math.floor(target/1000) + 'K+';
    else el.textContent = target + fmt;
  });
});
await new Promise(r => setTimeout(r, 600));
const fullPage = !process.argv[4] || process.argv[4] !== 'viewport';
if (scrollY) await page.evaluate(y => window.scrollTo(0, y), scrollY);
await page.screenshot({ path: outputPath, fullPage });
console.log(`Screenshot saved: ${outputPath}`);
await browser.close();
