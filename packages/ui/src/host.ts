// The platform a shell runs the IDE on. The web shell uses the browser (download, file picker); the desktop shell
// gives the app real files and its native window menu. This is dependency inversion: the UI depends on this
// interface, and each shell supplies an implementation (apps -> ui, never the other way round).
import { downloadText, pickTextFiles } from "./file-io.ts";

/** A command from the native window menu; each maps to the same action as the in-page File menu. */
export type MenuCommand = "new" | "open" | "save" | "saveAs" | "saveAll";

export interface PlatformHost {
  /** Asks for files and reads them as text; resolves with [] if the student cancels. */
  openFiles: () => Promise<{ name: string; text: string }[]>;
  /** Writes `text`; resolves with the file name that was written, or null if the student cancelled. */
  saveText: (fileName: string, text: string) => Promise<string | null>;
  /** Native menu commands, if the shell has a native menu. Returns the function that stops listening. */
  onMenuCommand?: (handler: (command: MenuCommand) => void) => () => void;
}

/** The browser: a download for Save and a file picker for Open. */
export const browserHost: PlatformHost = {
  openFiles: pickTextFiles,
  saveText: (fileName, text) => {
    downloadText(fileName, text);
    return Promise.resolve(fileName);
  },
};
