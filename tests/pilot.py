"""Rehearse two independent browser sessions against a disposable local server."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess,os,time,urllib.request

base='http://127.0.0.1:8791'
proc=subprocess.Popen(['node','rehearsal.mjs'],cwd=Path(__file__).resolve().parents[1]/'pilot')
try:
    for _ in range(50):
        if proc.poll() is not None: raise RuntimeError('Fixture stopped')
        try:
            urllib.request.urlopen(base+'/pilot').close()
            break
        except OSError: time.sleep(.1)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        def visit(name,width):
            t=browser.new_page(viewport={'width':width,'height':850})
            t.set_default_timeout(4000)
            t.add_init_script(f"sessionStorage.setItem('pilot','{name}')")
            t.goto(base+'/pilot')
            return t
        def click(t,label):t.get_by_role('button',name=label,exact=True).click()
        c=visit('maya',390)
        c.get_by_placeholder('@handle').fill('@maya')
        click(c,'Apply to promote')
        c.get_by_text('Application pending').wait_for()
        dev=visit('owner',1440)
        click(dev,'Approve')
        dev.get_by_text('Instagram · approved').wait_for()
        click(c,'Refresh')
        for label in ['Old reel','New story']:
            c.get_by_placeholder('Post name',exact=False).fill(label)
            click(c,'Create a link for this post')
            c.get_by_role('heading',name=label).wait_for()
        url=c.locator('section').filter(has_text='Old reel').locator('a').get_attribute('href')
        buyer=visit('buyer',390)
        buyer.goto(url)
        click(buyer,'Try test checkout →')
        buyer.wait_for_url(base+'/thanks')
        for page in [dev,c]:
            click(page,'Refresh')
            page.locator('section').filter(has_text='Old reel').get_by_text('1 checkout starts',exact=False).wait_for()
            assert '0 sales' in page.locator('section').filter(has_text='New story').inner_text()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        click(c,'Sign out')
        c.get_by_text('Send code').wait_for()
        browser.close()
        print('Passed cross-account approval, checkout and older post attribution')
finally:
    proc.terminate()
    proc.wait()
