import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { preview } from 'vite';

const { chromium } = createRequire(import.meta.url)('playwright-core');
const output = 'versus-browser-evidence';
await mkdir(output, { recursive: true });

async function serve(outDir) {
  const app = await preview({
    configFile: false,
    logLevel: 'error',
    build: { outDir },
    preview: { host: '127.0.0.1', port: 0 },
  });
  const server = app.httpServer;
  const origin = 'http://127.0.0.1:' + server.address().port;
  return { origin, close: () => new Promise(resolve => server.close(resolve)) };
}

async function checkSprites(page) {
  const fighters = page.locator('.arena-combatant');
  assert.equal(await fighters.count(), 2);
  for (const fighter of await fighters.all()) {
    const source = await fighter.evaluate(element => {
      const pose = element.querySelector('img');
      if (pose) return pose.currentSrc || pose.src;
      const frame = element.querySelector('.arena-sprite-frame');
      const background = frame && getComputedStyle(frame).backgroundImage;
      return background?.match(/^url\(["']?([^"')]+)["']?\)$/)?.[1];
    });
    assert.ok(source, 'Each fighter needs a drawable pose or atlas');
    const decoded = await page.evaluate(async src => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return image.naturalWidth > 0 && image.naturalHeight > 0;
    }, source);
    assert.equal(decoded, true);
  }
}

const manager = await serve('dist');
const standalone = await serve('dist-combat');
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  for (const mobile of [false, true]) {
    const label = mobile ? 'mobile' : 'desktop';
    const context = await browser.newContext(
      mobile
        ? { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } }
        : { viewport: { width: 1440, height: 960 } },
    );
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
    });
    const capture = name => page.screenshot({ path: join(output, label + '-' + name + '.png') });
    const activate = async element => {
      if (mobile) await element.tap();
      else {
        await element.focus();
        await page.keyboard.press('Enter');
      }
    };
    try {
      if (mobile) {
        await page.goto(manager.origin);
        await activate(page.getByRole('link', { name: 'Infernal Versus · Fighting game' }));
        await page.waitForURL(manager.origin + '/combat.html');
      } else {
        await page.goto(standalone.origin);
      }
      const versus = page.locator('[data-iv-action="versus"]');
      await versus.waitFor({ state: 'visible' });
      await capture('home');
      await activate(versus);
      const confirm = page.locator('[data-iv-action="confirm-fighters"]');
      await confirm.waitFor({ state: 'visible' });
      assert.equal(await page.locator('[data-iv-action="start-fight"]').count(), 0);
      if (!mobile) {
        await page.getByLabel('Rechercher', { exact: true }).fill('Melissa');
        await activate(page.locator('[data-fighter-id="hz_melissa"]'));
        await page.getByRole('combobox', { name: /Tenue de Melissa/ }).selectOption('hz_melissa-model-s1-base');
      }
      await capture('fighters');
      await activate(confirm);
      const stages = page.locator('[data-stage-id]:not([aria-disabled="true"]):not(:disabled)');
      const stage = stages.nth(1);
      await activate(stage);
      const stageId = await stage.getAttribute('data-stage-id');
      assert.ok(stageId);
      await page.locator('.iv-stage-preview img').evaluate(image => image.decode());
      await capture('stage');
      await activate(page.locator('[data-iv-action="start-fight"]'));
      const fight = page.getByRole('region', { name: /^Live combat:/ });
      await fight.waitFor({ state: 'visible' });
      assert.equal(await fight.getAttribute('data-stage'), stageId);
      await page.waitForFunction(() => document.querySelector('[data-stage][data-phase="running"]'));
      await checkSprites(page);
      if (!mobile) {
        assert.match(await fight.getAttribute('aria-label'), /Melissa versus/);
        const pose = fight.locator('.arena-combatant.is-one img.infernal-individual-pose');
        assert.match(await pose.getAttribute('src'), /\/v10\/characters\/hz_melissa-model-s1-base\.webp$/);
        await fight.focus();
        const before = await fight.locator('.arena-combatant.is-one').getAttribute('data-position');
        await page.keyboard.down('KeyD');
        try {
          await page.waitForFunction(previous => document.querySelector('.arena-combatant.is-one').dataset.position !== previous, before);
        } finally {
          await page.keyboard.up('KeyD');
        }
        assert.equal(await page.evaluate(() => localStorage.getItem('hellbound_hotel_db_state')), null);
      }
      assert.deepEqual(errors, []);
      await capture('fight');
    } catch (error) {
      await capture('failure');
      throw error;
    } finally {
      await context.close();
    }
  }
} finally {
  await browser?.close();
  await Promise.all([manager.close(), standalone.close()]);
}
console.log('Hotel entry, combat-only root, character selection, stage choice and real fight checked on desktop and emulated touch.');
