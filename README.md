# Raj Patel · Portfolio

[Open the portfolio](https://changsheng-012.github.io/) · [Offline portfolio (ZIP)](https://github.com/changsheng-012/changsheng-012.github.io/raw/refs/heads/main/Raj_Patel_Portfolio.zip) · [Public CV](Raj_Patel_CV.pdf)

I study computer science at Nirma University and build tools that help people understand security alerts. This site brings together six projects, my ICTCS 2026 paper on medical device traffic and my ongoing work on intrusion detection.

If the site won’t open, download the ZIP above from GitHub, extract it and open `Raj_Patel_Portfolio_Offline.html` in a browser. The five demos, Satya Netra walkthrough and public CV work without a connection. Source repositories, conference links and LinkedIn require internet access.

## Explore the projects

| Project | Try it |
| --- | --- |
| [Switchyard](https://github.com/changsheng-012/switchyard) | [Follow a video packet](https://changsheng-012.github.io/#switchyard) through two queues, then compare all three [Mininet trials](https://github.com/changsheng-012/switchyard/blob/main/evidence/receiver-results.txt). |
| [CutPath](https://github.com/changsheng-012/cutpath) | [Narrow a firewall rule](https://changsheng-012.github.io/#cutpath) from 23 extra permissions to zero, then [trace the decision](https://changsheng-012.github.io/cutpath/). |
| [Retest Ledger](https://github.com/changsheng-012/retest-ledger) | [Plan a security review](https://changsheng-012.github.io/retest-ledger/) with a limited time budget. |
| [MailLens](https://github.com/changsheng-012/maillens-spam-filter) | [Open a sample inbox](https://changsheng-012.github.io/maillens-spam-filter/) and inspect the words behind a spam score. |
| [BioSphere](https://github.com/changsheng-012/biosphere) | [Replay two worlds](https://changsheng-012.github.io/biosphere/) with identical starting conditions and different food placement. |
| [Satya Netra](https://github.com/changsheng-012/satya-netra) | [Follow one fictional record](https://github.com/changsheng-012/satya-netra/blob/main/docs/walkthrough.md) through the review rules. |

## Run locally

Open `index.html` in a browser or run `python -m http.server 8000` in the repository root. No build step or API keys are required.

The project examples use local data. The Switchyard panel uses the queue contents immediately before packet 70 arrives in the default simulation. Its trial inspector separately reports receiver measurements recorded on Linux. The SecMoE threshold example uses fictional scores. The rotating point cloud supports dragging, arrow keys and the space bar, and respects reduced motion preferences.

## Availability and updates

The landing page includes its styles, fonts, images and interactions in one document. After a successful visit, browsers with service workers and storage enabled can keep the homepage, public CV and previously opened demos. On slow connections a saved response can take over after 2.5 seconds. Data Saver skips the background ZIP download. Clearing site data removes the browser copies.

Edit `tools/home.html`, `style.css`, `work.js`, `art.js` or `surface.js` and run `python tools/build.py` with Python 3.10+ before committing. This rebuilds `index.html` and the offline ZIP. The builder checks the pinned public examples in `tools/demos.json` against their Git blob IDs. To work without a connection, pass `--sources /path/to/checkouts` with the named project directories at those revisions.

For an independent static deployment, run `python tools/build.py --mirror --output dist` and serve the contents of `dist` at the site root. Each demo route contains a complete document. The tests check six screen sizes, open every bundled project with networking disabled, compare the downloaded CV with the public file and simulate a slow server and an outage.

The [DM Sans](fonts/dm-sans-OFL.txt) and [DM Mono](fonts/dm-mono-OFL.txt) fonts are bundled with their SIL Open Font Licences.
