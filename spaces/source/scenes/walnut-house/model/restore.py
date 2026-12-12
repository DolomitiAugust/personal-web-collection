"""Download exactly one Walnut House archive and verify every part (Python 3.10+)."""
from __future__ import annotations
import argparse
import hashlib
import json
from pathlib import Path
import time
import urllib.request
import zipfile

RELEASE = "https://github.com/DolomitiAugust/personal-web-collection/releases/download/walnut-house-20261212/"
MANIFEST = Path(__file__).with_name("archives.json")


def data(url, n, expected):
    # Keep at most one 24 MiB part in memory. Never append unverified data.
    for attempt in range(5):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": "Walnut-House-Archive"})
            with urllib.request.urlopen(request, timeout=120) as response:
                block = response.read(n + 1)
            if len(block) != n or hashlib.sha256(block).hexdigest() != expected:
                raise ValueError("Checksum mismatch")
            return block
        except (OSError, ValueError):
            if attempt == 4:
                raise
            time.sleep(2 ** attempt)


def restore(meta, folder):
    folder.mkdir(exist_ok=True, parents=True)
    target = folder / meta["name"]
    if target.exists():
        raise FileExistsError(target)
    temp = target.with_suffix(".zip.partial")
    checksum = hashlib.sha256()
    with temp.open("a+b") as output:
        output.seek(0)
        for i, part in enumerate(meta["parts"], 1):
            print(f"{i:02d}/{len(meta['parts'])}  {part['name']}", flush=True)
            start = output.tell()
            block = output.read(part["bytes"])
            if not block:
                block = data(RELEASE + part["name"], part["bytes"], part["sha256"])
                output.write(block)
                output.flush()
            elif len(block) != part["bytes"] or hashlib.sha256(block).hexdigest() != part["sha256"]:
                raise ValueError(f"Unverified partial archive at byte {start}. Move {temp} aside and retry.")
            checksum.update(block)
        if output.read(1) or output.tell() != meta["bytes"] or checksum.hexdigest() != meta["sha256"]:
            raise ValueError("Archive hash mismatch")
    with zipfile.ZipFile(temp) as z:
        if z.testzip() is not None:
            raise ValueError("ZIP integrity error")
    if target.exists():
        raise FileExistsError(target)
    temp.rename(target)
    print(f"Verified  {target}")


if __name__ == "__main__":
    versions = json.loads(MANIFEST.read_text(encoding="utf-8"))
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("version", nargs="?", default="04-finishes", choices=versions)
    parser.add_argument("--out", type=Path, default=Path.cwd())
    args = parser.parse_args()
    restore(versions[args.version], args.out)
