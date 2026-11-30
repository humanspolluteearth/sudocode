// The desktop shell's PlatformHost. Tauri's `withGlobalTauri` setting puts the dialog, fs and event plugins on
// `window.__TAURI__`, so the web build needs no @tauri-apps packages: the same build runs in a browser and in the
// desktop window, and this adapter (a few hundred bytes) is the only difference.
import type { MenuCommand, PlatformHost } from "./host.ts";

/** The part of `window.__TAURI__` we use. Real Tauri objects satisfy it; tests pass fakes. */
export interface TauriGlobal {
  dialog: {
    open: (options: {
      multiple: boolean;
      filters: { name: string; extensions: string[] }[];
    }) => Promise<string[] | string | null>;
    save: (options: {
      defaultPath: string;
      filters: { name: string; extensions: string[] }[];
    }) => Promise<string | null>;
  };
  fs: {
    readTextFile: (path: string) => Promise<string>;
    writeTextFile: (path: string, text: string) => Promise<void>;
  };
  event: {
    listen: (event: string, handler: (e: { payload: unknown }) => void) => Promise<() => void>;
  };
}

const FILTERS = [{ name: "Sudocode and text files", extensions: ["epc", "cpc", "py", "txt"] }];
const COMMANDS: readonly string[] = ["new", "open", "save", "saveAs", "saveAll"] satisfies MenuCommand[];

/** The last part of a path, for Windows (`\`) and Unix (`/`) paths. */
export function baseName(path: string): string {
  return path.split(/[\\/]/).pop() ?? path;
}

export function createTauriHost(tauri: TauriGlobal): PlatformHost {
  return {
    openFiles: async () => {
      const chosen = await tauri.dialog.open({ multiple: true, filters: FILTERS });
      const paths = chosen === null ? [] : typeof chosen === "string" ? [chosen] : chosen;
      return Promise.all(paths.map(async (p) => ({ name: baseName(p), text: await tauri.fs.readTextFile(p) })));
    },
    saveText: async (fileName, text) => {
      const path = await tauri.dialog.save({ defaultPath: fileName, filters: FILTERS });
      if (path === null) return null;
      await tauri.fs.writeTextFile(path, text);
      return baseName(path);
    },
    onMenuCommand: (handler) => {
      // `listen` is asynchronous; if the caller stops listening before it resolves, stop as soon as it does.
      let stopped = false;
      let unlisten: (() => void) | null = null;
      void tauri.event
        .listen("menu", (e) => {
          const id = e.payload;
          if (typeof id === "string" && COMMANDS.includes(id)) handler(id as MenuCommand);
        })
        .then((u) => {
          if (stopped) u();
          else unlisten = u;
        })
        .catch(() => {
          // No native menu events (for example the page runs outside the shell): the in-page menu still works.
        });
      return () => {
        stopped = true;
        unlisten?.();
      };
    },
  };
}
