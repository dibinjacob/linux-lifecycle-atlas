"""Refresh the offline catalog with Python 3.9+."""
import datetime
import json
import re
from pathlib import Path
from urllib.request import urlopen

def build(fetch):
    records = []
    for product in ("rhel", "sles", "ubuntu", "oracle-linux"):
        count = len(records)
        for row in fetch(product):
            if not re.fullmatch(r"[0-9]+(?:[.][0-9]+)*", str(row["cycle"])):
                continue
            start = datetime.date.fromisoformat(row["releaseDate"])
            if start.year < 2014 or not isinstance(row["eol"], str):
                continue
            end = datetime.date.fromisoformat(row["eol"])
            if end <= start:
                raise ValueError(product)
            extra = row.get("extendedSupport")
            if isinstance(extra, str):
                datetime.date.fromisoformat(extra)
            else:
                extra = None
            records.append([product, str(row["cycle"]), str(start), str(end), extra,
                            product == "ubuntu" and row.get("lts") is True])
        if count == len(records):
            raise ValueError("Empty feed for " + product)
    now = datetime.datetime.now(datetime.timezone.utc).date()
    data = json.dumps(dict(updated=str(now), rows=records), indent=2)
    target = Path(__file__).with_name("catalog.js")
    tmp = target.with_suffix(".tmp")
    tmp.write_text("const catalog = " + data + ";\n", encoding="utf8")
    tmp.replace(target)
    print(len(records), "cycles saved")

def download(product):
    with urlopen(f"https://endoflife.date/api/{product}.json", timeout=25) as response:
        return json.load(response)

if __name__ == "__main__":
    build(download)
