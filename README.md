# Linux Lifecycle Atlas

Explore support windows for RHEL, SUSE Linux Enterprise Server, Ubuntu and Oracle Linux. The dashboard runs entirely in your browser. No accounts, database, package manager or API keys are required.

## Run locally

Extract the ZIP and open index.html in a modern browser. For consistent browser storage, serve the project over HTTP instead.

```sh
cd linux-lifecycle-atlas
python3 -m http.server 8000 --bind 127.0.0.1
```

On Windows use `py -m http.server 8000 --bind 127.0.0.1`. Open http://127.0.0.1:8000/ and press Ctrl+C in the terminal to stop the server.

## Explore

- Select a vendor card to filter. Select it again to clear the filter.
- Search by release name or version. Try **15 SP7** or **22.04**.
- Include ended releases to explore history. A specific status overrides that checkbox.
- Click Support ends to sort. Each bar shows how much of the standard support period has elapsed.
- Open a release for extended dates, an upgrade checklist and vendor links.
- Use **+** to track a cycle in Fleet. Fleet stores your watchlist in this browser only. It does not connect to servers.
- Export CSV downloads the filtered rows. On narrow screens scroll the table horizontally.

## Data and maintenance

The bundled catalog uses [endoflife.date](https://endoflife.date/) feeds for [RHEL](https://endoflife.date/rhel), [SLES](https://endoflife.date/sles), [Ubuntu](https://endoflife.date/ubuntu) and [Oracle Linux](https://endoflife.date/oracle-linux). It includes numeric cycles released since 2014 with dated end-of-life fields. RHEL and Oracle Linux are grouped by major release. Coverage varies by product.

The displayed retrieval date records when the snapshot was built. It does not guarantee vendor verification. Status compares the feed's eol date with the UTC date at page load. Ending soon includes the last 365 days. Extended dates do not change standard status. Confirm specific package coverage, subscriptions, upgrade paths and dates using Sources before production changes. Security links open external vendor sites.

To refresh manually, use Python 3.9+ with internet access from the project directory.

```sh
python3 refresh.py
git diff -- catalog.js
```

The script uses the legacy JSON endpoints. If their format changes, update refresh.py. A failed download leaves the previous catalog intact. Review the changes before committing. Reload your browser after updating.

## Publish and contribute

Commit all eight files at the repository root. For static hosting, serve index.html, styles.css, app.js and catalog.js together. For GitHub Pages, select the main branch and root folder as the publishing source. No build command is required.

For contributions, include the vendor reference for data corrections. Test search, sorting, watchlist persistence, CSV export and both color themes on desktop and mobile before submitting a pull request.

## License

MIT. See [LICENSE](LICENSE) for project and upstream attribution.
