"""Drive the exported site through both roles. Run "npm run build" first."""
import json
import os
import re
import subprocess
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

sys.path.insert(0, str(Path(__file__).parent))
from serve import serve  # noqa: E402

BASE = serve()
ROUTES = ['/demo'] + ['/creator/' + p for p in (
    'welcome interests connect permissions connected discover campaigns app/rocco app/rocco/trust app/rocco/link '
    'app/rocco/assets app/rocco/asset/1 app/rocco/caption links links/form links/form/ready alerts earnings cash-out '
    'receipt profile public settings').split()] + ['/developer/' + p for p in (
    'connect overview campaigns campaigns/plan campaigns/new library applications creators creators/find payouts '
    'funding insights plans settings ai assistant assistant/claude assistant/chatgpt').split()]


class App:
    def __init__(self, browser, width, height=900, **kw):
        self.context = browser.new_context(viewport={'width': width, 'height': height}, **{'reduced_motion': 'reduce', **kw})
        self.t = self.context.new_page()
        self.t.set_default_timeout(6000)
        self.errors = []
        self.t.on('pageerror', lambda e: self.errors.append(str(e)))
        self.t.on('console', lambda m: m.type == 'error' and self.errors.append(m.text[:300]))

    def open(self, path):
        self.t.goto(BASE + path)

    def click(self, *names, role='button'):
        for name in names:
            self.t.get_by_role(role, name=name, exact=True).locator('visible=true').last.click()

    def at(self, path):
        expect(self.t).to_have_url(re.compile(re.escape(BASE + path) + r'(\?.*)?$'))

    @property
    def s(self):
        self.t.wait_for_timeout(120)
        return json.loads(self.t.evaluate("localStorage.getItem('afiligo.state.v2')") or '{}')

    @property
    def book(self):
        """The same totals the app derives, recomputed from saved events in dollars."""
        s = self.s
        o, events = s['opening'], s['events']
        base = o if o and not s['launched'] else {'spent': 0, 'sales': 0}
        now = [e for e in events if e['cycle'] == s['cycle'] and e['status'] != 'Reversed']
        cents = {
            'pending': sum(e['pay'] for e in events if e['status'] in ('Pending', 'Disputed')) + (o['pending'] if o and not o['released'] else 0),
            'bal': sum(e['pay'] for e in events if e['status'] == 'Cleared') + (o['cleared'] + (o['pending'] if o['released'] else 0) if o else 0) - sum(t['amount'] for t in s['transfers']),
            'spent': base['spent'] + sum(e['cost'] for e in now),
        }
        return {'sales': base['sales'] + len(now), **{k: v / 100 for k, v in cents.items()}}

    def fits(self):
        assert self.t.evaluate('document.documentElement.scrollWidth <= innerWidth'), self.t.url

    def done(self):
        assert not self.errors, self.errors
        self.context.close()


def two_sided(browser):
    a = App(browser, 1280, 850)
    a.open('/')
    a.click('Explore demo', role='link')
    a.at('/demo')
    a.click('Creator', role='tab')
    a.click('Continue with Apple', 'Continue', 'Instagram', 'Continue to Instagram', 'Allow demo connection', 'Explore campaigns',
            'Rocco', 'Apply to promote', 'Submit application')
    a.at('/creator/campaigns')
    assert a.s['applications']['0']['status'] == 'Pending'
    a.open('/creator/app/rocco/link')
    expect(a.t.get_by_role('button', name='Create link', exact=True)).to_have_count(0)
    a.click('Developer', role='tab')
    a.at('/developer/applications')
    a.click('Decline', 'Confirm decline', 'Creator view', 'Apply again', 'Submit application')
    a.click('Developer', role='tab')
    a.click('Approve')
    a.click('Creator', role='tab')
    a.click('Alerts', role='tab')
    a.click('Rocco approved you', 'Get my link', 'Create link')
    a.at('/creator/links/rocco-1/ready')
    a.click('View my links')
    a.click('Profile', role='tab')
    a.click('Add app', 'Rocco', 'Public view')
    a.at('/creator/public')
    a.click('Rocco')
    assert a.s['storeHits'] == 87
    a.click('Done', 'Ch-ching!')
    assert a.book['pending'] == 315 and not a.s['events']
    a.click('View notifications', 'Sale sound')
    assert a.s['sound'] is False
    a.click('+ Sale', 'Confirm test sale', 'Developer ledger')
    a.at('/developer/payouts')
    assert (a.book['pending'], a.book['spent'], len(a.s['events'])) == (330, 1026, 1)
    a.click('Events', 'Advance 30 days & clear eligible rewards')
    assert (a.book['pending'], a.book['bal']) == (0, 855)
    a.open('/creator/earnings')
    a.click('Cash out', 'Confirm transfer', 'Done')
    assert a.book['bal'] == 0
    a.t.reload()
    assert a.s['applications']['0']['status'] == 'Approved' and a.s['sound'] is False
    a.open('/developer/campaigns/plan')
    a.t.get_by_label('Maximum acquisition cost ($)').fill('42')
    a.click('Recruitment: Marketplace', 'Direct', 'Use recommendation')
    a.at('/developer/campaigns/new')
    assert a.s['draft']['fee'] == 4000
    a.click('Launch campaign', 'Launch demo campaign', '+ Sale', 'Confirm test sale', 'Developer ledger')
    assert a.book['spent'] == 42
    a.t.get_by_role('button', name=re.compile('Annual subscriber')).locator('visible=true').first.click()
    a.click('Simulate verified refund')
    assert (a.book['spent'], a.book['sales'], a.book['pending']) == (0, 0, 0)
    a.open('/developer/assistant')
    a.click('ChatGPT', 'Connect')
    a.at('/developer/assistant/chatgpt')
    a.click('Reset', 'Start again')
    a.at('/demo')
    assert '0' not in a.s['applications']
    a.done()


