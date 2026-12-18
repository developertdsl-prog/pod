/**
 * Mock data for My designs: design batches (uploaded or generated with AI) and the designs inside them.
 * Every uploaded or generated batch is saved here. Replace with real API calls later.
 */

import { demoImage, demoImages } from "@/lib/demo-images";

export type DesignSource = "ai" | "upload";

export type DesignBatch = {
  id: string; // same id as the generated batch when the designs were put on products
  name: string;
  source: DesignSource;
  count: number; // number of designs
  createdAt: string; // "8 Dec 2026"
  /** The description used for AI (only for AI batches). */
  prompt?: string;
};

export type Design = {
  id: string;
  title: string;
  /** Picture URL. The mock data uses the demo pictures in public/demo/designs. */
  src?: string;
};

/** The first eight batches are the ones in the Figma frame; the rest fill the other pages. */
export const designBatches: DesignBatch[] = [
  { id: "funny-dogs", name: "Funny dogs", source: "ai", count: 24, createdAt: "8 Dec 2026", prompt: "Funny dogs in sunglasses, bright cartoon style, summer vibe" },
  { id: "retro-sunsets", name: "Retro sunsets", source: "upload", count: 40, createdAt: "8 Dec 2026" },
  { id: "cute-cats", name: "Cute cats", source: "ai", count: 120, createdAt: "7 Dec 2026", prompt: "Cute cats doing human things, soft pastel colours, flat illustration" },
  { id: "botanical", name: "Botanical", source: "upload", count: 18, createdAt: "7 Dec 2026" },
  { id: "typography-quotes", name: "Typography quotes", source: "ai", count: 32, createdAt: "6 Dec 2026", prompt: "Short funny quotes, bold hand-lettered typography, two colours" },
  { id: "space-animals", name: "Space animals", source: "ai", count: 60, createdAt: "5 Dec 2026", prompt: "Animals in space suits floating among planets, vivid colours" },
  { id: "christmas-2026", name: "Christmas 2026", source: "upload", count: 85, createdAt: "3 Dec 2026" },
  { id: "abstract-lines", name: "Abstract lines", source: "ai", count: 50, createdAt: "1 Dec 2026", prompt: "Minimal abstract line art, warm earthy tones" },
  ...(
    [
      ["Marble textures", "upload", 24, "29 Nov 2026"],
      ["Tropical leaves", "ai", 36, "28 Nov 2026"],
      ["Vintage cars", "upload", 20, "27 Nov 2026"],
      ["Kawaii food", "ai", 48, "26 Nov 2026"],
      ["Mountain views", "upload", 30, "25 Nov 2026"],
      ["Neon city", "ai", 40, "24 Nov 2026"],
      ["Halloween night", "upload", 25, "22 Nov 2026"],
      ["Football fans", "ai", 16, "21 Nov 2026"],
      ["Watercolor flowers", "ai", 42, "20 Nov 2026"],
      ["Pixel art games", "upload", 28, "19 Nov 2026"],
      ["Zodiac signs", "ai", 12, "18 Nov 2026"],
      ["Ocean waves", "upload", 22, "17 Nov 2026"],
      ["Cartoon dinosaurs", "ai", 54, "15 Nov 2026"],
      ["Coffee lovers", "ai", 18, "14 Nov 2026"],
      ["Geometric patterns", "upload", 64, "13 Nov 2026"],
      ["Boho rainbows", "ai", 26, "12 Nov 2026"],
      ["Skulls and roses", "upload", 15, "10 Nov 2026"],
      ["Yoga poses", "ai", 20, "9 Nov 2026"],
      ["Desert cactus", "upload", 33, "8 Nov 2026"],
      ["Cute pandas", "ai", 45, "6 Nov 2026"],
      ["Gym motivation", "ai", 24, "5 Nov 2026"],
      ["Japanese waves", "upload", 19, "4 Nov 2026"],
      ["Retro gaming", "ai", 38, "3 Nov 2026"],
      ["Wild horses", "upload", 14, "2 Nov 2026"],
      ["Mandala art", "ai", 60, "1 Nov 2026"],
      ["Starry night sky", "upload", 27, "31 Oct 2026"],
      ["Funny birds", "ai", 32, "30 Oct 2026"],
      ["Summer fruits", "upload", 21, "29 Oct 2026"],
    ] as const
  ).map(([name, source, count, createdAt]) => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name,
    source,
    count,
    createdAt,
    prompt: source === "ai" ? `${name}, bright colours, clean illustration for phone cases` : undefined,
  })),
];

export function getDesignBatch(id: string) {
  return designBatches.find((b) => b.id === id);
}

/** Design titles from the Figma frame "My designs – open batch". */
const funnyDogTitles = [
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
  "Chihuahua boss",
  "Boxer on a skateboard",
  "Pomeranian princess",
  "Terrier detective",
  "Samoyed snowman",
  "Greyhound racer",
  "Golden retriever hiking in the mountains with a backpack and sunglasses",
  "Bulldog in a raincoat",
  "Schnauzer DJ",
  "Pug astronaut",
  "Corgi king",
  "Doberman pilot",
];

/** The designs of one batch, in order. */
export function getDesigns(batch: DesignBatch): Design[] {
  const singular = batch.name.replace(/s$/, "");
  const pictures = demoImages(batch.name, batch.count);
  return Array.from({ length: batch.count }, (_, i) => {
    const title = batch.id === "funny-dogs" ? funnyDogTitles[i] : `${singular} ${i + 1}`;
    return { id: `${batch.id}-${i + 1}`, title, src: batch.id === "funny-dogs" ? demoImage(title) : pictures[i] };
  });
}

/** "Generated with AI" or "Uploaded", as on the batch label. */
export function sourceLabel(source: DesignSource) {
  return source === "ai" ? "Generated with AI" : "Uploaded";
}
