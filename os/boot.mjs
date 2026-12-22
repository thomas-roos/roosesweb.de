// Boot the card: a Linux kernel compiled to WebAssembly (unkernel.wasm) with a
// busybox initramfs (vcard.cpio.gz), on a terminal that covers the page from
// the start (index.html sets "booted"). The card in index.html is the fallback:
// it shows only when the browser cannot run the kernel or something fails.
const box = document.getElementById("term"), page = document.documentElement;
const here = (file) => new URL(file, import.meta.url).href;
const load = (tag, props) => new Promise((ok, fail) => document.head.append(Object.assign(document.createElement(tag),
  props, { onload: ok, onerror: () => fail(new Error(`${props.src ?? props.href} did not load`)) })));

async function boot() {
  // JSPI, which the kernel's task switching needs.
  if (!globalThis.WebAssembly?.Suspending) throw new Error("this browser has no WebAssembly JSPI");
  const [{ createKernel }] = await Promise.all([
    import("./unkernel.mjs"),
    load("script", { src: here("xterm/xterm.js") }),
    load("script", { src: here("xterm/addon-fit.js") }),
    load("link", { rel: "stylesheet", href: here("xterm/xterm.css") }),
  ]);
  // The card is 40 columns wide: smaller letters on a phone.
  const term = new Terminal({ fontSize: innerWidth < 480 ? 11 : 15, cursorBlink: true, theme: { background: "#04143A" } });
  const fit = new FitAddon.FitAddon();
  term.loadAddon(fit);
  term.open(box);
  fit.fit();
  const vm = await createKernel({
    initrd: here("vcard.cpio.gz"),
    memoryMiB: 64,
    consoleSize: { cols: term.cols, rows: term.rows },
    onOutput: (bytes) => term.write(bytes),
  });
  term.focus();
  term.onData((d) => vm.write(d));
  addEventListener("resize", () => { fit.fit(); vm.resize(term.cols, term.rows); });
  await vm.exited;
  term.write("\r\n  Reload the page to boot again.\r\n");
}

boot().catch((e) => {
  console.info(`The card did not boot: ${e.message}`);
  page.classList.remove("booted");
  box.remove();
});
