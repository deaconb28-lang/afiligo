"""Exercise AfiliGo Pro in the standalone prototype, optionally also on Expo web."""
from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
targets=[((root/'index.html').as_uri(),False)]
if '--expo' in sys.argv:
    sys.path.insert(0,str(root/'client/tests/e2e'))
    from serve import serve
    targets.append((serve(),True))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    for url,expo in targets:
        page=browser.new_page(viewport={'width':1440,'height':920}, reduced_motion='reduce')
        page.set_default_timeout(9000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url)
        page.get_by_text('Estimate your return →',exact=True).first.click()
        def button(name):
            page.get_by_role('button',name=name,exact=True).last.click()
        expect(page.get_by_text('$320.90',exact=True).first).to_be_visible()
        button('Ongoing · $149')
        expect(page.get_by_text('$270.90',exact=True).first).to_be_visible()
        page.get_by_role('slider',name='Affiliates posting').first.press('Home')
        expect(page.get_by_text('$-149.00',exact=True).first).to_be_visible()
        button('Try Pro in demo')
        button('Activate demo')
        expect(page.get_by_role('button',name='Invite',exact=True)).to_have_count(10)
        button('Invite')
        expect(page.get_by_text('1 / 10 invited',exact=True).first).to_be_visible()
        button('Return to free')
        button('Return to free')
        expect(page.get_by_role('button',name='Try Pro in demo')).to_be_visible()
        assert not errors,errors
        print('Passed Pro',url,flush=True)
        page.close()
    browser.close()
