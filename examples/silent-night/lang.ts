import type Phaser from "phaser";
import { GERMAN } from "./german";

const KEY = "silent-night-lang";

/** The player's choice, else German in a German browser, else English; English where no page runs, as in the unit tests. */
function chosen() {
  if (typeof document === "undefined") return false;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved === "de";
  } catch {
    // storage blocked: the browser's language
  }
  return navigator.language.toLowerCase().startsWith("de");
}

let german = chosen();
export const isGerman = () => german;

const filled = new Map<string, [string, (string | number)[]]>(); // each filled-in text shown, to say it again in the other language

/** On a screen without a mouse, a phone or a tablet, a hint says only the tap: "B: Banish" is "Banish", "Enter, or tap" is "Tap". */
const TOUCH = typeof matchMedia !== "undefined" && !matchMedia("(any-hover: hover)").matches;
const KEYS =
  /^(?:[A-Z]: |Arrows or WASD, or |Pfeile oder WASD, oder |(?:Arrows \+ )?Enter, or |A key or a |F or |(?:Pfeile \+ )?Enter oder |Taste oder |F oder )(.)/;
export const hint = (text: string) =>
  TOUCH ? text.replace(KEYS, (_, first: string) => first.toUpperCase()) : text;

/** The English text `en` in the player's language, {0} and {1} filled in with `values`. */
export function t(en: string, ...values: (string | number)[]): string {
  const said = hint(german ? (GERMAN[en] ?? en) : en);
  if (values.length === 0) return said;
  const text = said.replace(/\{(\d)\}/g, (_, k: string) => {
    const value = values[Number(k)];
    return typeof value === "string" ? t(value) : String(value);
  });
  filled.set(text, [en, values]);
  return text;
}

/** A boss's name in capitals; as written in German, where the font has only a small umlaut to put among them. */
export const loud = (name: string) => (german ? t(name) : t(name).toUpperCase());

/** Switches the language, remembers it, and says what `scenes` show again in it. */
export function switchLanguage(scenes: Phaser.Scene[]) {
  const back = new Map<string, string>(); // what is on screen, to its English
  for (const [en, de] of Object.entries(GERMAN)) back.set(hint(german ? de : en), en);
  german = !german;
  try {
    localStorage.setItem(KEY, german ? "de" : "en");
  } catch {
    // storage blocked: the choice lasts until the page reloads
  }
  page();
  const again = (line: string): string => {
    const from = filled.get(line);
    if (from) return t(from[0], ...from[1]);
    const en = back.get(line);
    return en === undefined ? line : t(en);
  };
  const relabel = (o: Phaser.GameObjects.GameObject) => {
    if (o.type === "Container") (o as Phaser.GameObjects.Container).list.forEach(relabel);
    if (o.type !== "Text") return;
    const text = o as Phaser.GameObjects.Text;
    const whole = again(text.text);
    text.setText(whole === text.text ? whole.split("\n").map(again).join("\n") : whole);
  };
  for (const scene of scenes) scene.children.list.forEach(relabel);
}

/** The page's own language and title. */
export function page() {
  document.documentElement.lang = german ? "de" : "en";
  document.title = t("Silent Night");
}
