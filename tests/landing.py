"""Exercise the standalone landing page and both roles online or offline."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright, expect

url = os.environ.get("SITE_URL") or (Path(__file__).resolve().parents[1] / "index.html").as_uri()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
    for width in (390, 1440):
        tab = browser.new_page(viewport={"width": width, "height": 900}, reduced_motion="reduce")
        errors = []
        tab.on("pageerror", lambda exc: errors.append(str(exc)))
        tab.set_default_timeout(4500)
        tab.goto(url)
        def click(name, role="button"):
            tab.get_by_role(role, name=name, exact=True).first.click()

        def screen(n):
            expect(tab.locator("#board")).to_be_visible()
            expect(tab.locator("#board")).to_have_attribute("data-page",str(n))
            assert tab.evaluate("document.documentElement.scrollWidth<=innerWidth")
            assert not errors, errors

        def home():
            click("AfiliGo home","link")
            expect(tab.locator("#homepage")).to_be_visible()

        assert tab.evaluate("document.documentElement.scrollWidth<=innerWidth")
        click("I’m a creator","link")
        screen(1)
        for name in ["Continue with Apple","Continue","Instagram","Continue to Instagram",
                     "Allow demo connection","Explore campaigns","Rocco","Apply to promote","Submit application"]:
            click(name)
        screen(33)
        home()
        click("I’m a developer","link")
        screen(42)
        click("Approve")
        home()
        click("Open creator app","link")
        screen(6)
        for name in ["Rocco","Get my link","Create link","+ Sale","Confirm test sale","Developer ledger"]:
            click(name)
        screen(28)
        assert tab.evaluate("s.events[0].pay===15 && s.events[0].cost===18")
        home()
        click("Open developer workspace","link")
        screen(21)
        click("Send test event")
        click("✓ Verify connection")
        screen(22)
        home()
        click("Try the developer workspace","link")
        screen(25)
        home()
        tab.locator("#reward").fill("24")
        tab.locator("#source").select_option(".05")
        expect(tab.locator("#total")).to_have_text("$25.20")
        tab.locator('a[href="#draft"]').click()
        screen(23)
        assert tab.evaluate("s.draft.fee===24 && s.draft.source==='Direct' && s.fee===15")
        tab.go_back()
        expect(tab.locator("#homepage")).to_be_visible()
        click("Preview a sale notification","link")
        screen(15)
        expect(tab.locator("dialog")).to_be_visible()
        click("View notifications")
        assert tab.evaluate("s.events.length===1")
        home()
        click("Explore demo","link")
        screen(32)
        tab.locator("#board").get_by_role("button",name="Developer",exact=True).click()
        screen(25)
        assert not errors, errors
        tab.close()
        print("Passed",width)
    browser.close()
