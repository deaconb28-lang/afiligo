"""Exercise the earning guide at phone width and optionally export the comparison card."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    page = browser.new_page(viewport={'width':390, 'height':844}, device_scale_factor=3, reduced_motion='reduce')
    page.goto((Path(__file__).resolve().parents[1] / 'index.html').as_uri())
    page.set_default_timeout(4000)
    page.get_by_role('link',name='Explore demo').click()
    page.wait_for_function('page===32')
    page.evaluate('s.connected=true;go(5)')
    for n in [5,7,12]:
        page.evaluate(f'go({n})')
        page.get_by_role('button',name='How to earn',exact=True).click()
        card = page.locator('dialog .upside')
        assert '10 sales tie' in card.inner_text()
        assert page.evaluate('d.scrollWidth <= d.clientWidth')
        if n == 5 and os.getenv('EXPORT_CARD'):
            page.evaluate("""() => {
              const card=document.querySelector('.upside')
              card.querySelector('small').textContent='AfiliGo   /   Creator guide    •    Example'
              const copy=card.cloneNode(true)
              d.close()
              document.body.replaceChildren(copy)
              copy.style.cssText='width:390px;border-radius:0;margin:0;padding:26px'
            }""")
            page.locator('.upside').screenshot(path=os.environ['EXPORT_CARD'])
            break
        page.get_by_role('button',name='Got it',exact=True).click()
        assert page.evaluate(f'page==={n} && !d.open')
    browser.close()
