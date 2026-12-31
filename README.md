# roosesweb.de

A business card that is also a Linux distribution. Where the browser can run
it (WebAssembly JSPI and shared memory), the page boots a kernel compiled to WebAssembly
([unkernel](https://unkernel.dev)) with a musl and busybox user space,
WebAssembly as well, about 1.3 MB to download, and shows the card in its shell. Only where it cannot,
the page is the plain card in `index.html`.

- `meta-vcard/`: the Yocto layer with the card, on top of the `unkernel-tiny`
  distribution of [meta-unkernel](https://github.com/thomas-roos/meta-unkernel).
  The contact is `recipes-core/vcard/files/thomas-roos.vcf`.
- `os/`: the built files that the page boots, and `boot.mjs`, which boots them.

Build and install:

```sh
bitbake-setup init bitbake-setup.conf.json vcard   # then source its init-build-env
bitbake vcard-image
scripts/install-os.sh tmp/deploy/images/unkernel-wasm32   # from the build directory, with the script's path
```

The kernel and busybox in `os/` are GPL-2.0-only; meta-unkernel's recipes
fetch and build their sources.
