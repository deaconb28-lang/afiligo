"""Navigate every screen and exercise the two-sided approval and commission flow."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    t = br.new_page(viewport={'width': 1280, 'height': 850}, reduced_motion='reduce')
    err = []
    t.on('pageerror', lambda e: err.append(str(e)))
    t.goto((Path(__file__).resolve().parents[1] / 'index.html').as_uri())
    t.set_default_timeout(3500)

    def click(label):
        t.get_by_role('button', name=label, exact=True).first.click()

    def go(n):
        t.select_option('#jump', str(n))

    def verify(expression):
        assert t.evaluate(expression), (expression, err, t.locator('#board').inner_text()[:350])

    t.get_by_role('link',name='Explore demo').click()
    t.wait_for_function('page===32 && !document.getElementById("prototype").hidden')
    verify('page===32 && !activeLink(0)')
    for name in ['Creator','Continue with Apple','Continue','Instagram','Continue to Instagram',
                 'Allow demo connection','Explore campaigns','Rocco','Apply to promote','Submit application']:
        click(name)
    verify("page===33 && s.applications[0].status==='Pending'")
    for n in [8,9]:
        go(n)
        verify('page===7 && !activeLink(0)')
    click('Developer')
    click('Decline')
    click('Confirm decline')
    click('Creator view')
    click('Apply again')
    click('Submit application')
    click('Developer')
    click('Approve')
    click('Creator')
    click('Alerts')
    click('Rocco approved you')
    click('Get my link')
    click('Create link')
    verify('page===9 && !!activeLink(0)')
    click('View my links')
    click('Profile')
    click('Add app')
    click('Rocco')
    click('Public view')
    click('Rocco')
    verify('s.storeHits===87')
    t.locator('dialog .lime').click()
    click('Show notifications')
    verify('s.pending===315 && s.events.length===0')
    click('View notifications')
    click('Sale sound')
    verify('!s.sound')
    click('+ Sale')
    click('Confirm test sale')
    click('Developer ledger')
    verify('s.pending===330 && s.spent===1026 && s.events.length===1')
    click('Events')
    click('Advance 30 days & clear eligible rewards')
    verify('s.pending===0 && s.bal===855')
    go(17)
    for name in ['Cash out','Confirm transfer','Done']:
        click(name)
    verify('s.bal===0')
    t.reload()
    verify('approved(0) && !!activeLink(0) && !s.sound')
    for n in t.evaluate('screens'):
        go(n)
        verify("page==="+str(n)+" && b.innerText.length>0")
    go(41)
    t.get_by_label('Maximum acquisition cost ($)').fill('42')
    t.get_by_label('Recruitment').select_option(label='Direct')
    click('Use recommendation')
    verify('s.draft.fee===40')
    for name in ['Launch campaign','Launch demo campaign','+ Sale','Confirm test sale','Developer ledger']:
        click(name)
    verify('s.spent===42')
    t.evaluate('receipt(s.events[0])')
    click('Simulate verified refund')
    verify('s.spent===0 && s.sales===0 && s.pending===0')
    go(29)
    click('ChatGPT')
    click('Connect')
    verify('page===31')
    click('Reset')
    click('Start again')
    verify('page===32 && !approved(0)')
    assert not err,err
    print('Passed all routes and approval, payout, notification, refund and reset scenarios')
    br.close()
