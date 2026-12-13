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

  // Examine page body structure
  const bodyHtml = await page.$eval('body', el => el.outerHTML);
  // Save body HTML for analysis
  fs.writeFileSync('body-html.txt', bodyHtml);
  console.log('Body HTML saved to body-html.txt');

  // Find all divs with possible site entry classes
  const allDivs = await page.$$eval('div', els => {
    return els.map((el, i) => ({
      index: i,
      className: el.className,
      id: el.id,
      outerHTML: el.outerHTML.substring(0, 200)
    }));
  });
  
  // Filter divs that might be site entries (have relevant classes)
  const potentialEntries = allDivs.filter(d => 
    /(entry|card|project|item|site|theme|layout|featured)/i.test(d.className)
  );
  console.log(`\nDivs with entry-like classes: ${potentialEntries.length}`);
  potentialEntries.slice(0, 20).forEach((d, i) => console.log(`\nDiv ${i}:`, d));

  // Look for article elements
  const articles = await page.$$eval('article', els => {
    return els.map((el, i) => ({
      index: i,
      className: el.className,
      outerHTML: el.outerHTML.substring(0, 200)
    }));
  });
  console.log(`\nFound ${articles.length} article elements`);
  articles.slice(0, 5).forEach((a, i) => console.log(`\nArticle ${i}:`, a));

  // Look for sections
  const sections = await page.$$eval('section', els => {
    return els.map((el, i) => ({
      index: i,
      className: el.className,
    }));
  });
  console.log(`\nFound ${sections.length} section elements`);

  // Try to find thumbnail images and their parent links
  const thumbLinks = await page.$$eval('a[href*="/website/"], a[href*="awwward"]', els => {
    return els.map((el, i) => ({
      index: i,
      href: el.getAttribute('href'),
      outerHTML: el.outerHTML.substring(0, 300)
    }));
  });
  console.log(`\nFound ${thumbLinks.length} potential website links`);
  thumbLinks.slice(0, 5).forEach((l, i) => console.log(`\nLink ${i}:`, l));

  // Get CSS variables from :root or html
  const cssVars = await page.evaluate(() => {
    const vars = {};
    const computed = window.getComputedStyle(document.documentElement);
    for (let i = 0; i < computed.length; i++) {
      const prop = computed[i];
      if (prop.startsWith('--')) {
        vars[prop] = computed.getPropertyValue(prop);
      }
    }
    return vars;
  });

  console.log('\n\nRoot CSS Variables (key design variables):');
  // Filter to relevant design vars
  const relevant = Object.entries(cssVars).filter(([k]) => 
    /(color|bg|font|pad|margin|border|size|height|width|gutter|radius)/i.test(k)
  ).sort((a, b) => a[0].localeCompare(b[0]));
  relevant.slice(0, 50).forEach(([k, v]) => console.log(`  --${k}: ${v}`));

  // Try to find color palette from the page's design
  const paletteInfo = await page.evaluate(() => {
    // Look for any color palette related content
    const paletteSections = Array.from(document.querySelectorAll('*'))
      .filter(el => {
        const text = (el.innerText || '').toLowerCase();
        return /(palette|color|scheme|primary|secondary|accent)/i.test(text) && 
               el.offsetWidth > 100 && el.offsetHeight > 20;
      });
    
    return {
      paletteSectionCount: paletteSections.length,
      paletteSections: paletteSections.slice(0, 5).map((el, i) => ({
        tag: el.tagName,
        className: el.className,
        innerText: el.innerText.substring(0, 200)
      }))
    };
  });

  console.log('\nPalette info:', paletteInfo);

  // Find h1/h2/h3 headings for typography hierarchy
  const headings = await page.$$eval('h1, h2, h3, h4, h5, h6', els => {
    return els.map((el, i) => ({
      level: el.tagName,
      text: el.innerText.substring(0, 150),
      fontFamily: window.getComputedStyle(el).fontFamily,
      fontSize: window.getComputedStyle(el).fontSize,
      fontWeight: window.getComputedStyle(el).fontWeight,
      lineHeight: window.getComputedStyle(el).lineHeight,
      color: window.getComputedStyle(el).color,
      marginTop: window.getComputedStyle(el).marginTop,
      marginBottom: window.getComputedStyle(el).marginBottom
    }));
  });

  console.log('\nTypography hierarchy (headings):');
  headings.slice(0, 15).forEach((h, i) => {
    console.log(`\n${h.level}: ${h.text}`);
    console.log(`  Font: ${h.fontFamily} ${h.fontSize} ${h.fontWeight}`);
    console.log(`  Line height: ${h.lineHeight}`);
    console.log(`  Color: ${h.color}`);
    console.log(`  Margins: ${h.marginTop} / ${h.marginBottom}`);
  });

  // Find main color usage areas
  const colorAreas = await page.evaluate(() => {
    // Find elements with significant background colors
    const els = Array.from(document.querySelectorAll('*'));
    const coloredEls = els.filter(el => {
      const bg = window.getComputedStyle(el).backgroundColor;
      return bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' && bg !== 'rgb(0, 0, 0)';
    });
    return coloredEls.slice(0, 20).map((el, i) => ({
      tag: el.tagName,
      className: el.className,
      backgroundColor: window.getComputedStyle(el).backgroundColor,
      id: el.id
    }));
  });

  console.log('\nElements with background colors:');
  colorAreas.slice(0, 15).forEach((c, i) => {
    console.log(`\n${c.tagName}.${c.className || ''}: ${c.backgroundColor}`);
  });

  await browser.close();
})().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});