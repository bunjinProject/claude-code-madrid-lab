const fs = require('fs');
const path = require('path');
const { loadApp, APP_PATH, HTML_PATH } = require('./setup/loadApp');

const STYLE_PATH = path.join(path.dirname(APP_PATH), 'style.css');
const THEME_KEY = 'ops-theme';

function theme(document) {
  return document.documentElement.getAttribute('data-theme');
}

/** The body of the first CSS rule whose selector is exactly `selector`. */
function ruleBody(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.replace(/\/\*[\s\S]*?\*\//g, '').match(new RegExp('(^|\\})\\s*' + escaped + '\\s*\\{([^}]*)\\}'));
  return match ? match[2] : null;
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  delete window.matchMedia;
});

describe('TODO-231 theme toggle', () => {
  test('AC-1: the header toggle switches theme and its label names the theme you will get', async () => {
    const { document } = await loadApp();
    const toggle = document.getElementById('theme-toggle');
    expect(toggle).not.toBeNull();
    expect(document.getElementById('app-header').contains(toggle)).toBe(true);
    expect(toggle.getAttribute('type')).toBe('button');

    expect(theme(document)).toBe('dark');
    expect(toggle.textContent).toMatch(/light/i);

    toggle.click();
    expect(theme(document)).toBe('light');
    expect(toggle.textContent).toMatch(/dark/i);

    toggle.click();
    expect(theme(document)).toBe('dark');
    expect(toggle.textContent).toMatch(/light/i);
  });

  test('AC-2: theme lives in data-theme on <html> and CSS variables; charts follow it; no colours in JS', async () => {
    const { document } = await loadApp();
    expect(document.documentElement.hasAttribute('data-theme')).toBe(true);

    const css = fs.readFileSync(STYLE_PATH, 'utf8');
    const light = ruleBody(css, '[data-theme="light"]');
    const dark = ruleBody(css, '[data-theme="dark"]');
    expect(light).not.toBeNull();
    expect(dark).not.toBeNull();
    for (const name of ['--bar', '--bar-warn', '--chart-label', '--chart-value']) {
      expect(light).toContain(name + ':');
      expect(dark).toContain(name + ':');
    }

    for (const selector of ['.chart-svg .bar', '.chart-svg .bar.warn', '.chart-svg .bar-label', '.chart-svg .bar-value']) {
      expect(ruleBody(css, selector)).toMatch(/fill:\s*var\(--/);
    }

    const js = fs.readFileSync(APP_PATH, 'utf8');
    expect(js).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
  });

  test('AC-3: the choice is saved in localStorage and restored on load', async () => {
    window.localStorage.setItem(THEME_KEY, 'light');
    const { document } = await loadApp();
    expect(theme(document)).toBe('light');

    document.getElementById('theme-toggle').click();
    expect(window.localStorage.getItem(THEME_KEY)).toBe('dark');

    const reloaded = await loadApp();
    expect(theme(reloaded.document)).toBe('dark');
  });

  test('a stored light theme is applied in <head>, before the first paint', () => {
    const head = fs.readFileSync(HTML_PATH, 'utf8').split('</head>')[0];
    const script = head.match(/<script>([\s\S]*?)<\/script>/)[1];
    document.documentElement.setAttribute('data-theme', 'dark');
    window.localStorage.setItem(THEME_KEY, 'light');
    new Function(script)();
    expect(theme(document)).toBe('light');
  });

  test('AC-4: dark by default, ignoring the OS setting and any unknown stored value', async () => {
    window.matchMedia = (query) => ({ matches: query.includes('light'), media: query, addListener() {}, removeListener() {} });
    let { document } = await loadApp();
    expect(theme(document)).toBe('dark');

    window.localStorage.setItem(THEME_KEY, 'purple');
    ({ document } = await loadApp());
    expect(theme(document)).toBe('dark');
  });
});
