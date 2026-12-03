const { loadApp } = require('./setup/loadApp');

const NAMES = ['charts', 'late', 'vendors'];

function expectOnly(document, active) {
  for (const name of NAMES) {
    const tab = document.getElementById('tab-' + name);
    const on = name === active;
    expect(document.getElementById('panel-' + name).hidden).toBe(!on);
    expect(tab.getAttribute('aria-selected')).toBe(String(on));
    expect(tab.getAttribute('tabindex')).toBe(on ? '0' : '-1');
  }
}

function press(element, key) {
  element.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true }));
}

describe('dashboard tabs', () => {
  test('tabs are charts, late deliveries, vendor renewals; the late table is open by default', async () => {
    const { document } = await loadApp();
    const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    expect(tabs.map((t) => t.id)).toEqual(['tab-charts', 'tab-late', 'tab-vendors']);
    expectOnly(document, 'late');
  });

  test('each panel holds its content, rendered even while hidden', async () => {
    const { document } = await loadApp();
    expect(document.querySelectorAll('#panel-charts #chart-on-time rect').length).toBeGreaterThan(0);
    expect(document.querySelectorAll('#panel-charts #chart-tickets rect').length).toBeGreaterThan(0);
    expect(document.querySelectorAll('#panel-late #late-body tr').length).toBeGreaterThan(0);
    expect(document.querySelectorAll('#panel-vendors #vendors-list li').length).toBeGreaterThan(0);
  });

  test('clicking a tab shows only its panel', async () => {
    const { document } = await loadApp();
    for (const name of ['charts', 'vendors', 'late']) {
      document.getElementById('tab-' + name).click();
      expectOnly(document, name);
    }
  });

  test('left and right arrows move between tabs, wrapping around', async () => {
    const { document } = await loadApp();
    press(document.getElementById('tab-late'), 'ArrowRight');
    expectOnly(document, 'vendors');
    expect(document.activeElement.id).toBe('tab-vendors');
    press(document.getElementById('tab-vendors'), 'ArrowRight');
    expectOnly(document, 'charts');
    press(document.getElementById('tab-charts'), 'ArrowLeft');
    expectOnly(document, 'vendors');
  });
});
