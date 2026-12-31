#!/bin/bash
# Copy a build of vcard-image into os/, where the page boots it from.
# Usage: scripts/install-os.sh <build>/tmp/deploy/images/unkernel-wasm32
set -euo pipefail
site=$(cd "$(dirname "$0")/.." && pwd)
web=$1/unkernel-web
install -d "$site/os/xterm"
install -m 0644 "$web"/*.wasm "$web"/*.mjs "$site/os/"
# At the top: a service worker is for the pages below it.
install -m 0644 "$web/coi-serviceworker.min.js" "$site/"
install -m 0644 "$web"/xterm/* "$site/os/xterm/"
install -m 0644 "$1/vcard-image-unkernel-wasm32.rootfs.cpio.gz" "$site/os/vcard.cpio.gz"
# What a visitor downloads: GitHub Pages serves all but the cpio gzipped.
total=0
for f in unkernel.wasm unkernel.mjs web-cpu-entry.mjs web-wasi-entry.mjs xterm/xterm.js xterm/xterm.css xterm/addon-fit.js boot.mjs vcard.cpio.gz; do
	case $f in *.gz) n=$(stat -c %s "$site/os/$f") ;; *) n=$(gzip -6c "$site/os/$f" | wc -c) ;; esac
	printf '%8d  %s\n' "$n" "$f"
	total=$((total + n))
done
printf '%8d  total\n' "$total"
