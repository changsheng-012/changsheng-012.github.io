"""Exercise the local portfolio without sending requests to third-party sites."""
from pathlib import Path
import re
import shutil

from playwright.sync_api import sync_playwright
from pypdf import PdfReader


def check_pdf():
    pdf = PdfReader("Raj_Patel_CV.pdf")
    assert len(pdf.pages) == 1
    page = pdf.pages[0]
    text = page.extract_text()
    assert "Switchyard" in text
    assert not re.search(r"@|\+91", text), "Check the public CV for contact details"
    urls = [a.get_object()["/A"]["/URI"] for a in page["/Annots"]]
    assert all(url.startswith("https://") for url in urls)
    assert "https://github.com/changsheng-012/switchyard" in urls
    assert "https://changsheng-012.github.io/switchyard/" in urls


def check_view(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(5000)
    page.goto(Path("index.html").resolve().as_uri() + "#work")
    page.evaluate("document.fonts.ready")
    assert not errors, errors
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.locator("#project-list article:visible").count() == 6
    assert page.locator(".queue-row i").count() == 50
    page.get_by_text("Priority QoS", exact=True).click()
    assert "2.22 ms" in page.locator("#verdict").inner_text()
    page.get_by_text("Shared FIFO", exact=True).click()
    assert page.locator("#verdict").inner_text() == "Dropped"
    page.get_by_text("Inspect trials", exact=True).click()
    dialog = page.locator("dialog[open]")
    assert dialog.is_visible()
    assert dialog.evaluate("el => el.scrollWidth <= el.clientWidth")
    data = page.locator("#trial-data")
    assert all(t in data.inner_text() for t in ("38", "1.856", "1.800"))
    # Each pair sends 3,125 UDP packets per policy. TCP rates are in Mbps.
    pairs = [(10, "1.804", "FIFO"), (14, "1.786", "QoS"), (14, "1.811", "FIFO")]
    for n, (loss, mbps, first) in enumerate(pairs, 1):
        dialog.locator(".toggle button").nth(n).click()
        row = data.inner_text()
        assert str(loss) in row and mbps in row and first + " ran first" in row
    page.keyboard.press("Escape")
    review = page.locator("#cutpath")
    assert review.locator(".rule-map i").count() == 24
    assert review.locator(".grant").count() == 1
    assert review.get_by_text("Open reviewer").get_attribute("href") == "https://changsheng-012.github.io/cutpath/"
    for label, extras in [("One IP", 2), ("IP + port", 0), ("Broad rule", 23)]:
        review.get_by_role("button", name=label, exact=True).click()
        assert review.locator("output").inner_text() == f"{extras} extra"
        assert review.locator(".rule-map i.closed").count() == 23 - extras
        assert review.evaluate("el => el.scrollWidth <= el.clientWidth")
    counts = {"network": 2, "data": 2, "security": 2, "simulation": 2, "all": 6}
    for kind, count in counts.items():
        page.locator(f'[data-type="{kind}"]').click()
        assert page.locator("#project-list article:visible").count() == count
    for button in page.locator("button[data-project]").all():
        button.click()
        assert dialog.is_visible()
        dialog.locator(".close").click()
    assert not errors, errors


if __name__ == "__main__":
    check_pdf()
    with sync_playwright() as api:
        browser = api.chromium.launch(executable_path=shutil.which("google-chrome"))
        for width in (320, 390, 414, 820, 1024, 1380):
            with browser.new_page(
                viewport={"width": width, "height": 940},
                reduced_motion="reduce",
                offline=True,
            ) as view:
                check_view(view)
                print(f"{width}px passed")
        browser.close()
