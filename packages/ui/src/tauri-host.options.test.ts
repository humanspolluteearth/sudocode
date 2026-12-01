// M11 follow-up from the test review: what the desktop host sends to Tauri, edge cases and failures.
// New cases only; tauri-host.test.ts is unchanged.
import { describe, expect, it } from "vitest";
import { baseName, createTauriHost, type TauriGlobal } from "./tauri-host.ts";

type OpenOptions = Parameters<TauriGlobal["dialog"]["open"]>[0];
type SaveOptions = Parameters<TauriGlobal["dialog"]["save"]>[0];

function recorder(): {
  tauri: TauriGlobal;
  opened: OpenOptions[];
  saved: SaveOptions[];
  events: string[];
  files: Map<string, string>;
  fail: { read: boolean; write: boolean };
  emit: (id: unknown) => void;
} {
  const opened: OpenOptions[] = [];
  const saved: SaveOptions[] = [];
  const events: string[] = [];
  const files = new Map<string, string>();
  const fail = { read: false, write: false };
  const handlers = new Set<(e: { payload: unknown }) => void>();
  const tauri: TauriGlobal = {
    dialog: {
      open: (o) => {
        opened.push(o);
        return Promise.resolve(["/d/a.epc"]);
      },
      save: (o) => {
        saved.push(o);
        return Promise.resolve("/d/out.py");
      },
    },
    fs: {
      readTextFile: (p) => {
        const text = files.get(p);
        return fail.read || text === undefined ? Promise.reject(new Error("denied")) : Promise.resolve(text);
      },
      writeTextFile: (p, t) => {
        if (fail.write) return Promise.reject(new Error("read-only"));
        files.set(p, t);
        return Promise.resolve();
      },
    },
    event: {
      listen: (name, h) => {
        events.push(name);
        handlers.add(h);
        return Promise.resolve(() => handlers.delete(h));
      },
    },
  };
  return {
    tauri,
    opened,
    saved,
    events,
    files,
    fail,
    emit: (id) => {
      handlers.forEach((h) => {
        h({ payload: id });
      });
    },
  };
}

describe("MISC desktop host options", () => {
  it("MISC openFiles asks for several files and filters on .epc .cpc .py .txt", async () => {
    const r = recorder();
    r.files.set("/d/a.epc", "x");
    await createTauriHost(r.tauri).openFiles();
    expect(r.opened).toEqual([
      { multiple: true, filters: [{ name: "Sudocode and text files", extensions: ["epc", "cpc", "py", "txt"] }] },
    ]);
  });

  it("MISC saveText offers the file name as the default path with the same filters", async () => {
    const r = recorder();
    await createTauriHost(r.tauri).saveText("grades.cpc", "x");
    expect(r.saved).toEqual([
      {
        defaultPath: "grades.cpc",
        filters: [{ name: "Sudocode and text files", extensions: ["epc", "cpc", "py", "txt"] }],
      },
    ]);
  });

  it.each([
    ["", ""],
    ["C:\\a/b\\c.py", "c.py"],
    ["README", "README"],
    ["/a/.hidden", ".hidden"],
  ])("MISC baseName(%j) is %j", (path, expected) => {
    expect(baseName(path)).toBe(expected);
  });

  it("MISC openFiles rejects when a chosen file cannot be read, so the caller can tell the student", async () => {
    const r = recorder();
    r.fail.read = true;
    await expect(createTauriHost(r.tauri).openFiles()).rejects.toThrow("denied");
  });

  it("MISC saveText rejects when the file cannot be written", async () => {
    const r = recorder();
    r.fail.write = true;
    await expect(createTauriHost(r.tauri).saveText("a.py", "x")).rejects.toThrow("read-only");
  });

  it("MISC menu: listens to the 'menu' event and passes on new and save as well", async () => {
    const r = recorder();
    const got: string[] = [];
    createTauriHost(r.tauri).onMenuCommand?.((c) => got.push(c));
    await Promise.resolve();
    r.emit("new");
    r.emit("save");
    r.emit("saveAll");
    expect(r.events).toEqual(["menu"]);
    expect(got).toEqual(["new", "save", "saveAll"]);
  });

  it("MISC menu: unsubscribing twice is harmless and later events are ignored", async () => {
    const r = recorder();
    const got: string[] = [];
    const stop = createTauriHost(r.tauri).onMenuCommand?.((c) => got.push(c));
    await Promise.resolve();
    stop?.();
    stop?.();
    r.emit("open");
    expect(got).toEqual([]);
  });
});
