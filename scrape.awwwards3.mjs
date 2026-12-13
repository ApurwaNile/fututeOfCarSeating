import { chromium } from 'playwright';
import fs from 'fs';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  console.log('Navigating to https://www.awwwards.com/websites/dark/');
  await page.goto('https://www.awwwards.com/websites/dark/', { waitUntil: 'networkidle' });

  // Wait for content to load
  await page.waitForTimeout(3000);

  // Find all card-site elements (the actual site layout cards)
  const siteCards = await page.$$('.card-site');
  console.log(`\nFound ${siteCards.length} .card-site elements`);
  
  // Take screenshots of top 3 site cards
  for (let i = 0; i < Math.min(3, siteCards.length); i++) {
    const card = siteCards[i];
    await card.screenshot({ path: `top-site-${i + 1}.png` });
    console.log(`\nScreenshot saved: top-site-${i + 1}.png`);
    
    // Get complete computed styles
    const styles = await page.evaluate(el => {
      const computed = window.getComputedStyle(el);
      return {
        // Layout
        display: computed.display,
        position: computed.position,
        width: computed.width,
        minWidth: computed.minWidth,
        maxWidth: computed.maxWidth,
        height: computed.height,
        minHeight: computed.minHeight,
        maxHeight: computed.maxHeight,
        marginTop: computed.marginTop,
        marginRight: computed.marginRight,
        marginBottom: computed.marginBottom,
        marginLeft: computed.marginLeft,
        paddingTop: computed.paddingTop,
        paddingRight: computed.paddingRight,
        paddingBottom: computed.paddingBottom,
        paddingLeft: computed.paddingLeft,
        
        // Background
        backgroundColor: computed.backgroundColor,
        backgroundImage: computed.backgroundImage,
        backgroundSize: computed.backgroundSize,
        backgroundRepeat: computed.backgroundRepeat,
        
        // Border
        border: computed.border,
        borderTopWidth: computed.borderTopWidth,
        borderRightWidth: computed.borderRightWidth,
        borderBottomWidth: computed.borderBottomWidth,
        borderLeftWidth: computed.borderLeftWidth,
        borderRadius: computed.borderRadius,
        
        // Shadow
        boxShadow: computed.boxShadow,
        
        // Overflow
        overflow: computed.overflow
      };
    }, card);
    
    console.log(`Card ${i+1} computed styles:`);
    console.log(`  display: ${styles.display}`);
    console.log(`  width: ${styles.width}`);
    console.log(`  height: ${styles.height}`);
    console.log(`  padding: ${styles.paddingTop} ${styles.paddingRight} ${styles.paddingBottom} ${styles.paddingLeft}`);
    console.log(`  margin: ${styles.marginTop} ${styles.marginRight} ${styles.marginBottom} ${styles.marginLeft}`);
    console.log(`  border: ${styles.border}`);
    console.log(`  border-radius: ${styles.borderRadius}`);
    console.log(`  background: ${styles.backgroundColor}`);
    console.log(`  box-shadow: ${styles.boxShadow}`);
  }

  // Examine card-site info structure
  const infoElements = await page.$$('.card-site__info');
  console.log(`\nFound ${infoElements.length} .card-site__info elements`);
  
  for (let i = 0; i < Math.min(3, infoElements.length); i++) {
    const info = infoElements[i];
    await info.screenshot({ path: `card-info-${i + 1}.png` });
    console.log(`\nScreenshot saved: card-info-${i + 1}.png`);
    
    const styles = await page.evaluate(el => {
      const computed = window.getComputedStyle(el);
      return {
        display: computed.display,
        flexDirection: computed.flexDirection,
        flexWrap: computed.flexWrap,
        justifyContent: computed.justifyContent,
        alignItems: computed.alignItems,
        gap: computed.gap,
        padding: computed.padding,
        margin: computed.margin,
        width: computed.width,
      };
    }, info);
    
    console.log(`Card ${i+1} info computed styles:`);
    console.log(`  display: ${styles.display}`);
    console.log(`  flex-direction: ${styles.flexDirection}`);
    console.log(`  justify-content: ${styles.justifyContent}`);
    console.log(`  align-items: ${styles.alignItems}`);
    console.log(`  gap: ${styles.gap}`);
    console.log(`  padding: ${styles.padding}`);
    console.log(`  width: ${styles.width}`);
  }

  // Examine card-site__left and card-site__right
  const leftElements = await page.$$('.card-site__left');
  const rightElements = await page.$$('.card-site__right');
  
  console.log(`\nFound ${leftElements.length} .card-site__left elements`);
  console.log(`Found ${rightElements.length} .card-site__right elements`);
  
  for (let i = 0; i < Math.min(3, leftElements.length); i++) {
    const left = leftElements[i];
    await left.screenshot({ path: `card-left-${i + 1}.png` });
    const lStyles = await page.evaluate(el => {
      const computed = window.getComputedStyle(el);
      return { width: computed.width, padding: computed.padding, margin: computed.margin };
    }, left);
    console.log(`Card ${i+1} left: width=${lStyles.width}, padding=${lStyles.padding}`);
  }
  
  for (let i = 0; i < Math.min(3, rightElements.length); i++) {
    const right = rightElements[i];
    await right.screenshot({ path: `card-right-${i + 1}.png` });
    const rStyles = await page.evaluate(el => {
      const computed = window.getComputedStyle(el);
      return { width: computed.width, padding: computed.padding };
    }, right);
    console.log(`Card ${i+1} right: width=${rStyles.width}, padding=${rStyles.padding}`);
  }

  // Look at figure-rollover elements
  const figures = await page.$$('.figure-rollover');
  console.log(`\nFound ${figures.length} .figure-rollover elements`);
  
  for (let i = 0; i < Math.min(3, figures.length); i++) {
    const fig = figures[i];
    await fig.screenshot({ path: `figure-${i + 1}.png` });
    const figStyles = await page.evaluate(el => {
      const computed = window.getComputedStyle(el);
      return { width: computed.width, height: computed.height, borderRadius: computed.borderRadius };
    }, fig);
    console.log(`Figure ${i+1}: width=${figStyles.width}, height=${figStyles.height}, border-radius=${figStyles.borderRadius}`);
  }

  // Extract color palette from the CSS variables
  const rootVars = await page.evaluate(() => {
    const computed = window.getComputedStyle(document.documentElement);
    const vars = {};
    for (let i = 0; i < computed.length; i++) {
      const prop = computed[i];
      if (prop.startsWith('--')) {
        vars[prop] = computed.getPropertyValue(prop);
      }
    }
    return vars;
  });
  
  console.log('\n\n=== COMPREHENSIVE COLOR PALETTE ===');
  // Organize colors by category
  const colorCategories = {
    'Primary/Text': ['--color-primary', '--color-text', '--color-link'],
    'Awards': ['--color-awards', '--color-awards-2', '--color-awards-3'],
    'Jobs': ['--color-jobs', '--color-jobs-2', '--color-jobs-3'],
    'Inspire': ['--color-inspire', '--color-inspire-2', '--color-inspire-3'],
    'Learn': ['--color-learn', '--color-learn-2', '--color-learn-3'],
    'Connect': ['--color-connect', '--color-connect-2', '--color-connect-3'],
    'Read': ['--color-read', '--color-read-2', '--color-read-3'],
    'Error/Alert': ['--color-errors', '--color-red', '--color-orange'],
    'Backgrounds': ['--bg-primary', '--bg-secondary', '--bg-white', '--bg-primary-rgb'],
    'Borders': ['--border-gray', '--border-input', '--border-thin'],
  };
  
  for (const [category, vars] of Object.entries(colorCategories)) {
    console.log(`\n${category}:`);
    for (const varName of vars) {
      if (rootVars[varName]) {
        console.log(`  --${varName}: ${rootVars[varName]}`);
      }
    }
  }

  // Typography details
  console.log('\n\n=== TYPOGRAPHY HIERARCHY ===');
  const typography = await page.evaluate(() => {
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    const results = [];
    headings.forEach((el, i) => {
      if (i < 20) {
        const computed = window.getComputedStyle(el);
        results.push({
          level: el.tagName,
          text: el.innerText.substring(0, 80),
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
  
  typography.slice(0, 10).forEach((t, i) => {
    console.log(`\n${t.level}: ${t.text}`);
    console.log(`  Font: ${t.fontFamily} ${t.fontSize} ${t.fontWeight}`);
    console.log(`  Line height: ${t.lineHeight}`);
    console.log(`  Color: ${t.color}`);
  });

  // Spacing variables
  console.log('\n\n=== SPACING VARIABLES ===');
  const spacing = await page.evaluate(() => {
    const computed = window.getComputedStyle(document.documentElement);
    const vars = {};
    for (let i = 0; i < computed.length; i++) {
      const prop = computed[i];
      if (prop.startsWith('--') && 
          (/pad|margin|gutter|gutter|size|width|height|radius|border/i.test(prop) || 
           prop.includes('--gutter') || prop.includes('--pad') || 
           prop.includes('--margin') || prop.includes('--spacing'))) {
        vars[prop] = computed.getPropertyValue(prop);
      }
    }
    return vars;
  });
  
  const relevantSpacing = Object.entries(spacing)
    .filter(([k]) => /pad|margin|gutter|size|width|height|radius|border/i.test(k))
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(0, 30);
  
  relevantSpacing.forEach(([k, v]) => console.log(`  --${k}: ${v}`));

  await browser.close();
})().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});