def first_sale(browser):
    """The handoff's acceptance path, from an empty workspace, on one phone."""
    a = App(browser, 390, 844)
    a.context.grant_permissions(['clipboard-read', 'clipboard-write'])
    a.open('/demo')
    a.click('Reset', 'Start empty · First sale walkthrough')
    a.click('Developer', role='tab')
    a.at('/developer/connect')
    a.open('/developer/campaigns/new')
    a.t.get_by_label('Commission', exact=True).fill('15')
    a.t.get_by_label('Campaign budget').fill('500')
    a.click('Launch campaign', 'Launch demo campaign')
    a.at('/developer/campaigns')
    a.click('Creator', role='tab')
    a.click('Continue with Apple', 'Continue', 'Instagram', 'Continue to Instagram', 'Allow demo connection', 'Explore campaigns',
            'Rocco', 'Apply to promote', 'Submit application')
    a.open('/creator/app/rocco/link')
    a.at('/creator/app/rocco')
    a.click('Developer', role='tab')
    a.click('Decline', 'Confirm decline')
    a.click('Creator', role='tab')
    a.click('Alerts', role='tab')
    a.click('Rocco application declined', 'Apply again', 'Submit application')
    a.click('Developer', role='tab')
    a.click('Approve')
    a.click('Creator', role='tab')
    a.click('Alerts', role='tab')
    a.click('Rocco approved you', 'Get my link', 'Create link', 'Copy link')
    assert 'afiligo.to/maya/rocco-1' in a.t.evaluate('navigator.clipboard.readText()')
    a.click('View my links')
    a.click('Profile', role='tab')
    a.click('Add app', 'Rocco')
    assert a.s['store'] == [0]
    a.click('+ Sale')
    a.t.get_by_role('button', name='Confirm test sale').dblclick()
    assert a.book == {'sales': 1, 'pending': 15, 'bal': 0, 'spent': 18}, a.book
    a.open('/developer/funding')
    expect(a.t.get_by_text('$482').first).to_be_visible()
    a.click('Test fraud checks', 'Repeat transaction ID')
    assert a.book['sales'] == 1 and a.s['blocked'] == 1
    a.click('Done', 'Events', 'Advance 30 days & clear eligible rewards')
    a.open('/creator/earnings')
    expect(a.t.get_by_test_id('balance')).to_have_text('$15.00')
    a.click('Cash out')
    a.t.get_by_role('button', name='Confirm transfer').dblclick()
    a.at('/creator/receipt')
    expect(a.t.get_by_text('Transfer started')).to_be_visible()
    a.t.wait_for_timeout(200)
    a.open('/creator/earnings')
    expect(a.t.get_by_test_id('balance')).to_have_text('$0.00')
    assert [t['amount'] for t in a.s['transfers']] == [1500]
    a.done()


def fragments(browser):
    """Old prototype addresses still land in the right place."""
    for name, path in {'creator': '/creator/welcome', 'developer': '/developer/connect', 'demo': '/demo', 'alerts': '/creator/alerts',
                       'assistant': '/developer/assistant', 'draft': '/developer/campaigns/new'}.items():
        a = App(browser, 1280)
        a.open('/#' + name)
        a.at(path)
        a.done()
    a = App(browser, 1280)
    a.open('/#fees')
    expect(a.t.get_by_test_id('total')).to_be_in_viewport()
    a.done()


