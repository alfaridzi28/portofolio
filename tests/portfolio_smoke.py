"""Read-only browser regression checks for the public portfolio.

Install with pip install playwright && python -m playwright install chromium webkit.
Run python tests/portfolio_smoke.py [--engine webkit] [--url https://.../].
Uses only public data. Never submits the login form or edits the CMS.
"""

import argparse
import re
import os
from playwright.sync_api import sync_playwright, expect


def check(page, url, engine):
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.set_default_timeout(8000)
    page.goto(url, wait_until="domcontentloaded", timeout=70000)
    loc = page.locator
    expect(loc(".hero")).to_be_visible()
    expect(loc(".toolGrid button").first).to_be_attached()
    page.wait_for_function("document.readyState === 'complete'")
    page.wait_for_timeout(600)

    privacy = loc(".visitChoice")
    if privacy.count():
        privacy.locator(".visitBtns button").first.tap()
        expect(privacy).to_have_count(0)
        print("PASS: decline statistics", flush=True)

    def unlocked():
        expect(loc("dialog[open]")).to_have_count(0)
        assert page.evaluate(
            """[document.body,document.documentElement].every(node=>
          !['hidden','clip'].includes(getComputedStyle(node).overflowY))"""
        ), "Page scroll is locked"

    def swipe():
        start = page.evaluate("scrollY")
        if engine == "chromium":
            session = page.context.new_cdp_session(page)
            try:
                for i in range(10):
                    session.send(
                        "Input.dispatchTouchEvent",
                        {
                            "type": "touchMove" if i else "touchStart",
                            "touchPoints": [{"x": 140, "y": 620 - 30 * i}],
                        },
                    )
                    page.wait_for_timeout(35)
                session.send(
                    "Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}
                )
            finally:
                session.detach()
        else:
            page.keyboard.press("PageDown")
        page.wait_for_function("y => window.scrollY > y + 40", arg=start)
        page.wait_for_timeout(400)

    def dismiss():
        loc("dialog[open] .panelTop button").tap()
        unlocked()

    loc(".showDock .machineLink").tap()
    expect(loc(".pin:visible")).to_have_count(7)
    page.wait_for_timeout(1000)
    for pin in loc(".pin").all():
        pin.tap()
        expect(pin).to_have_attribute("aria-pressed", "true")
    for button in loc(".parts > div > button").all():
        button.tap()
        expect(button).to_have_attribute("aria-expanded", "true")
        page.wait_for_timeout(300)
    swipe()
    print("PASS: exploded laptop, all 7 pins and accordions", flush=True)

    start_length = page.evaluate("history.length")
    loc(".toolGrid button").filter(has_text="Python").first.tap()
    loc("dialog .sub").filter(has_text="Sigma").tap()
    expect(loc("dialog[open]")).to_have_count(1)
    expect(loc("dialog h3").first).to_contain_text("Sigma")
    dismiss()
    swipe()
    page.keyboard.press("Control+k")
    page.get_by_role("searchbox").fill("Codex")
    page.keyboard.press("Enter")
    loc("dialog .sub").first.tap()
    unlocked()
    expect(page).to_have_url(url + "#ai")
    page.wait_for_timeout(950)
    swipe()
    loc(".toolGrid button").first.tap()
    expect(loc("dialog[open]")).to_have_count(1)
    page.evaluate("history.back()")
    unlocked()
    swipe()
    assert page.evaluate("history.length") <= start_length + 1
    print(
        "PASS: Python to Sigma, search to AI, close and Back release scroll", flush=True
    )

    skills = loc(".toolGrid button").all()
    for skill in skills:
        name = skill.inner_text().strip()
        skill.tap()
        expect(loc("dialog h2")).to_have_text(name)
        assert (
            loc("dialog .panel").inner_text().strip().splitlines()[-1].strip() != name
        ), name
        dismiss()
    print(f"PASS: {len(skills)} individual skill details", flush=True)
    for chip in loc(".filter button").all():
        chip.tap()
        expect(chip).to_have_attribute("aria-pressed", "true")
        expect(loc(".toolGrid button").first).to_be_visible()
    loc(".filter button").first.tap()
    expect(loc(".toolGrid button")).to_have_count(len(skills))

    companies = loc(".timeline button").all()
    for company in companies:
        company.tap()
        expect(loc(".deck .card h3")).to_have_text(company.locator("span").inner_text())
        loc(".deck .sub").tap()
        dismiss()
    loc("#career .toggle").tap()
    expect(loc("#career .stack article")).to_have_count(len(companies))
    expect(loc("#career .stack article").first).to_be_visible()
    loc("#career .toggle").tap()
    for tool in loc(".switch button").all():
        tool.tap()
        for step in loc("#ai .tabs button").all():
            step.tap()
            expect(step).to_have_attribute("aria-pressed", "true")
            expect(loc("#ai .terminal p")).not_to_be_empty()
    print("PASS: categories, career, AI tools and steps", flush=True)

    loc(".contact .primary").tap()
    expect(loc(".contact a").first).to_be_visible()
    loc(".contact .primary").tap()
    loc("#language").tap()
    expect(loc(".site")).to_have_attribute("lang", "en")
    loc("#language").tap()
    before = loc("html").get_attribute("class")
    loc("#theme").tap()
    expect(loc("html")).not_to_have_attribute("class", before or "")
    loc("button.flap").tap()
    loc(".intro .sub").tap()
    expect(loc("dialog .brief")).to_be_visible()
    page.keyboard.press("Escape")
    unlocked()
    page.emulate_media(reduced_motion="reduce")
    expect(loc("canvas")).to_have_count(0)
    expect(loc(".machine .still").first).to_be_visible()
    for width in [320, 375, 390, 414, 768, 1024, 1440]:
        page.set_viewport_size({"width": width, "height": 844})
        page.wait_for_timeout(320)
        assert page.evaluate("document.body.scrollWidth <= innerWidth"), width
        assert page.evaluate(
            """Array.from(document.querySelectorAll('nav.bottom, .desktop, .topbar'))
          .every(n=>n.scrollWidth<=n.clientWidth+2)"""
        ), width
    print(
        "PASS: contact, language, theme, quick view, reduced motion and 7 widths",
        flush=True,
    )
    if "localhost" not in url:
        for path in ["dashboard", "lamaran", "dokumentasi", "koneksi", "akun", "trafik"]:
            res = page.request.get(url + "admin/" + path, max_redirects=0)
            assert res.status in (302, 303, 307, 308), (path, res.status)
            assert res.headers["location"].endswith("/admin/login")
        assert page.request.get(url+"admin/ukur",max_redirects=0).status in (401,403)
        page.goto(url + "admin/dashboard", wait_until="domcontentloaded", timeout=70000)
        expect(page).to_have_url(url + "admin/login")
        expect(loc("input[type=password]")).to_be_visible()
        expect(loc(".adminGrid")).to_have_count(0)
        print("PASS: private dashboard redirects to login", flush=True)
    assert not errors, errors


