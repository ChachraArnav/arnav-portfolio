"""Open each Streamlit demo and press its wake-up button if it has gone to sleep."""

from playwright.sync_api import sync_playwright

DEMOS = [
    "https://marketlens-hyksezdyps2gug9taneqfk.streamlit.app",
    "https://theacademicdecoder-meicur4a8wyrmtjn6auat5.streamlit.app",
]

with sync_playwright() as p:
    browser = p.chromium.launch()
    for url in DEMOS:
        page = browser.new_page()
        page.goto(url, wait_until="domcontentloaded", timeout=60_000)
        button = page.get_by_role("button", name="get this app back up")
        try:
            button.wait_for(timeout=15_000)
            button.click()
            print(f"Woke {url}")
            page.wait_for_timeout(90_000)  # give it time to start
        except Exception:
            print(f"Already awake: {url}")
            page.wait_for_timeout(10_000)
        page.close()
    browser.close()
