// The web shell: mounts the IDE from @sudocode/ui. Shells stay thin (CLAUDE.md). It owns the `?worker` imports,
// the only bundler-specific part, and hands them to the UI as factories.
import { App, browserHost, createTauriHost, type TauriGlobal, type WorkerFactories } from "@sudocode/ui";
import CheckWorker from "@sudocode/core/check-worker?worker";
import RunWorker from "@sudocode/core/run-worker?worker";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

const workers: WorkerFactories = {
  createRunWorker: () => new RunWorker(),
  createCheckWorker: () => new CheckWorker(),
};

// Inside the desktop app Tauri adds `window.__TAURI__` (apps/desktop loads this same build), so files are real
// files and the native menu works. In a browser there is no such object and the app uses downloads and the picker.
const tauri = (window as { __TAURI__?: TauriGlobal }).__TAURI__;
const host = tauri === undefined ? browserHost : createTauriHost(tauri);

const root = document.getElementById("root");
if (root === null) throw new Error("index.html has no #root element");

createRoot(root).render(
  <StrictMode>
    <App workers={workers} host={host} />
  </StrictMode>,
);

// Offline support: register the hand-written worker (built into dist/sw.js) in production only, so dev reloads
// are never served from a stale cache.
// (The desktop app ships its files inside the installer, so it needs no cache.)
if (import.meta.env.PROD && tauri === undefined && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js");
  });
}
