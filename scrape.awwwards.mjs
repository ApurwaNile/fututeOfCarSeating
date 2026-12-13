import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  console.log('Navigating to https://www.awwwards.com/websites/dark/');
  await page.goto('https://www.awwwards.com/websites/dark/', { waitUntil: 'networkidle' });

  // Wait for content to load
  await page.waitForTimeout(3000);

  // Save full page screenshot
  await page.screenshot({ path: 'awwwards-dark-full.png', fullPage: true });
  console.log('Full page screenshot saved: awwwards-dark-full.png');

  // Find site entries
  const possibleSelectors = [
    '.entry', '.card', '.site', '.project', '.item',
    '.website-card', '.dark-layout', '.theme-dark'
  ];

  for (const selector of possibleSelectors) {
    const count = await page.$$eval(selector, els => els.length);
    if (count > 0) {
      console.log(`Found ${count} elements with selector: ${selector}`);
    }
  }

  // Look for images/thumbnail
  const images = await page.$$('img');
  console.log(`Found ${images.length} total images`);

  // Take screenshots of first 3 site cards
  const siteCards = await page.$$('.card, .entry, .project, .item');
  console.log(`\nTotal site cards found: ${siteCards.length}`);

  for (let i = 0; i < Math.min(3, siteCards.length); i++) {
    const card = siteCards[i];
    await card.screenshot({ path: `site-card-${i + 1}.png` });
    console.log(`\nScreenshot saved: site-card-${i + 1}.png`);

    // Get computed styles for the card
    const color = await page.evaluate(el => {
      const computed = window.getComputedStyle(el);
      return {
        backgroundColor: computed.backgroundColor,
        color: computed.color,
        fontFamily: computed.fontFamily,
        fontSize: computed.fontSize,
        lineHeight: computed.lineHeight,
        paddingTop: computed.paddingTop,
        paddingRight: computed.paddingRight,
        paddingBottom: computed.paddingBottom,
        paddingLeft: computed.paddingLeft,
        marginTop: computed.marginTop,
        marginBottom: computed.marginBottom
      };
    }, card);

    console.log(`Card ${i + 1} computed styles:`, color);
  }

  // Look for CSS variables
  const cssVariables = await page.evaluate(() => {
    const vars = {};
    const sheets = document.styleSheets;
    for (const sheet of sheets) {
      try {
        const rules = sheet.cssRules;
        for (const rule of rules) {
          if (rule.type === rule.STYLE_RULE) {
            const selectors = rule.selectorText;
            if (selectors) {
              const matches = rule.style.cssText.match(/--[\w-]+/g);
              if (matches) {
                matches.forEach(m => {
                  vars[m] = rule.style.getPropertyValue(m);
                });
              }
            }
          }
        }
      } catch (e) {}
    }
    return vars;
  });

  console.log('\nCSS Variables found:', cssVariables);

  // Look for color palette info specifically
  const colorPalette = await page.evaluate(() => {
    // Try to find meta tags or any palette info
    const metaColors = Array.from(document.querySelectorAll('meta'))
      .filter(m => m.getAttribute('name') && m.getAttribute('name').toLowerCase().includes('color'))
      .map(m => ({ name: m.getAttribute('name'), content: m.getAttribute('content') }));

    // Try CSS variables in body or html
    const computed = window.getComputedStyle(document.documentElement);
    const rootVars = {};
    for (let i = 0; i < computed.length; i++) {
      const prop = computed[i];
      if (prop.startsWith('--')) {
        rootVars[prop] = computed.getPropertyValue(prop);
      }
    }

    return {
      metaColorTags: metaColors,
      rootCssVariables: rootVars
    };
  });

  console.log('\nColor palette info:', colorPalette);

  // Look for typography info
  const typography = await page.evaluate(() => {
    const paras = document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, div');
    const results = [];
    paras.forEach((el, i) => {
      if (i < 20) { // limit
        const computed = window.getComputedStyle(el);
        results.push({
          tagName: el.tagName,
          text: el.innerText.substring(0, 100),
          fontFamily: computed.fontFamily,
          fontSize: computed.fontSize,
          fontWeight: computed.fontWeight,
          lineHeight: computed.lineHeight,
          color: computed.color
        });
      }
    });
    return results;
  });

  console.log('\nTypography sample:', typography.slice(0, 5));

  await browser.close();
})().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});