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
    go(41)
    t.get_by_label('Maximum acquisition cost ($)').fill('42')
    t.get_by_label('Recruitment').select_option(label='Direct')
    click('Use recommendation')
    print(t.evaluate('[page,s.draft.fee,s.draft.amount[0]]'))
    assert t.evaluate('s.draft.fee===40&&s.draft.amount[0]===40')
    click('Launch campaign')
    click('Launch demo campaign')
    click('+ Sale')
    click('Confirm test sale')
    click('Developer ledger')
    assert t.evaluate('s.spent===42')
    t.evaluate('receipt(s.events[0])')
    click('Simulate verified refund')
    assert t.evaluate('s.spent===0&&s.sales===0&&s.pending===315')
    go(23)
    click('Recurring')
    click('Launch campaign')
    click('Launch demo campaign')
    t.evaluate('eventForm(5)')
    click('Confirm event')
    click('Creator earnings')
    go(36)
    click('Simulate renewal')
    assert t.evaluate('s.spent===4.2&&s.sales===1&&s.pending===319')
    go(46)
    click('Test fraud checks')
    click('Self-referral')
    assert t.evaluate('s.blocked===1')
    t.reload()
    assert t.evaluate('s.blocked===1')
    print(err)
    assert not err, err
    br.close()
