// Every kind of grump, and how each differs from a plain Humbug.

export const MAX = 200; // Humbugs alive at once: the pool, made once
export const SPEED = 40; // px/s: under half the Wichtel's 90, so he can always walk away
export const RADIUS = 6; // px: a Humbug's body for bumps and crowding
export const GRUMP = 4; // grump points before the spawn table's `tough`: two plain cookies
export const HUMBUG = 0;
export const NUTCRACKER = 1; // a wooden toy soldier that marches a straight line in a row
export const NUT_GRUMP = 6; // grump points before `tough`: three plain cookies
export const MARCH = 30; // px/s a nutcracker marches: a third of the Wichtel's walk, so a row can be dodged
export const WOUND = 2; // s a wind-up soldier marches before it stops
export const KEY = 1.5; // s it then stands while its key turns
export const GENERAL = 2; // the night's boss, whichever `General` subclass his night has; general.ts moves him
export const GENERAL_GRUMP = 140; // grump points: a median 20 to 40 s with the boss waking 2:30 to 4:00 (sim, 2026-12-20)
export const CAROLER = 3; // a Humbug in a scarf who stops short of the Wichtel and sings: night 2's grump
export const STOP = 76; // px from the Wichtel a caroler stands to sing
export const SNOWBALLER = 4; // a Humbug in a bobble toque who stops short of the Wichtel and lobs snowballs: night 3's grump
export const THROW = 120; // px from the Wichtel a snowball grump stands to throw
export const JUMPER = 5; // a Humbug in a hare hood that hops at the Wichtel: night 1's own (acts.ts)
export const CHARGER = 6; // a Humbug on a sledge that takes aim and dashes past him: night 2's own (acts.ts)
export const SHOOTER = 7; // a tin soldier who stops short of him and fires corks: night 5's own (poppers.ts)
export const POP = 130; // px from the Wichtel he stands to fire: farther, he would shoot from above the view
export const ICER = 8; // a guard who stops THROW px short of him and lobs ice: night 6's own (icers.ts)
export const GINGER = 10; // a big slow gingerbread man who breaks into three biscuits: night 4's own
export const BISCUIT = 11; // a small quick one, calmed by any one cookie
export const TIDDLER = 12; // a tiny quick one that comes in swarms, calmed by any one cookie
export const SLEEPYHEAD = 13; // a big slow one in a nightcap, as tough as three Humbugs
export const DRUMMER = 14; // stops short of the Wichtel and drums: the grumps around him hurry
export const LEAD = 84; // px from the Wichtel he stands
export const DRUMMING = 80; // px around him inside which a walking grump hurries
export const HURRIES = 1.35; // times its walk
export const SMOKER = 15; // a wooden smoking man who stops short of him and puffs smoke: a visitor of night 3 (visitors.ts)
export const PUFF = 100; // px from the Wichtel he stands
export const JACK = 16; // a jack-in-the-box that never walks: the castle's visitor
export const GOOSE = 17; // a cross goose who steers at him in curves, GOSLINGs in a row behind her: night 2's
export const GOSLING = 18;
export const ENGINE = 19; // a toy train's, which pulls its WAGONs across the view: night 5's
export const WAGON = 20; // a cookie that hits one counts for the engine
export const FIR = 21; // a fir that stands among the trees, wakes as he comes near and tiptoes after him: the enchanted forest's own (firs.ts)
export const SPRIG = 22; // a little one, calmed by any one cookie: the forest's marches
export const APPLE = 23; // a toffee apple that rolls along its line and back: the Christmas market's own (apples.ts)
export const ALMOND = 24; // a roasted one, calmed by any one cookie: the market's marches
export const ROLLER = 25; // a hare that rolls a snowball before it and lets it go at him: the snowy mountain's own (rollers.ts)
export const PUSH = 130; // px from the Wichtel it stands
export const SPRUNG = 22; // px: a jack-in-the-box's body while he is out
export const GOLDEN = 9; // a big golden Humbug who carries Santa's lost sack (finds.ts)
export const CALM = 2.5; // s a calmed Humbug waddles off before its slot frees
export const AWAY = 30; // px/s a calmed Humbug waddles away from the Wichtel
export const FLASH = 0.1; // s a Humbug flashes white after a hit
export const MILD = 8; // grump points at most a grump has beyond its kind's while a boss is awake
export const GRUMPS = [
  GRUMP,
  NUT_GRUMP,
  GENERAL_GRUMP,
  GRUMP,
  GRUMP,
  GRUMP,
  GRUMP,
  GRUMP,
  GRUMP,
  40,
  12,
  1,
  2,
  GRUMP,
  GRUMP,
  GRUMP,
  GRUMP,
  GRUMP,
  2,
  GRUMP,
  1,
  GRUMP,
  1,
  GRUMP,
  1,
  GRUMP,
]; // by kind
export const RADII = [
  RADIUS,
  RADIUS,
  0,
  RADIUS,
  RADIUS,
  RADIUS,
  RADIUS,
  RADIUS,
  RADIUS,
  10,
  10,
  4,
  4,
  10,
  RADIUS,
  RADIUS,
  8,
  8,
  4,
  10,
  9,
  8,
  4,
  9,
  4,
  RADIUS,
]; // by kind; the boss's is `big`
export const STOPS = [
  0,
  0,
  0,
  STOP,
  THROW,
  0,
  0,
  POP,
  THROW,
  0,
  0,
  0,
  0,
  0,
  LEAD,
  PUFF,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  PUSH,
]; // by kind: px from the Wichtel it stands, 0 for one that walks into him

export const GAITS = [
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.65, 1.5, 1.25, 0.6, 1, 0.8, 0, 1, 1, 0, 0, 1, 1.35, 1, 1.4, 1,
]; // by kind: times a Humbug's walk
export const PIECES = 3; // biscuits a gingerbread man breaks into
export const APART = 11; // px from his middle each lands
export const FRESH = 0.4; // s they flash white, and nothing calms them: else the gift that broke him sweeps them up too

export const TIMES: Record<number, number> = { [SLEEPYHEAD]: 3, [JACK]: 2, [GOOSE]: 2, [ENGINE]: 4 }; // as many Humbugs' grump points
/** Kinds that one plain cookie calms, however late in the night. */
export const meek = (kind: number) =>
  kind === BISCUIT || kind === TIDDLER || kind === GOSLING || kind === SPRIG || kind === ALMOND;
/** Kinds nothing moves but themselves: no crowd, no bump and no waddling off. */
export const rooted = (kind: number) => kind === JACK || kind === ENGINE || kind === WAGON;
