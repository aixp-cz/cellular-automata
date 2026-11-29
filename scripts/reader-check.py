"""Optional real-Chrome checks for the offline illustrated reading pages."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'evidence'
checks = []

def record(name, **details):
    checks.append(dict(check=name, passed=True, **details))
    print('PASS', name, details or '')

def slider(page, selector, value):
    page.locator(selector).evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));}', str(value))

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True)
    context = browser.new_context(viewport=dict(width=1440, height=1000), locale='cs-CZ', reduced_motion='reduce')
    page = context.new_page()
    errors, requests = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: requests.append(r.url))
    page.goto((ROOT/'index.html').as_uri())
    expect(page.locator('.demo')).to_have_count(6)
    expect(page.locator('article h2')).to_have_count(17)
    expect(page.locator('[data-ring-time]')).to_have_text('0')
    page.wait_for_timeout(1200)
    expect(page.locator('[data-ring-time]')).to_have_text('0')
    record('complete guide, six demonstrations, no autoplay with reduced motion')
    inset = page.locator('#souvislosti')
    assert inset.get_attribute('open') is None
    inset.locator('summary').focus()
    page.keyboard.press('Enter')
    expect(inset.locator('.context-body')).to_be_visible()
    expect(inset).to_contain_text('Jednorozměrný neznamená lineární')
    expect(inset).to_contain_text('Conwayovu hru Life')
    inset.screenshot(path=str(OUT/'reader-background.png'))
    page.keyboard.press('Enter')
    assert inset.get_attribute('open') is None
    record('native background disclosure opens and closes from the keyboard')
    expect(page.locator('#kruh-a-zapis svg')).to_have_count(2)
    expect(page.locator('#kruh-a-zapis .is-lit')).to_have_count(2)
    expect(page.locator('.notation-reading strong')).to_have_text('0 0 1 0 0')
    expect(page.locator('.notation-conclusion')).to_contain_text('levý soused první lampičky je pátá')
    page.locator('#kruh-a-zapis').screenshot(path=str(OUT/'reader-ring-notation.png'))
    record('ring diagram maps the same 00100 state to a row with wraparound neighbors')
    page.evaluate('scrollTo(0,0)')
    page.screenshot(path=str(OUT/'reader-desktop.png'))
    page.locator('[data-step=ring]').click()
    expect(page.locator('[data-ring-state]')).to_have_text('01010')
    page.locator('[name=ring-rule][value="150"]').check()
    page.locator('[data-step=ring]').click()
    expect(page.locator('[data-ring-state]')).to_have_text('01110')
    page.locator('[name=ring-rule][value="90"]').check()
    page.locator('[data-seed="0"]').click()
    expect(page.locator('[data-ring-state]')).to_have_text('10100')
    page.locator('[data-seed="0"]').click()
    page.locator('[data-play=ring]').click()
    expect(page.locator('[data-play=ring]')).to_have_text('Pozastavit animaci')
    page.wait_for_timeout(1150)
    expect(page.locator('[data-ring-time]')).to_have_text('1')
    page.locator('[data-play=ring]').click()
    page.wait_for_timeout(1100)
    expect(page.locator('[data-ring-time]')).to_have_text('1')
    record('synchronous ring evolution, editable seed, rule 90/150, play and pause')
    page.locator('[data-play=ring]').click()
    page.locator('#ukazka-prior').scroll_into_view_if_needed()
    page.wait_for_timeout(200)
    expect(page.locator('[data-play=ring]')).to_have_text('Spustit animaci')
    record('animation stops when its figure leaves the viewport')
    expect(page.locator('[data-triplet-output="90"]')).to_have_text('1')
    expect(page.locator('[data-triplet-output="150"]')).to_have_text('0')
    page.locator('[data-triplet="0"]').click()
    expect(page.locator('[data-triplet-word]')).to_have_text('111')
    expect(page.locator('[data-triplet-index]').nth(0)).to_have_text('7')
    expect(page.locator('[data-triplet-index]').nth(1)).to_have_text('7')
    expect(page.locator('[data-triplet-output="90"]')).to_have_text('0')
    expect(page.locator('[data-triplet-output="150"]')).to_have_text('1')
    record('binary rule decoder distinguishes triplets 110 and 111')
    slider(page,'#compare-time',8)
    expect(page.locator('[data-entropy="16"]')).to_have_text('0')
    expect(page.locator('[data-entropy="17"]')).to_have_text('16')
    record('16 versus 17 cells, exact memory after eight steps')
    page.locator('#witness-bit').check()
    expect(page.locator('[data-past-count]')).to_have_text('1')
    page.locator('#witness-bit').uncheck()
    expect(page.locator('[data-past-count]')).to_have_text('2')
    record('actual exhaustive past selection with one known bit')
    slider(page,'#order-time',5)
    expect(page.locator('[data-order-memory]')).to_have_text('6')
    expect(page.locator('[data-order-size]')).to_have_text('4')
    expect(page.locator('[data-order-mask] .on')).to_have_count(4)
    slider(page,'#order-time',7)
    expect(page.locator('[data-order-memory]')).to_have_text('2')
    expect(page.locator('[data-order-size]')).to_have_text('8')
    slider(page,'#order-time',8)
    expect(page.locator('[data-order-size]')).to_have_text('žádná')
    record('question order grows from four to eight cells and finally vanishes')
    slider(page,'#prior-p',10)
    expect(page.locator('[data-prior-accuracy]')).to_have_text('99,9989 %')
    slider(page,'#prior-p',50)
    expect(page.locator('[data-prior-accuracy]')).to_have_text('50,0000 %')
    page.locator('#prior-p').focus()
    page.keyboard.press('Home')
    expect(page.locator('[data-prior-p]')).to_have_text('0,10')
    record('weighted prior curve and keyboard slider')
    page.locator('#ukazka-triplet').screenshot(path=str(OUT/'reader-rule-decoder.png'))
    page.locator('#ukazka-compare').screenshot(path=str(OUT/'reader-comparison.png'))
    for width in [320,390,680,768,1000,1440]:
        page.set_viewport_size(dict(width=width,height=1000))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
        assert page.locator('#kruh-a-zapis').evaluate('e=>e.scrollWidth<=e.clientWidth+1'), width
        for demo in page.locator('.demo').all():
            assert demo.evaluate('e=>e.scrollWidth<=e.clientWidth+1'), (width,demo.get_attribute('id'))
    record('responsive reading and figures without clipping', widths=[320,390,680,768,1000,1440])
    page.set_viewport_size(dict(width=390,height=844))
    page.evaluate('document.activeElement.blur()')
    page.evaluate('scrollTo(0,0)')
    page.screenshot(path=str(OUT/'reader-mobile.png'))
    page.locator('#ukazka-ring').screenshot(path=str(OUT/'reader-mobile-ring.png'))
    # Fit the tall stacked figure in the viewport when capturing it. A negative
    # element crop can otherwise include the off-screen keyboard skip link.
    page.set_viewport_size(dict(width=390,height=1600))
    page.locator('#kruh-a-zapis').screenshot(path=str(OUT/'reader-mobile-notation.png'))
    for file in ['math','codes','prior','horizon','report','evidence','journal','plan','readme']:
        page.goto((ROOT/(file+'.html')).as_uri())
        expect(page.locator('article')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), file
        assert page.locator('a[href="lab.html"]').count() >= 2
    record('nine readable HTML appendices and return navigation')
    assert not errors, errors
    assert not [r for r in requests if r.startswith(('https:','http:'))]
    record('file protocol, no network requests and no JavaScript errors')
    axe = ROOT/'.qa-tools/node_modules/axe-core/axe.min.js'
    if axe.exists():
        audit = {}
        page.set_viewport_size(dict(width=1440,height=1000))
        for file in ['index','math','codes','prior','horizon','report','evidence','journal','plan','readme']:
            page.goto((ROOT/(file+'.html')).as_uri())
            page.add_script_tag(path=str(axe))
            audit[file] = page.evaluate('''async()=>{
              const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}});
              return {version:axe.version,violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,html:n.html,failureSummary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.length})),passes:r.passes.length};
            }''')
        (OUT/'reader-accessibility.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        assert not {file:r['violations'] for file,r in audit.items() if r['violations']}, audit
        record('WCAG-tagged axe audit of guide and all nine appendices: no violations')
    context.close()
    static = browser.new_context(java_script_enabled=False,viewport=dict(width=390,height=844))
    page = static.new_page()
    page.goto((ROOT/'index.html').as_uri())
    expect(page.locator('article h2')).to_have_count(17)
    expect(page.locator('.demo svg')).to_have_count(4)
    expect(page.locator('.nojs-note')).to_have_count(6)
    expect(page.locator('[data-step=ring]')).to_be_disabled()
    page.locator('#souvislosti summary').click()
    expect(page.locator('#souvislosti .context-body')).to_be_visible()
    expect(page.locator('#kruh-a-zapis svg')).to_have_count(2)
    assert page.locator('a[href="math.html"]').count() > 0
    record('complete text, diagrams, appendix links and clear controls without JavaScript')
    static.close()
    browser.close()

(OUT/'reader-checks.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'{len(checks)} reader checks passed')

