// Pixel art drawn in code: one character per pixel, "." transparent. Everything has a dark outline
// so it reads on snow.
export const PALETTE: Record<string, string> = {
  k: "#10141c", // outline
  r: "#c8423b", // cap, mittens
  R: "#8f2a25", // cap brim
  w: "#eef4f8", // beard, highlights
  n: "#e8a77f", // face
  N: "#d9805f", // nose
  c: "#e0796a", // cheek
  g: "#4a4f57", // wool tunic, darker than the snow so it reads as its own shape
  G: "#383c43", // tunic hem
  b: "#7a4e34", // felt boots
  B: "#4d3122", // the far one
  e: "#e4705c", // his cap where the light falls
  v: "#666d78", // his tunic there
  x: "#c9d5e4", // his beard in the shade
  f: "#2f6b3a", // fir
  F: "#1f4a2a", // fir shade
  s: "#eef4f8", // snow on branches
  S: "#a9bcd6", // snow in a tree's shade
  t: "#5a3a24", // trunk, bark
  T: "#3f2818", // bark grooves, wood rings
  W: "#a87850", // cut wood
  p: "#232f45", // footprint dent
  l: "#6d84a8", // footprint rim, lit snow
  o: "#26324a", // shadow
  h: "#6b7f6a", // Humbug fuzz
  H: "#4f604f", // Humbug shade
  j: "#7d7590", // lavender Humbug
  J: "#5c566b",
  q: "#8a7458", // brown Humbug
  Q: "#66553f",
  d: "#8a4248", // stormy red Humbug
  D: "#643039",
  z: "#f472b6", // calmed Humbug, glitter pink
  Z: "#c94f92",
  a: "#86e0b0", // the Northern lights' green
  u: "#d9a066", // cookie, gingerbread
  y: "#fde68a", // crumb, candle yellow, so loot reads on snow
  m: "#c8423b", // mug, the cap's red
  C: "#6b3e26", // cocoa
  // where the light falls on the grumps' fur: green, brown, lavender, red, and a calmed one's pink
  i: "#93a68f",
  I: "#b39b76",
  L: "#a79fbd",
  O: "#bd6b6e",
  P: "#fba6d2",
  X: "#1c2433", // nutcracker hat, black against the outline
  U: "#3a5440", // the King's fur, dark as on the title
  V: "#273a2e", // its shade
  A: "#587558", // its lit tufts
  E: "#f2a03a", // his eyes
};
