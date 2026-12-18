/**
 * Demo pictures for the mock data (public/demo/designs). They stand in for the real design pictures,
 * which will come from the API: then delete this file and use the picture URL from the data instead.
 *
 * `demoImage(title)` picks the picture that fits a design's title ("Cool pug in sunglasses" → the pug),
 * and for any other title a fixed one, so the same title always shows the same picture.
 */

const DIR = "/demo/designs/";

const ALL = [
  "funny-dog-rottweiler",
  "cool-pug-sunglasses",
  "corgi-beach",
  "dachshund-surfer",
  "golden-retriever-hiking",
  "retro-sunset",
  "retro-sunset-beach",
  "cat-space-suit",
  "cute-cats-watercolor",
  "stay-wild",
  "botanical-leaves",
  "space-animals",
  "abstract-lines",
  "good-vibes-typography",
  "christmas-tree",
  "paw-pattern",
] as const;

const DOGS = ["funny-dog-rottweiler", "cool-pug-sunglasses", "corgi-beach", "dachshund-surfer", "golden-retriever-hiking"] as const;

/** First match wins. */
const RULES: Array<[RegExp, string | readonly string[]]> = [
  [/rottweiler/, "funny-dog-rottweiler"],
  [/\bpugs?\b/, "cool-pug-sunglasses"],
  [/corgi/, "corgi-beach"],
  [/dachshund|surf/, "dachshund-surfer"],
  [/retriever|labrador|hik|adventure|mountain/, "golden-retriever-hiking"],
  [/\bcats?\b|kitten/, "cute-cats-watercolor"],
  [/space|astronaut|planet|rocket|star/, ["space-animals", "cat-space-suit"]],
  [/beach|ocean|sea\b|wave/, "retro-sunset-beach"],
  [/sunset|retro|synthwave|80s|palm|sun\b|desert/, "retro-sunset"],
  [/wild|horse/, "stay-wild"],
  [/botanic|leaf|leaves|monstera|fern|flower|plant|eucalyptus|tropical|cactus|blossom|lemon|fruit/, "botanical-leaves"],
  [/abstract|line|geometric|marble|mandala|pattern/, "abstract-lines"],
  [/typograph|quote|vibes|dream|kind|coffee|hello|love|motivation|not today/, "good-vibes-typography"],
  [/christmas|xmas|snow|winter|halloween/, "christmas-tree"],
  [/paw|puppy|puppies/, "paw-pattern"],
  [
    /dog|beagle|husky|poodle|shiba|bulldog|dalmatian|chihuahua|boxer|pomeranian|terrier|samoyed|greyhound|schnauzer|doberman|collie|sheepdog|maltese|jack russell/,
    DOGS,
  ],
];

function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function pick(list: readonly string[], key: string) {
  return list[hash(key) % list.length];
}

/** The demo picture URL for a design or product title. */
export function demoImage(title: string) {
  const t = title.toLowerCase();
  for (const [re, name] of RULES) if (re.test(t)) return DIR + (typeof name === "string" ? name : pick(name, t)) + ".svg";
  return DIR + pick(ALL, t) + ".svg";
}

/** Pictures that go together, for batch previews. First match wins. */
const THEMES: Array<[RegExp, string[]]> = [
  [/dog|pug|corgi|pupp|paw/, [...DOGS, "paw-pattern"]],
  [/cat|kitten/, ["cute-cats-watercolor", "cat-space-suit", "paw-pattern", "space-animals"]],
  [/space|planet|star|astronaut/, ["space-animals", "cat-space-suit", "retro-sunset", "stay-wild"]],
  [/sunset|retro|beach|ocean|wave|summer|tropical/, ["retro-sunset", "retro-sunset-beach", "dachshund-surfer", "stay-wild"]],
  [/botanic|leaf|leaves|flower|plant|cactus/, ["botanical-leaves", "stay-wild", "abstract-lines", "good-vibes-typography"]],
  [/typograph|quote|motivation|coffee/, ["good-vibes-typography", "stay-wild", "abstract-lines", "retro-sunset"]],
  [/christmas|halloween|winter|snow/, ["christmas-tree", "paw-pattern", "good-vibes-typography", "space-animals"]],
  [/abstract|line|geometric|marble|mandala|pattern/, ["abstract-lines", "botanical-leaves", "good-vibes-typography", "retro-sunset"]],
];

/** `count` demo pictures for a batch: first the ones that fit its name, then all the others in turn. */
export function demoImages(name: string, count: number) {
  const t = name.toLowerCase();
  const theme = THEMES.find(([re]) => re.test(t))?.[1] ?? [];
  const rest = ALL.filter((n) => !theme.includes(n));
  const start = hash(t) % rest.length;
  const order = [...theme, ...rest.slice(start), ...rest.slice(0, start)];
  return Array.from({ length: count }, (_, i) => DIR + order[i % order.length] + ".svg");
}
