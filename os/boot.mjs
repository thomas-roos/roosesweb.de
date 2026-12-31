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
  // Several CPUs share memory, which needs a cross-origin isolated page:
  // coi-serviceworker.min.js reloads it once for that.
  if (!crossOriginIsolated) {
    await new Promise((r) => setTimeout(r, 5000));
    throw new Error("the page is not cross-origin isolated");
  }
  await Promise.all([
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
  const vm = new Worker(here("unkernel.mjs"), { type: "module" });
  // The console's bytes; at the end a string that says why.
  const ended = new Promise((ok, fail) => {
    vm.onmessage = ({ data }) => {
      if (typeof data === "string") return data.startsWith("The machine stopped") ? ok() : fail(new Error(data));
      term.write(data);
    };
    vm.onerror = (e) => fail(new Error(e.message || "the worker did not start"));
  });
  vm.postMessage({
    initrd: here("vcard.cpio.gz"),
    cpus: Math.min(navigator.hardwareConcurrency || 2, 32),
    memoryMiB: 64,
    consoleSize: { cols: term.cols, rows: term.rows },
  });
  term.focus();
  term.onData((input) => vm.postMessage({ input }));
  addEventListener("resize", () => { fit.fit(); vm.postMessage({ size: { cols: term.cols, rows: term.rows } }); });
  await ended;
  term.write("\r\n  Reload the page to boot again.\r\n");
}

boot().catch((e) => {
  console.info(`The card did not boot: ${e.message}`);
  page.classList.remove("booted");
  box.remove();
});
