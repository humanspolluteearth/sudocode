import { describe, expect, it } from "vitest";
import { baseName, createTauriHost, type TauriGlobal } from "./tauri-host.ts";

/** A fake of the Tauri plugins: the file system is a map, dialogs answer with what the test sets. */
function fake(): {
  tauri: TauriGlobal;
  disk: Map<string, string>;
  answers: { open: string[] | string | null; save: string | null };
  emit: (id: unknown) => void;
  listening: () => number;
} {
  const disk = new Map<string, string>();
  const answers: { open: string[] | string | null; save: string | null } = { open: null, save: null };
  const handlers = new Set<(e: { payload: unknown }) => void>();
  const tauri: TauriGlobal = {
    dialog: { open: () => Promise.resolve(answers.open), save: () => Promise.resolve(answers.save) },
    fs: {
      readTextFile: (p) => Promise.resolve(disk.get(p) ?? ""),
      writeTextFile: (p, t) => {
        disk.set(p, t);
        return Promise.resolve();
      },
    },
    event: {
      listen: (_name, h) => {
        handlers.add(h);
        return Promise.resolve(() => handlers.delete(h));
      },
    },
  };
  return {
    tauri,
    disk,
    answers,
    emit: (id) => {
      handlers.forEach((h) => {
        h({ payload: id });
      });
    },
    listening: () => handlers.size,
  };
}

describe("MISC desktop host", () => {
  it.each([
    ["C:\\Users\\sam\\grades.epc", "grades.epc"],
    ["/home/sam/grades.py", "grades.py"],
    ["grades.cpc", "grades.cpc"],
  ])("MISC baseName(%j) is %j", (path, expected) => {
    expect(baseName(path)).toBe(expected);
  });

  it("MISC openFiles reads every chosen file and returns its base name", async () => {
    const f = fake();
    f.disk.set("/a/one.epc", "OUTPUT 'a'");
    f.disk.set("/a/two.py", "print(1)");
    f.answers.open = ["/a/one.epc", "/a/two.py"];
    expect(await createTauriHost(f.tauri).openFiles()).toEqual([
      { name: "one.epc", text: "OUTPUT 'a'" },
      { name: "two.py", text: "print(1)" },
    ]);
  });

  it("MISC openFiles accepts a single path and returns [] when the dialog is cancelled", async () => {
    const f = fake();
    f.disk.set("/a/one.epc", "x");
    f.answers.open = "/a/one.epc";
    expect(await createTauriHost(f.tauri).openFiles()).toEqual([{ name: "one.epc", text: "x" }]);
    f.answers.open = null;
    expect(await createTauriHost(f.tauri).openFiles()).toEqual([]);
  });

  it("MISC saveText writes to the chosen path and returns the name actually written", async () => {
    const f = fake();
    f.answers.save = "/docs/renamed.cpc";
    expect(await createTauriHost(f.tauri).saveText("grades.cpc", "OUTPUT 1")).toBe("renamed.cpc");
    expect(f.disk.get("/docs/renamed.cpc")).toBe("OUTPUT 1");
  });

  it("MISC saveText writes nothing and returns null when the dialog is cancelled", async () => {
    const f = fake();
    expect(await createTauriHost(f.tauri).saveText("grades.cpc", "OUTPUT 1")).toBeNull();
    expect(f.disk.size).toBe(0);
  });

  it("MISC menu events call the handler for known commands only, and stop after unsubscribing", async () => {
    const f = fake();
    const got: string[] = [];
    const stop = createTauriHost(f.tauri).onMenuCommand?.((c) => got.push(c));
    await Promise.resolve();
    f.emit("open");
    f.emit("saveAs");
    f.emit("quit");
    f.emit(42);
    expect(got).toEqual(["open", "saveAs"]);
    stop?.();
    expect(f.listening()).toBe(0);
  });

  it("MISC unsubscribing before listen resolves still removes the listener", async () => {
    const f = fake();
    const stop = createTauriHost(f.tauri).onMenuCommand?.(() => undefined);
    stop?.();
    await Promise.resolve();
    await Promise.resolve();
    expect(f.listening()).toBe(0);
  });
});