def sync(browser):
    """Account sync against a stand-in for Supabase: nothing is sent before sign-in, and a second device loads the save."""
    rows, calls = {}, []

    def backend(route):
        request = route.request
        cors = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*'}
        if request.method == 'OPTIONS':
            return route.fulfill(status=204, headers=cors)
        calls.append(request.url)
        body = {}
        if '/auth/v1/token' in request.url:
            assert request.post_data_json['email'] == 'maya@example.com'
            user = {'id': '00000000-0000-4000-8000-000000000001', 'email': 'maya@example.com', 'aud': 'authenticated', 'app_metadata': {}, 'user_metadata': {}, 'created_at': '2026-01-01T00:00:00Z'}
            body = {'access_token': 'a.e30.c', 'refresh_token': 'r', 'token_type': 'bearer', 'expires_in': 3600, 'expires_at': 4102444800, 'user': user}
        elif '/rest/v1/app_state' in request.url and request.method == 'POST':
            rows['state'] = request.post_data_json['state']
        elif '/rest/v1/app_state' in request.url:
            body = [{'state': rows['state']}] if rows else []
        route.fulfill(status=200, headers=cors, json=body)

    def device():
        a = App(browser, 390, 844)
        a.context.route('**/*.supabase.co/**', backend)
        a.open('/creator/settings')
        a.click('Account sync')
        return a

    def sign_in(a):
        a.t.get_by_label('Email').fill('maya@example.com')
        a.t.get_by_label('Password').fill('correct horse')
        a.click('Sign in to sync')
        expect(a.t.get_by_text('Sync is on')).to_be_visible()

    one = device()
    one.t.wait_for_timeout(1500)
    assert not calls, calls
    sign_in(one)
    assert rows['state']['handle'] == 'maya'
    one.open('/creator/profile')
    one.click('Edit profile')
    one.t.get_by_label('Handle').fill('mayasync')
    one.click('Save')
    one.t.wait_for_timeout(1800)
    assert rows['state']['handle'] == 'mayasync'

    two = device()
    sign_in(two)
    assert two.s['handle'] == 'mayasync'
    two.t.reload()
    two.click('Account sync', 'Stop syncing on this device')
    expect(two.t.get_by_text('Sync is off')).to_be_visible()
    one.done()
    two.done()


def iphone(browser):
    """Wide windows run creator screens inside an iPhone laid out exactly as iOS lays out the app."""
    a = App(browser, 1440, 900)
    a.open('/creator/discover')
    phone = a.t.get_by_test_id('iphone')
    board = a.t.locator('[data-testid=board]').locator('visible=true').first
    board.wait_for()
    assert board.evaluate('e => [e.offsetWidth, e.offsetHeight]') == [402, 874]
    outer = phone.bounding_box()
    assert outer['y'] > 62 and outer['y'] + outer['height'] < 900, outer

    def inside(locator):
        locator.wait_for()
        a.t.wait_for_timeout(400)
        b = locator.bounding_box()
        assert b['x'] >= outer['x'] - 1 and b['x'] + b['width'] <= outer['x'] + outer['width'] + 1, b
        assert b['y'] >= outer['y'] - 1 and b['y'] + b['height'] <= outer['y'] + outer['height'] + 1, b

    wide = a.t.evaluate("[...document.querySelectorAll('[data-testid=board] [role=button]')].map(e => [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight].join())")
    small = App(browser, 402, 936)
    small.open('/creator/discover')
    small.t.locator('[data-testid=board]').locator('visible=true').first.wait_for()
    expect(small.t.get_by_test_id('iphone')).to_have_count(0)
    narrow = small.t.evaluate("[...document.querySelectorAll('[data-testid=board] [role=button]')].map(e => [e.offsetWidth, e.offsetHeight].join())")
    assert [','.join(v.split(',')[2:]) for v in wide] == narrow
    small.done()

    a.open('/creator/earnings')
    a.click('Cash out')
    inside(a.t.get_by_role('button', name='Confirm transfer'))
    a.t.keyboard.press('Escape')
    a.open('/creator/app/rocco')
    a.click('How to earn')
    inside(a.t.get_by_role('button', name='Got it'))
    a.click('Got it', 'Scripts & earnings calculator')
    # Dragging still follows the pointer although the phone is drawn smaller than full size.
    bar = a.t.get_by_test_id('sales').locator('visible=true')
    inside(bar)
    b = bar.bounding_box()
    a.t.mouse.move(b['x'] + b['width'] * 0.1, b['y'] + b['height'] / 2)
    a.t.mouse.down()
    a.t.mouse.move(b['x'] + b['width'] * 0.5, b['y'] + b['height'] / 2, steps=6)
    a.t.mouse.up()
    count = int(a.t.get_by_text(re.compile(r'^\d+ sales · ')).inner_text().split()[0])
    assert 46 <= count <= 54, count
    a.t.keyboard.press('Escape')
    a.click('Developer', role='tab')
    expect(phone).to_have_count(0)
    a.open('/live')
    expect(phone).to_be_visible()
    a.t.set_viewport_size({'width': 500, 'height': 900})
    a.open('/creator/discover')
    expect(phone).to_be_visible()
    a.fits()
    a.t.set_viewport_size({'width': 430, 'height': 900})
    expect(phone).to_have_count(0)
    # A real phone turned sideways is wide, but never shows a phone inside a phone.
    turned = App(browser, 874, 402, has_touch=True, is_mobile=True, screen={'width': 874, 'height': 402})
    turned.open('/creator/discover')
    turned.t.locator('[data-testid=board]').locator('visible=true').first.wait_for()
    expect(turned.t.get_by_test_id('iphone')).to_have_count(0)
    turned.done()
    a.done()


