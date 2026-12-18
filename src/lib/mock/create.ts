/**
 * Mock data for the Create batch flow (Figma: Create batch 1–3).
 * Replace with real API calls later; every place that would call the API is marked `TODO(api)` in
 * `src/app/(app)/create/_components`.
 */

/* ------------------------------------------------------------------ Upload */

/** Documentation → How it should work → Designs. */
export const UPLOAD_LIMITS = {
  maxFiles: 100,
  maxBytes: 50 * 1024 * 1024,
  accept: "image/png",
} as const;

/* ------------------------------------------------------------------ AI */

export const AI_EXAMPLES = ["Funny dogs, cartoon style", "Retro sunset, 80s", "Cute cats, watercolor", "Bold quote “Stay wild”"];

export const AI_COUNTS = [10, 25, 50, 100] as const;
export const AI_CUSTOM_MIN = 1;
export const AI_CUSTOM_MAX = 1000;

/** Time to make one design in the mock generator. */
export const AI_MS_PER_DESIGN = 700;

/** Text used by the Figma states (generated, generating, not enough tokens, failed). */
export const AI_SAMPLE_PROMPT = "Funny dogs in sunglasses, bright cartoon style, summer vibe";
export const AI_SAMPLE_LINK = "https://www.etsy.com/listing/1874203394/funny-dog-shirt";

/** Mock "Improve description": rewrites the text the user typed. */
export function improvePrompt(prompt: string, link?: string | null) {
  const base = prompt.trim().replace(/[.,\s]+$/, "") || (link ? "Designs similar to the linked picture" : "");
  if (!base) return "";
  return `${base}. Bold clean outlines, bright saturated colors, centered subject on a simple background, no text, print-ready for a phone case.`;
}

const AI_SUBJECTS = ["Pug", "Corgi", "Beagle", "Husky", "Poodle", "Dachshund", "Shiba Inu", "Labrador", "Dalmatian", "Bulldog", "Golden retriever", "Rottweiler"];
const AI_SCENES = ["in sunglasses", "on a surfboard", "with ice cream", "at the beach", "in a party hat", "on a skateboard", "with a beach ball", "under a palm tree"];

/** Titles for AI designs. The real service will return its own titles. */
export function aiDesignTitle(index: number) {
  const subject = AI_SUBJECTS[index % AI_SUBJECTS.length];
  const scene = AI_SCENES[Math.floor(index / AI_SUBJECTS.length) % AI_SCENES.length];
  return `${subject} ${scene}`;
}

/* ------------------------------------------------------------------ Our design batches */

export type ReadyBatch = { id: string; name: string; count: number; titles: string[] };

function titles(prefix: string[], count: number) {
  return Array.from({ length: count }, (_, i) => `${prefix[i % prefix.length]}${i >= prefix.length ? ` ${Math.floor(i / prefix.length) + 1}` : ""}`);
}

export const readyBatches: ReadyBatch[] = [
  { id: "retro-sunsets", name: "Retro Sunsets", count: 24, titles: titles(["Retro sunset beach", "Palm tree sunset", "Synthwave horizon", "80s sun stripes", "Desert sunset road", "Ocean sunset waves"], 24) },
  { id: "cute-animals", name: "Cute Animals", count: 40, titles: titles(["Sleepy red panda", "Baby fox in flowers", "Happy otter", "Little koala", "Bunny with carrot", "Smiling quokka", "Hedgehog in a cup", "Penguin with scarf"], 40) },
  { id: "botanical", name: "Botanical", count: 18, titles: titles(["Monstera leaves", "Wild flowers", "Fern pattern", "Lemon branch", "Eucalyptus", "Cherry blossom"], 18) },
  { id: "typography", name: "Typography", count: 32, titles: titles(["Stay wild", "Good vibes only", "Do more of what you love", "Hello sunshine", "Dream big", "Coffee first", "Be kind", "Not today"], 32) },
];

/* ------------------------------------------------------------------ Default designs */

/**
 * Used when step 2 or step 3 is opened directly, without choosing designs in step 1.
 * The first 12 titles are from the Figma screen. "Corgi astronaut…" is long on purpose: its product
 * names are longer than eBay's 80 characters, so the mock eBay upload fails for its 12 products
 * (Figma: "276 of 288 published").
 */
export const defaultDesignTitles = [
  "Funny dog Rottweiler",
  "Cool pug in sunglasses",
  "Corgi on the beach",
  "Dachshund surfer",
  "Beagle with a pizza",
  "Husky in space",
  "Poodle at the party",
  "Shiba Inu ninja",
  "French bulldog chef",
  "Labrador surfer",
  "Dalmatian rock star",
  "Golden retriever hiker",
  "Pug with a donut",
  "Bulldog skateboarder",
  "Chihuahua in a sombrero",
  "Boxer with headphones",
  "Schnauzer gardener",
  "Greyhound racer",
  "Corgi astronaut floating between pastel planets and shooting stars",
  "Border collie painter",
  "Sheepdog in a raincoat",
  "Maltese princess",
  "Jack Russell detective",
  "Samoyed snowboarder",
];

/* ------------------------------------------------------------------ Products */

export type CaseType = "Soft case" | "Tough case";
export const CASE_TYPES: CaseType[] = ["Soft case", "Tough case"];

export type Brand = { name: string; models: string[] };

export const phoneBrands: Brand[] = [
  { name: "Apple", models: ["iPhone 17 Pro Max", "iPhone 17 Pro", "iPhone 17 Air", "iPhone 17", "iPhone 16 Pro Max", "iPhone 16 Pro", "iPhone 16", "iPhone 15"] },
  { name: "Samsung", models: ["Galaxy S25 Ultra", "Galaxy S25+", "Galaxy S25", "Galaxy S24 Ultra", "Galaxy S24", "Galaxy A55"] },
  { name: "Google", models: ["Pixel 10 Pro", "Pixel 10", "Pixel 9 Pro", "Pixel 9"] },
];

export const allPhoneModels = phoneBrands.flatMap((b) => b.models);

/** The 12 models picked in the Figma screen. */
export const defaultPhoneModels = [
  "iPhone 17 Pro Max",
  "iPhone 17 Pro",
  "iPhone 17 Air",
  "iPhone 17",
  "iPhone 16 Pro Max",
  "iPhone 16 Pro",
  "iPhone 16",
  "Galaxy S25 Ultra",
  "Galaxy S25",
  "Galaxy S24 Ultra",
  "Pixel 10 Pro",
  "Pixel 10",
];

/** eBay allows up to 80 characters in the whole product name. */
export const EBAY_MAX_NAME = 80;

/** Documentation → Products: `{Design title} – {Phone model} {Case type}`, e.g. "Funny dog Rottweiler – iPhone 17 Soft Case". */
export function productName(title: string, model: string, caseType: CaseType) {
  const type = caseType === "Soft case" ? "Soft Case" : "Tough Case";
  return `${title.trim()} – ${model} ${type}`;
}

/* ------------------------------------------------------------------ Description */

export const DEFAULT_DESCRIPTION =
  "Slim soft case with a bright print that lasts. Protects your phone from scratches and small bumps. Precise cutouts for buttons, ports and camera.";

/* ------------------------------------------------------------------ Publishing */

/** Time for one product in the mock upload, per store. */
export const PUBLISH_MS_PER_TICK = 120;
export const PUBLISH_PER_TICK = 6;

export const PUBLISH_FAIL_REASON_TOO_LONG = `The name is longer than ${EBAY_MAX_NAME} characters`;
