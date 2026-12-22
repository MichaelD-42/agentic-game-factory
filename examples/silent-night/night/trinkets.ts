// The Northern lights' code sprites.

// One strip of the Northern lights' curtain, fading up from its bright hem: light, so no outline.
const CURTAIN = [".a.", ".a.", "...", ".a.", "aa.", ".aa", "aaa", "aaa", "awa", "awa", ".w."];

export function trinkets(): [string, string[]][] {
  return [
    ["curtain", CURTAIN],
    ["curtain-pink", CURTAIN.map((row) => row.replace(/a/g, "z"))],
  ];
}