def check_playback(page):
    q = page.locator
    page.evaluate("scrollTo(0,0)")
    page.wait_for_timeout(600)
    q(".playTour").click()
    steps = q(".showDock .segments button")
    expect(steps).to_have_count(7)
    expect(steps.nth(1)).to_have_attribute("aria-current","step", timeout=10000)
    q(".showDock .runTour").click()
    for i in range(7):
        steps.nth(i).click()
        expect(steps.nth(i)).to_have_attribute("aria-current", "step")
        expect(q(".tourCopy p")).not_to_be_empty()
        if q(".exhibit canvas").count():
            expect(q(".partLeader path")).to_have_attribute("d", re.compile("^M"))
    steps.nth(2).click()
    q(".tourCopy .sub").click()
    expect(q('.pin[data-part="cpu"]')).to_have_attribute("aria-pressed","true",timeout=10000)
    page.wait_for_timeout(950)
    q('.deck .jobTech').first.click()
    expect(q("dialog h2")).to_be_visible()
    q("dialog .panelTop button").click()
    expect(q("dialog[open]")).to_have_count(0)
    q("#ai .tabs button").nth(1).click()
    q(".demoAction button").click()
    expect(q(".sampleNav b")).to_be_visible()
    q("#ai .tabs button").nth(3).click()
    expect(q(".sampleNav .broken")).to_be_visible()
    q(".demoAction button").click()
    expect(q(".sampleNav b")).to_have_count(0)
    q("#ai .tabs button").last.click()
    q(".demoAction button").click()
    expect(q(".sampleNav b")).to_be_visible()
    q(".terminal .runTour").click()
    expect(q(".demoAction button")).to_have_attribute("aria-checked","false")
    expect(q(".demoAction button")).to_have_attribute("aria-checked","true")
    expect(q(".terminal .runTour")).to_have_attribute("aria-label","Putar ulang",timeout=7800)
    page.emulate_media(reduced_motion="reduce")
    expect(q(".runTour")).to_have_count(0)
    expect(q(".machine canvas")).to_have_count(0)
    q(".showDock .transport > button").last.click()
    q(".playTour").click()
    steps.nth(4).click()
    expect(steps.nth(4)).to_have_attribute("aria-current","step")
    print("PASS: tour, component links, job skills, AI simulation, replay and reduced motion",flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--engine", choices=["chromium", "webkit"], default="chromium")
    parser.add_argument("--url", default="https://rifqialfaridzi.vercel.app/")
    parser.add_argument("--playback", action="store_true", help="Test interactive tours using the current seven laptop parts and five AI stages")
    args = parser.parse_args()
    with sync_playwright() as pw:
        options = {}
        if os.getenv("TEST_BROWSER_BIN"):
            options["executable_path"] = os.environ["TEST_BROWSER_BIN"]
        if os.getenv("TEST_PROXY"):
            options["proxy"] = {"server": os.environ["TEST_PROXY"]}
        browser = getattr(pw, args.engine).launch(**options)
        page = browser.new_page(
            viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True
        )
        try:
            if args.playback:
                page.goto(args.url,wait_until="domcontentloaded",timeout=70000)
                check_playback(page)
            else:
                check(page, args.url.rstrip("/") + "/", args.engine)
        finally:
            browser.close()