def market(browser):
    """Two accounts on two devices share one marketplace, through the SQL that ships."""
    server = subprocess.Popen(['node', str(Path(__file__).parents[1] / 'market' / 'server.mjs')], stdout=subprocess.PIPE, text=True)
    try:
        api = 'http://127.0.0.1:' + server.stdout.readline().strip()

        def backend(route):
            r = route.request
            answer = route.fetch(url=api + r.url.split('.supabase.co', 1)[1], timeout=20000)
            route.fulfill(response=answer)

        def person(email, handle, role, width):
            a = App(browser, width, 900, permissions=['clipboard-read', 'clipboard-write'])
            a.context.route('**/*.supabase.co/**', backend)
            a.open('/live')
            a.t.get_by_label('Email').fill(email)
            a.t.get_by_label('Password').fill('correct horse')
            a.click('Create account')
            a.t.get_by_label('Handle').fill(handle)
            a.click('Save profile', role)
            a.fits()
            return a

        def see(a, text):
            expect(a.t.get_by_text(text, exact=True).locator('visible=true').first).to_be_visible(timeout=15000)

        dev = person('dev@example.com', 'rocco_dev', 'Grow my app', 1440)
        dev.click('List an app')
        dev.t.get_by_label('App name').fill('Rocco')
        dev.t.get_by_label('Where links should lead').fill('https://rocco.example/get')
        dev.click('Save · Open to all creators')
        see(dev, 'No one is waiting for review.')

        maya = person('maya@example.com', 'maya', 'Promote apps', 390)
        maya.click('Apply to promote', 'Submit application')
        see(maya, 'Add a short introduction')
        maya.t.get_by_label('How will you share this app?').fill('A demo reel')
        maya.click('Submit application')
        see(maya, 'Waiting for the developer to review.')
        expect(maya.t.get_by_role('button', name='Create link', exact=True)).to_have_count(0)

        see(dev, 'A demo reel')
        dev.click('Decline @maya', 'Confirm decline')
        maya.click('Apply again')
        maya.t.get_by_label('How will you share this app?').fill('A demo reel on budgeting')
        maya.click('Submit application')
        see(dev, 'A demo reel on budgeting')
        dev.click('Approve @maya')
        maya.click('Create link')
        maya.t.get_by_role('button', name='Create link', exact=True).last.click()
        maya.click('Links')
        maya.click('Copy link')
        link = maya.t.evaluate('navigator.clipboard.readText()')
        assert re.fullmatch(re.escape(BASE) + r'/r/[0-9a-f]{10}', link), link

        guest = App(browser, 390)
        guest.context.route('**/*.supabase.co/**', backend)
        guest.context.route('https://rocco.example/**', lambda r: r.fulfill(body='Rocco'))
        guest.t.goto(link)
        guest.t.wait_for_url('https://rocco.example/get')
        guest.done()

        dev.t.reload()
        dev.click('Record a test sale')
        dev.t.get_by_role('button', name='Confirm test sale').dblclick()
        see(dev, '$482')
        dev.fits()
        maya.click('Earnings')
        see(maya, '$15.00 pending')
        assert maya.t.get_by_test_id('available').inner_text() == '$0.00'
        urllib.request.urlopen(api + '/advance')
        expect(maya.t.get_by_test_id('available')).to_have_text('$15.00', timeout=15000)
        maya.click('Cash out', 'Confirm test transfer')
        see(maya, 'Test transfer · ' + maya.t.evaluate("new Date().toLocaleDateString('en-US', {month: 'short', day: 'numeric'})"))
        maya.t.reload()
        maya.click('Earnings')
        see(maya, '$0.00 pending')
        assert maya.t.get_by_test_id('available').inner_text() == '$0.00'
        # Signing in here must never switch on demo sync.
        assert maya.t.evaluate("localStorage.getItem('afiligo.sync')") is None
        shots = os.environ.get('SHOTS')
        if shots:
            maya.t.screenshot(path=shots + '/maya.png')
            maya.click('Discover')
            maya.t.wait_for_timeout(300)
            maya.t.screenshot(path=shots + '/discover.png')
            maya.t.set_viewport_size({'width': 1440, 'height': 900})
            maya.t.wait_for_timeout(500)
            maya.t.screenshot(path=shots + '/framed.png')
            dev.t.screenshot(path=shots + '/dev.png')
            dev.t.set_viewport_size({'width': 390, 'height': 844})
            dev.t.wait_for_timeout(500)
            dev.t.screenshot(path=shots + '/devphone.png')
        # The one refused application is expected to log a failed request.
        maya.errors = [e for e in maya.errors if '400' not in e]
        dev.done()
        maya.done()
    finally:
        server.terminate()


