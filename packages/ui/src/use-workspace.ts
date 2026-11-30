// The open files and what can be done with them: new, close, switch, save, open and convert. App.tsx owns the
// run and the editor; this hook owns the tabs, so each stays under a readable size.
import { useRef, useState } from "react";
import { parseFileName, typeOf, type SaveType } from "./file-io.ts";
import { browserHost, type PlatformHost } from "./host.ts";
import type { Note } from "./NoteBanner.tsx";
import type { PseudocodeLanguage } from "./preferences.ts";
import {
  activeTab,
  closeTab,
  editActive,
  initialWorkspace,
  isDirty,
  markSaved,
  openTab,
  setActiveLanguage,
  switchTab,
  type Workspace,
} from "./workspace.ts";

const NAMES = { edexcel: "Edexcel pseudocode", cie: "Cambridge 9618 pseudocode", python: "Python" } as const;

export interface WorkspaceHook {
  ws: Workspace;
  current: ReturnType<typeof activeTab>;
  setSource: (source: string) => void;
  setLanguage: (language: PseudocodeLanguage) => void;
  newFile: () => void;
  close: (id: number) => void;
  switchTo: (id: number) => void;
  /** Save: downloads straight away for a named file, otherwise asks for a name. */
  save: () => void;
  saveAs: () => void;
  saveAll: () => void;
  openFiles: () => void;
  /** Open a converted copy in a new tab, in `to` (never the current language). */
  convert: (to: PseudocodeLanguage) => void;
  /** Set while the Save dialog is on screen. */
  dialog: { name: string; type: SaveType } | null;
  finishSave: (name: string, type: SaveType) => void;
  cancelSave: () => void;
}

/** The notable changes of each conversion, in plain words, for the banner. */
const CHANGES: Record<Exclude<PseudocodeLanguage, "python">, Partial<Record<PseudocodeLanguage, string>>> = {
  edexcel: {
    cie: "Variables are now declared with their type, arrays start at 0 with a fixed size, and SEND/RECEIVE became OUTPUT/INPUT.",
    python: "Arrays are lists, and SEND/RECEIVE became print/input.",
  },
  cie: {
    edexcel: "DECLAREs are gone, array indexes now start at 0, and OUTPUT/INPUT became SEND/RECEIVE.",
    python: "Arrays are lists, and OUTPUT/INPUT became print/input.",
  },
};

/** `beforeChange` runs when the active file changes (stop a run, clear breakpoints); `setNote` shows messages. */
export function useWorkspace(
  first: { language: PseudocodeLanguage; source: string },
  beforeChange: () => void,
  setNote: (note: Note | null) => void,
  host: PlatformHost = browserHost,
): WorkspaceHook {
  const [ws, setWs] = useState(() => initialWorkspace(first.language, first.source));
  const [dialog, setDialog] = useState<WorkspaceHook["dialog"]>(null);
  const current = activeTab(ws);
  // The latest workspace for handlers that run after an await (convert, open), when `ws` would be stale.
  const latest = useRef(ws);
  latest.current = ws;
  const update = (next: Workspace) => {
    latest.current = next;
    setWs(next);
  };
  const changed = (next: Workspace) => {
    beforeChange();
    setNote(null);
    update(next);
  };

  /** Saves one tab through the host; the tab is marked saved under the name that was really written. */
  const download = async (id: number, as?: { name: string; type: SaveType }): Promise<boolean> => {
    const tab = latest.current.tabs.find((t) => t.id === id);
    if (tab === undefined) return true;
    const ext = as?.type ?? typeOf(tab.language);
    try {
      const written = await host.saveText(`${as?.name ?? tab.name}.${ext}`, tab.source);
      if (written === null) return false; // the student cancelled the dialog
      const { name, language } = parseFileName(written, tab.language);
      update(markSaved(latest.current, id, { name, language }));
      return true;
    } catch {
      setNote({
        text: "Sudocode could not save that file. Check the folder allows saving, or pick another one.",
        error: true,
      });
      return false;
    }
  };

  return {
    ws,
    current,
    setSource: (source) => {
      update(editActive(latest.current, source));
    },
    setLanguage: (language) => {
      update(setActiveLanguage(latest.current, language));
    },
    newFile: () => {
      changed(openTab(latest.current, { name: "untitled", language: current.language, source: "" }));
    },
    close: (id) => {
      const closing = latest.current.activeId === id;
      const next = closeTab(latest.current, id);
      if (closing) changed(next);
      else update(next);
    },
    switchTo: (id) => {
      if (id !== latest.current.activeId) changed(switchTab(latest.current, id));
    },
    save: () => {
      if (current.named) void download(current.id);
      else setDialog({ name: current.name, type: typeOf(current.language) });
    },
    saveAs: () => {
      setDialog({ name: current.name, type: typeOf(current.language) });
    },
    saveAll: () => {
      // One at a time: with real files each save may open its own dialog.
      void (async () => {
        for (const tab of latest.current.tabs) {
          // Cancelling one dialog stops the rest, so the student is not asked once per tab.
          if ((isDirty(tab) || !tab.named) && !(await download(tab.id))) return;
        }
      })();
    },
    openFiles: () => {
      void host
        .openFiles()
        .then((picked) => {
          let next = latest.current;
          for (const f of picked) {
            const { name, language } = parseFileName(f.name, activeTab(next).language);
            next = openTab(next, { name, language, source: f.text, named: true });
          }
          if (picked.length > 0) changed(next);
        })
        .catch(() => {
          setNote({ text: "Sudocode could not open that file. Check it is a text file you can read.", error: true });
        });
    },
    convert: (to) => {
      const from = current.language;
      if (from === "python" || from === to) return;
      const { name, source } = current;
      // The converter is loaded only now (a dynamic import), so the first page load stays small.
      void import("@sudocode/core/converter")
        .then(({ convert }) => {
          const result = convert(source, from, to);
          if (!result.ok) {
            setNote({ text: `${result.message} ${result.hint}`, error: true });
            return;
          }
          beforeChange();
          update(openTab(latest.current, { name, language: to, source: result.code }));
          const text = [
            `Converted from ${NAMES[from]} to ${NAMES[to]}.`,
            CHANGES[from][to],
            "Your original is still open in its own tab. Run it to check it does the same.",
          ];
          setNote({ text: text.filter((t) => t !== undefined).join(" ") });
        })
        .catch(() => {
          setNote({ text: "The converter could not be loaded. Check your connection and try again.", error: true });
        });
    },
    dialog,
    finishSave: (name, type) => {
      setDialog(null);
      void download(current.id, { name, type });
    },
    cancelSave: () => {
      setDialog(null);
    },
  };
}
