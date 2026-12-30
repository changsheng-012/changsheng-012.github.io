"""Verify the distributed files and the actual cache fallbacks in Chrome."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import sys
from tempfile import TemporaryDirectory
from threading import Thread
import time
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path("tools").resolve()))
from build import ARCHIVE, CV, MANIFEST, OFFLINE, render  # noqa: E402


def check_build():
    assert Path("index.html").read_bytes() == render().encode("utf-8"), "Rebuild index.html"
    assert Path("index.html").stat().st_size < 180_000
    with ZipFile(ARCHIVE) as saved, ZipFile(Path("dist", ARCHIVE)) as rebuilt:
        assert saved.namelist() == [OFFLINE]
        doc = saved.read(OFFLINE)
        assert doc == rebuilt.read(OFFLINE), "Rebuild the offline download"
        return doc


def interact(page, slug):
    page.set_default_timeout(5000)
    page.wait_for_load_state()
    if slug == "switchyard":
        page.locator('nav label[for="replay"]').click()
        assert page.get_by_role("heading", name="Packet replay", exact=True).is_visible()
    elif slug == "cutpath":
        page.locator('[data-case="1"]').click()
        assert page.locator("h1").inner_text() == "Sensor gateway"
    elif slug == "retest-ledger":
        page.get_by_role("button", name="Review plan", exact=True).click()
        assert page.locator("#modal[open]").is_visible()
    elif slug == "maillens-spam-filter":
        page.locator("#examples button").nth(1).click()
        assert page.locator("#name").inner_text() == "Reward Centre"
        assert "Likely spam" in page.locator("#workspace").inner_text()
    elif slug == "biosphere":
        page.locator("#step").click()
        assert page.locator("#seek").input_value() == "1"
    elif slug == "satya-netra":
        assert page.locator("tbody tr").count() == 5
        assert page.locator("a[download]").get_attribute("href").startswith("data:text/csv")
    else:
        raise ValueError(slug)
    print(slug, "passed", flush=True)


def check_offline(browser, doc):
    with TemporaryDirectory() as temp, browser.new_context(offline=True, reduced_motion="reduce") as ctx:
        path = Path(temp, OFFLINE)
        path.write_bytes(doc)
        traffic, errors = [], []
        ctx.on("request", lambda r: traffic.append(r.url) if r.url.startswith("http") else None)
        ctx.on("page", lambda p: p.on("pageerror", lambda e: errors.append(str(e))))
        home = ctx.new_page()
        home.goto(path.as_uri())
        for name in MANIFEST:
            link = home.locator(f'#project-list a[data-demo="{name}"]')
            assert link.get_attribute("href").startswith("blob:")
            with ctx.expect_page(timeout=6000) as popup:
                link.click()
            child = popup.value
            interact(child, name)
            child.close()
        with home.expect_download() as result:
            home.locator("a.download").click()
        assert result.value.path().read_bytes() == Path(CV).read_bytes()
        assert not errors, errors
        assert not traffic, traffic
        print("All demos and the public CV worked without any HTTP requests", flush=True)


class Host(SimpleHTTPRequestHandler):
    mode = "normal"

    def do_GET(self):
        if self.mode == "outage":
            self.send_error(503)
        elif self.mode == "slow":
            time.sleep(8)
            self.send_error(504)
        else:
            super().do_GET()


def check_cache(browser):
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Host, directory="dist"))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"
    try:
        with browser.new_context(reduced_motion="reduce") as ctx:
            page = ctx.new_page()
            page.set_default_timeout(10000)
            page.goto(url)
            page.wait_for_function("!!navigator.serviceWorker.controller")
            # Warm one demo. The other must work via the downloaded edition.
            page.goto(url + "cutpath/")
            interact(page, "cutpath")
            page.wait_for_function("async () => !!(await caches.match(location.href))")
            Host.mode = "slow"
            start = time.monotonic()
            page.goto(url, wait_until="domcontentloaded", timeout=6500)
            assert page.locator("#project-list article").count() == 6
            print(f"Slow server fallback took {time.monotonic()-start:.2f}s", flush=True)
            Host.mode = "outage"
            page.goto(url + "cutpath/")
            interact(page, "cutpath")
            page.goto(url + "biosphere/")
            with page.expect_download() as result:
                page.get_by_text("Download offline copy", exact=True).click()
            assert result.value.path().read_bytes() == Path("dist", ARCHIVE).read_bytes()
            ctx.set_offline(True)
            page.goto(url + "index.html#work")
            page.locator('#cutpath button', has_text="IP + port").click()
            assert page.locator("#cutpath output").inner_text() == "0 extra"
            for selector, filename in [(".availability a", ARCHIVE), ("a.download", CV)]:
                with page.expect_download() as result:
                    page.locator(selector).click()
                assert result.value.suggested_filename == filename
                assert result.value.path().read_bytes() == Path("dist", filename).read_bytes()
            print("HTTP failures, ZIP, CV and offline navigation passed", flush=True)
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    offline = check_build()
    with sync_playwright() as api:
        chrome = api.chromium.launch(executable_path=shutil.which("google-chrome"))
        check_offline(chrome, offline)
        check_cache(chrome)
        chrome.close()
