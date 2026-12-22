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
    for n in range(1, 49):
        go(n)
        t.wait_for_function("document.querySelector('#board').innerText.length>0")
        assert t.evaluate('page') == n
    print(err)
    go(1)
    for x in ['Continue with Apple', 'Continue', 'Instagram', 'Continue to Instagram', 'Allow demo connection', 'Explore campaigns', 'Continue as Affiliate', 'Rocco', 'Get my link', 'Create link', 'View my links', 'Developer', 'New campaign']:
        click(x)
    t.get_by_label('Commission', exact=True).fill('21')
    t.get_by_label('Campaign budget').fill('500')
    for x in ['Launch campaign', 'Launch demo campaign', 'Creator', '+ Sale', 'Confirm test sale', 'Developer ledger']:
        click(x)
    assert t.evaluate('s.spent===25.2&&s.sales===1&&s.pending===336')
    go(26)
    click('Pause or resume')
    assert not t.evaluate('s.live')
    click('Pause or resume')
    go(17)
    click('Cash out')
    click('Confirm transfer')
    click('Done')
    assert t.evaluate('s.bal') == 0
    t.emulate_media(reduced_motion='reduce')
    go(29)
    click('ChatGPT')
    click('Connect')
    assert t.evaluate('page') == 31
    t.get_by_label('Ask AfiliGo').fill('What is my budget?')
    click('Send')
    t.locator('dialog .lime').click()
    assert t.evaluate('page') == 22
    go(30)
    click('Approve & launch')
    click('Launch demo campaign')
    assert t.evaluate('s.cap') == 500
    go(2)
    click('Education')
    click('Fitness')
    assert t.evaluate('s.interests.includes(1)') and (not err)
    print('ok')
    assert not err, err
    br.close()