def landing(browser, width):
    a = App(browser, width)
    a.open('/')
    a.fits()
    a.click('I’m a creator', role='link')
    a.at('/creator/welcome')
    a.click('AfiliGo home', role='link')
    a.at('/')
    a.click('Open developer workspace', role='link')
    a.at('/developer/connect')
    a.click('Send test event', 'Verify connection')
    assert a.s['verified'] is True
    a.open('/')
    slider = a.t.get_by_test_id('reward')
    slider.scroll_into_view_if_needed()
    box = slider.bounding_box()
    a.t.mouse.click(box['x'] + 8 + (box['width'] - 16) * 23 / 99, box['y'] + box['height'] / 2)
    a.t.wait_for_timeout(100)
    slider.focus()
    for _ in range(4):  # one pixel can be worth more than a dollar on a phone; the arrow keys are exact
        value = int(slider.get_attribute('aria-valuenow'))
        if value != 24:
            a.t.keyboard.press('ArrowRight' if value < 24 else 'ArrowLeft')
            a.t.wait_for_timeout(60)
    a.click('Creator source', 'My own invitation · 5%')
    expect(a.t.get_by_test_id('total')).to_have_text('$25.20')
    a.click('Try these numbers in a campaign', role='link')
    a.at('/developer/campaigns/new')
    expect(a.t.get_by_label('Commission', exact=True)).to_have_value('24')
    s = a.s
    assert s['draft']['fee'] == 2400 and s['draft']['source'] == 'Direct' and s['config']['fee'] == 1500
    a.t.go_back()
    a.at('/')
    a.t.get_by_role('button', name='When can I cash out?').click()
    expect(a.t.get_by_text('Rocco holds commissions for 30 days')).to_be_visible()
    a.t.get_by_role('link', name='Preview a sale notification').click()
    a.at('/creator/alerts')
    expect(a.t.get_by_role('dialog', name='Ch-ching!')).to_be_visible()
    a.t.keyboard.press('Escape')
    expect(a.t.get_by_role('dialog')).to_have_count(0)
    a.done()


# Controls that run past the window edge, unless they sit in a sideways scroller.
CLIPPED = """() => [...document.querySelectorAll('[role=button],[role=link],[role=tab],input')].filter(e => {
  if (!e.checkVisibility()) return false;
  const r = e.getBoundingClientRect();
  if (!r.width || (r.right <= innerWidth + 1 && r.left >= -1)) return false;
  for (let p = e.parentElement; p; p = p.parentElement) if (getComputedStyle(p).overflowX === 'auto') return false;
  return true;
}).map(e => e.getAttribute('aria-label') || e.innerText)"""


