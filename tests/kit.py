"""Check the rate, earnings comparison and both scripts for every campaign."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
    page.set_default_timeout(3000)
    page.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri())
    page.get_by_role('link',name='Explore demo').click()
    page.wait_for_function('page===32')
    def click(name):
        page.get_by_role('button',name=name,exact=True).first.click()
    for i,rate in enumerate([15,20,12,18]):
        page.evaluate(f's.connected=true;app={i};go(7)')
        click('Scripts & earnings calculator')
        slider=page.get_by_role('slider')
        slider.focus()
        slider.press('Home')
        assert '0 sales · $0.00' in page.locator('dialog').inner_text()
        slider.press('End')
        assert f'100 sales · ${rate*100}.00' in page.locator('dialog').inner_text()
        click('Another script')
        assert '2 of 2' in page.locator('dialog').inner_text()
        assert page.evaluate('d.scrollWidth<=d.clientWidth')
        click('Use opening in caption')
        assert page.evaluate('page===12 && s.caption.includes(filmScripts[app][1][0])')
    browser.close()
    print('Passed 4 creator kits at phone width')
