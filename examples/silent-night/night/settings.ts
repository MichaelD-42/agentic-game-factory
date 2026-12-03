// A choice the player makes once: its own localStorage entry, flipped by its key on any screen.

/** The saved choice, or undefined: none saved, or storage blocked (private mode, a sandboxed iframe). */
export function recall(key: string) {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? undefined : saved === "1";
  } catch {
    return undefined;
  }
}

export function remember(key: string, on: boolean) {
  try {
    localStorage.setItem(key, on ? "1" : "0");
  } catch {
    // storage blocked: the choice lasts until the page reloads
  }
}

/** Call it while the page loads, before Phaser adds its own window listener: stopping the key here keeps it from screens that take any key. */
export function hotkey(code: string, flip: () => void) {
  addEventListener("keydown", (e) => {
    if (e.code !== code || e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopImmediatePropagation();
    if (!e.repeat) flip();
  });
}