def routes(browser, width):
    """Every route deep-links, shows content, never overflows sideways and logs no errors."""
    a = App(browser, width, 844 if width < 600 else 900)
    for path in ROUTES:
        a.open(path)
        a.t.locator('[data-testid=board]').locator('visible=true').first.wait_for()
        a.fits()
        cut = a.t.evaluate(CLIPPED)
        assert not cut, (path, cut)
        assert len(a.t.locator('body').inner_text()) > 90, path
        assert not a.errors, (path, a.errors)
    a.open('/creator/app/unknown')
    a.open('/nope')
    a.at('/')
    a.done()


def motion(browser):
    """With motion on: the splash plays and leaves, the balance counts up, confetti appears and clears."""
    a = App(browser, 390, 844, reduced_motion='no-preference')
    a.open('/demo')
    a.t.wait_for_timeout(2300)
    a.click('Creator')
    a.click('Sign in')
    a.at('/creator/discover')
    a.click('Earnings', role='tab')
    balance = a.t.get_by_test_id('balance')
    seen = {balance.inner_text() for _ in range(12) if not a.t.wait_for_timeout(35)}
    assert len(seen) > 1, seen
    expect(balance).to_have_text('$525.00')
    before = a.t.locator('div').count()
    a.click('Ch-ching!')
    a.t.wait_for_timeout(250)
    during = a.t.locator('div').count()
    a.t.wait_for_timeout(1800)
    assert during - a.t.locator('div').count() >= 20 and before, 'confetti'
    a.t.keyboard.press('Escape')
    a.done()


def earn_guide(browser):
    """How to earn opens from every place it is offered, shows the zero-sales case and changes nothing."""
    a = App(browser, 390, 844)
    a.open('/demo')
    a.click('Creator', 'Sign in')
    a.at('/creator/discover')
    for path in ('connected', 'app/rocco', 'app/rocco/caption', 'links/form/ready'):
        a.open('/creator/' + path)
        a.click('How to earn')
        for text in ('0 sales  ·  $0', '10 sales tie', 'I earn a commission'):
            expect(a.t.get_by_text(text).last).to_be_visible()
        font = a.t.get_by_role('heading', name='How to earn').evaluate('e => getComputedStyle(e).fontFamily')
        assert 'Tight' in font, font
        a.click('Got it')
        expect(a.t.get_by_text('10 sales tie')).to_have_count(0)
        a.at('/creator/' + path)
    a.done()


def creator_kit(browser):
    """Scripts and calculator use the campaign's rate, handle zero sales, and swap scripts."""
    a = App(browser, 390, 844)
    a.open('/demo')
    a.click('Creator', 'Sign in')
    a.at('/creator/discover')
    for path in ('app/rocco', 'app/rocco/caption', 'links/form/ready'):
        a.open('/creator/' + path)
        a.click('Scripts & earnings calculator')
        rate = 20 if 'form' in path else 15
        expect(a.t.get_by_text(f'10 sales · ${rate * 10}.00', exact=True)).to_be_visible()
        a.t.get_by_test_id('sales').press('Home')
        expect(a.t.get_by_text('0 sales · $0.00', exact=True)).to_be_visible()
        expect(a.t.get_by_text('$150.00 less than a $150 flat UGC fee.')).to_be_visible()
        first = a.t.get_by_text('0–3s').inner_text()
        a.click('Another script')
        assert a.t.get_by_text('0–3s').inner_text() != first
        a.click('Done')
        expect(a.t.get_by_test_id('sales')).to_have_count(0)
    a.done()


JOBS = {
    'two-sided flow': two_sided,
    'landing 1440': lambda b: landing(b, 1440),
    'landing 390': lambda b: landing(b, 390),
    'routes 390': lambda b: routes(b, 390),
    'routes 768': lambda b: routes(b, 768),
    'routes 1440': lambda b: routes(b, 1440),
    'first sale': first_sale,
    'fragments': fragments,
    'account sync': sync,
    'iphone frame': iphone,
    'shared marketplace': market,
    'motion': motion,
    'earn guide': earn_guide,
    'creator kit': creator_kit,
}


def run(name):
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        try:
            JOBS[name](browser)
            return name, None
        except Exception as e:  # report every scenario, then fail once
            import traceback
            return name, traceback.format_exc()[-1800:]
        finally:
            browser.close()


if __name__ == '__main__':
    chosen = [n for n in JOBS if not sys.argv[1:] or any(a in n for a in sys.argv[1:])]
    with ThreadPoolExecutor(3) as pool:
        results = list(pool.map(run, chosen))
    for name, error in results:
        print('FAIL' if error else 'pass', name, error or '')
    sys.exit(any(error for _, error in results))
