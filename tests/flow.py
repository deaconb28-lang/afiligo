import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
    t = br.new_page(viewport={'width': 1280, 'height': 850})
    err = []
    t.on('pageerror', lambda e: err.append(str(e)))
    t.goto((Path(__file__).resolve().parents[1] / 'index.html').as_uri())
    t.set_default_timeout(8000)
    t.emulate_media(reduced_motion='reduce')

    def click(n):
        t.get_by_role('button', name=n, exact=True).first.click()

    def go(n):
        t.select_option('#jump', str(n))
    t.evaluate('s.connected=true;go(34)')
    click('Submit for review')
    t.locator('dialog input[type=checkbox]').check()
    click('$10 per approved video')
    print(t.evaluate('[page,reserve(),free()]'))
    go(42)
    click('Request changes')
    print(t.locator('dialog').inner_text())
    t.locator('dialog .lime').first.click()
    assert t.evaluate('reserve()===12&&free()===3480')
    go(38)
    t.evaluate('workDetail(0)')
    click('Resubmit')
    go(42)
    click('Approve & pay $10.00')
    print(t.evaluate('[s.spent,s.pending,reserve()]'))
    go(17)
    click('Events')
    click('Advance 30 days & clear eligible rewards')
    assert t.evaluate('s.bal===850&&s.pending===0')
    go(34)
    with t.expect_download(timeout=20000) as download:
        click('Preview & export')
        click('Download video')
    assert download.value.path().stat().st_size > 0
    assert not err, err
    br.close()
