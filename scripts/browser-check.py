"""Optional browser QA. Requires an existing Python Playwright + Chrome install.
The actual experiment, numerical tests, build, and viewer need no dependencies.
"""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'evidence'
OUT.mkdir(exist_ok=True)
checks = []

def record(name, **details):
    checks.append({'check': name, 'passed': True, **details})
    print('PASS', name, details or '')

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True)
    context = browser.new_context(viewport={'width': 1440, 'height': 1100}, locale='cs-CZ', reduced_motion='reduce')
    page = context.new_page()
    errors = []
    requests = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda req: requests.append(req.url))
    page.goto((ROOT / 'lab.html').as_uri())
    expect(page.locator('#retained')).to_have_text('16')
    expect(page.locator('#past-count')).to_have_text('2')
    expect(page.locator('#known-bits')).to_have_text('?' * 17)
    record('file:// offline load and complementary pasts')
    page.locator('#witness').check()
    expect(page.locator('#past-count')).to_have_text('1')
    assert '?' not in page.locator('#known-bits').inner_text()
    record('one original bit unlocks the full past')
    page.locator('#witness').uncheck()
    expect(page.locator('#past-count')).to_have_text('2')
    page.locator('[data-preset=forget]').click()
    expect(page.locator('#retained')).to_have_text('0')
    expect(page.locator('#past-count')).to_have_text('65\u00a0536')
    record('power-of-two total erasure')
    page.locator('[data-preset=reversible]').click()
    expect(page.locator('#retained')).to_have_text('16')
    expect(page.locator('#past-count')).to_have_text('1')
    record('rule 150 preserves every input on length 16')
    page.locator('[data-preset=unequal]').click()
    expect(page.locator('#length')).to_have_value('10')
    expect(page.locator('#compute-status')).to_contain_text('hotovo')
    assert ',' in page.locator('#retained').inner_text()
    record('nonlinear fractional ensemble entropy')
    page.locator('[data-preset=hidden]').click()
    expect(page.locator('#retained')).to_have_text('6')
    expect(page.locator('#relation-dimension')).to_have_text('6')
    expect(page.locator('#relation-order')).to_have_text('4')
    expect(page.locator('#relation-caption')).to_contain_text('0 z 120')
    assert page.locator('#anatomy').evaluate('(e) => e.open')
    page.locator('#anatomy').screenshot(path=str(OUT / 'higher-order-memory.png'))
    record('six bits remain with no recoverable pair: minimum order four')
    page.locator('#time').focus()
    page.keyboard.press('ArrowRight')
    page.keyboard.press('ArrowRight')
    expect(page.locator('#retained')).to_have_text('2')
    expect(page.locator('#relation-order')).to_have_text('8')
    record('late memory survives only in questions of order eight')
    page.locator('[data-preset=traffic]').click()
    expect(page.locator('#relation-dimension')).to_have_text('1')
    expect(page.locator('#relation-order')).to_have_text('10')
    record('traffic world preserves exactly one global parity question')
    page.locator('[data-preset=relations]').click()
    expect(page.locator('#past-count')).to_have_text('2')
    expect(page.locator('#relation-dimension')).to_have_text('16')
    expect(page.locator('#relation-order')).to_have_text('2')
    page.locator('#time').focus()
    page.keyboard.press('Home')
    expect(page.locator('#retained')).to_have_text('17')
    expect(page.locator('#past-count')).to_have_text('1')
    page.keyboard.press('ArrowRight')
    expect(page.locator('#retained')).to_have_text('16')
    record('time slider works from the keyboard and handles time zero')
    page.locator('#rule').fill('256')
    page.locator('#rule').press('Tab')
    expect(page.locator('#error')).to_be_visible()
    page.locator('#rule').fill('90')
    page.locator('#rule').press('Tab')
    expect(page.locator('#error')).to_be_hidden()
    record('invalid rule is explained and recoverable')
    rule90 = page.locator('#rule-grid button[data-rule="90"]')
    rule90.focus()
    page.keyboard.press('ArrowRight')
    expect(page.locator('#rule-grid button[data-rule="91"]')).to_be_focused()
    page.keyboard.press('Enter')
    expect(page.locator('#rule')).to_have_value('91')
    expect(page.locator('#length')).to_have_value('10')
    expect(page.locator('#laborator-title')).to_be_focused()
    record('atlas roving focus and keyboard activation')
    page.locator('[data-preset=relations]').click()
    expect(page.locator('#past-count')).to_have_text('2')
    page.screenshot(path=str(OUT / 'desktop-full.png'), full_page=True)
    page.locator('#laborator').screenshot(path=str(OUT / 'laboratory.png'))
    for width in [320, 390, 680, 768, 1000, 1440]:
        page.set_viewport_size({'width': width, 'height': 1000})
        overflow = page.evaluate('document.documentElement.scrollWidth > innerWidth')
        if overflow:
            offenders = page.evaluate('''[...document.querySelectorAll('body *')].filter(e => {
              const r=e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1;
            }).slice(0,30).map(e => ({tag:e.tagName,id:e.id,class:e.className,right:e.getBoundingClientRect().right}))''')
            print('OVERFLOW', width, json.dumps(offenders, ensure_ascii=False))
        assert not overflow, f'Page overflows at {width}px'
        record('responsive page has no horizontal overflow', width=width)
        if width == 390:
            page.screenshot(path=str(OUT / 'mobile-full.png'), full_page=True)
            page.locator('#laborator').screenshot(path=str(OUT / 'mobile-laboratory.png'))
    assert not errors, errors
    assert not [r for r in requests if r.startswith(('http:', 'https:'))], requests
    record('no page errors and no network requests', requests=requests)
    axe_source = ROOT / '.qa-tools/node_modules/axe-core/axe.min.js'
    if axe_source.exists():
        page.add_script_tag(content=axe_source.read_text(encoding='utf-8'))
        audit = page.evaluate('''async () => {
          const r = await axe.run(document, {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}});
          return {version:axe.version,violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,helpUrl:v.helpUrl,nodes:v.nodes.map(n=>({target:n.target,html:n.html,failureSummary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,html:n.html,failureSummary:n.failureSummary,checks:[...n.any,...n.all,...n.none].map(c=>({id:c.id,message:c.message}))}))})),passes:r.passes.length};
        }''')
        (OUT / 'accessibility.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        assert not audit['violations'], audit['violations']
        record('automated WCAG-tagged axe audit found no violations', version=audit['version'], incomplete=[{'id':v['id'],'nodes':len(v['nodes'])} for v in audit['incomplete']])
    context.close()

    # Slow only uncached analysis requests to expose stale-data races reliably.
    delayed = browser.new_context(viewport={'width': 1440, 'height': 1100})
    delayed.add_init_script('''const NativeWorker = window.Worker;
      window.Worker = class extends NativeWorker {
        postMessage(data, ...rest) {
          if (data.kind === 'analyze') setTimeout(() => super.postMessage(data, ...rest), 500);
          else super.postMessage(data, ...rest);
        }
      };''')
    page = delayed.new_page()
    page.goto((ROOT / 'lab.html').as_uri())
    expect(page.locator('#retained')).to_have_text('16')
    page.locator('#rule').fill('37')
    page.locator('#rule').press('Tab')
    assert page.locator('#retained').inner_text() == '—', 'Old scientific readouts remain visible while the world changed'
    page.locator('#time').focus()
    page.keyboard.press('End')
    assert page.locator('#retained').inner_text() == '—', 'Time input repainted a stale analysis'
    expect(page.locator('#compute-status')).to_contain_text('hotovo', timeout=15000)
    assert page.locator('#retained').inner_text() != '—'
    record('uncached world never displays stale numerical results')
    delayed.close()
    browser.close()

(OUT / 'browser-checks.json').write_text(json.dumps(checks, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'{len(checks)} browser checks passed')
