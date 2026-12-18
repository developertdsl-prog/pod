"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useToast } from "@/components/ui/toast";
import { stores as connectedStoresMock, user, type Store, type StoreChannel } from "@/lib/data";
import {
  AI_CUSTOM_MAX,
  AI_CUSTOM_MIN,
  AI_MS_PER_DESIGN,
  AI_SAMPLE_LINK,
  AI_SAMPLE_PROMPT,
  DEFAULT_DESCRIPTION,
  EBAY_MAX_NAME,
  PUBLISH_FAIL_REASON_TOO_LONG,
  PUBLISH_MS_PER_TICK,
  PUBLISH_PER_TICK,
  UPLOAD_LIMITS,
  aiDesignTitle,
  defaultDesignTitles,
  defaultPhoneModels,
  productName,
  readyBatches,
  type CaseType,
} from "@/lib/mock/create";
import { demoImage } from "@/lib/demo-images";

/* ------------------------------------------------------------------ Types */

export type Source = "upload" | "ai" | "batches";
export const SOURCES: Source[] = ["upload", "ai", "batches"];

export type Design = { id: string; title: string; src?: string };

export type UploadItem = { id: string; name: string; title: string; src?: string; progress: number; status: "uploading" | "done" };
export type UploadError = { name: string; reason: string };

export type AiStatus = "idle" | "generating" | "done" | "failed";
export type AiCount = number | "custom";
export type AiState = {
  prompt: string;
  link: string | null;
  count: AiCount;
  customCount: string;
  status: AiStatus;
  run: number;
  total: number;
  designs: Design[];
  deselected: string[];
  /** Set by `?state=generation-failed`: the next generation fails. */
  failNext: boolean;
  /** Tokens returned after a failed generation. */
  refunded: number;
};

export type PublishTarget = { storeId: string; label: string; channel: StoreChannel; total: number; done: number; failed: number };
export type PublishFailure = { designId: string; storeId: string; count: number; reason: string; retrying?: boolean };
export type PublishState = {
  status: "idle" | "publishing" | "done";
  open: boolean;
  total: number;
  targets: PublishTarget[];
  failures: PublishFailure[];
};

/** Names of the `?state=` scenarios for states that can't be reached easily by hand. */
export type Scenario =
  | "uploading"
  | "uploaded-with-errors"
  | "first-time"
  | "generated"
  | "copy-from-a-link"
  | "generating"
  | "not-enough-tokens"
  | "generation-failed"
  | "batch-picked"
  | "no-phone-model"
  | "default-description"
  | "no-store"
  | "publishing"
  | "done";

/* ------------------------------------------------------------------ Helpers */

const DEFAULT_DESIGNS: Design[] = defaultDesignTitles.map((title, i) => ({ id: `default-${i + 1}`, title, src: demoImage(title) }));

const DEFAULT_SELECTED_STORES = ["funny-cases-store", "funnycases_uk"];

function titleFromFileName(name: string) {
  const base = name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  return base ? base[0].toUpperCase() + base.slice(1) : "Untitled design";
}

function isPng(file: File) {
  return file.type === UPLOAD_LIMITS.accept || /\.png$/i.test(file.name);
}

export function aiCountValue(ai: Pick<AiState, "count" | "customCount">): number | null {
  if (ai.count !== "custom") return ai.count;
  const raw = ai.customCount.replace(/[\s,]/g, "");
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return n >= AI_CUSTOM_MIN && n <= AI_CUSTOM_MAX ? n : null;
}

/** Names of every product of one design (one per phone model). */
export function productNames(title: string, models: string[], caseType: CaseType) {
  return models.map((m) => productName(title, m, caseType));
}

/** Number of products of one design whose name is too long for eBay. */
export function tooLongCount(title: string, models: string[], caseType: CaseType) {
  return productNames(title, models, caseType).filter((n) => n.length > EBAY_MAX_NAME).length;
}

/** The longest product name of one design. */
export function longestName(title: string, models: string[], caseType: CaseType) {
  return productNames(title, models, caseType).reduce((a, b) => (b.length > a.length ? b : a), "");
}

const initialAi: AiState = {
  prompt: "",
  link: null,
  count: 25,
  customCount: "",
  status: "idle",
  run: 0,
  total: 0,
  designs: [],
  deselected: [],
  failNext: false,
  refunded: 0,
};

const initialPublish: PublishState = { status: "idle", open: false, total: 0, targets: [], failures: [] };

function generatedDesigns(run: number, count: number): Design[] {
  return Array.from({ length: count }, (_, i) => ({ id: `ai-${run}-${i}`, title: aiDesignTitle(i), src: demoImage(aiDesignTitle(i)) }));
}

/* ------------------------------------------------------------------ Context */

function useCreateBatchState() {
  const toast = useToast();

  // Step 1
  const [source, setSourceState] = useState<Source>("upload");
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [uploadErrors, setUploadErrors] = useState<UploadError[]>([]);
  const [tokens, setTokens] = useState(user.tokens);
  const [ai, setAi] = useState<AiState>(initialAi);
  const [pickedBatchId, setPickedBatchId] = useState<string | null>(null);

  // Step 2
  const [models, setModels] = useState<string[]>(defaultPhoneModels);
  const [caseType, setCaseType] = useState<CaseType>("Soft case");

  // Step 3
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [defaultDescription, setDefaultDescription] = useState(DEFAULT_DESCRIPTION);
  const [saveDescriptionForNext, setSaveDescriptionForNext] = useState(true);
  const [customDescriptions, setCustomDescriptions] = useState<Record<string, string>>({});
  const [connectedStores, setConnectedStores] = useState<Store[]>(connectedStoresMock);
  const [selectedStoreIds, setSelectedStoreIds] = useState<string[]>(DEFAULT_SELECTED_STORES);
  const [publish, setPublish] = useState<PublishState>(initialPublish);
  const [descriptionModal, setDescriptionModal] = useState<{ open: boolean; designId: string | null }>({ open: false, designId: null });

  /* -------------------------------------------------------------- Object URLs */

  const objectUrls = useRef(new Set<string>());
  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);
  const revoke = useCallback((src?: string) => {
    if (src && objectUrls.current.has(src)) {
      URL.revokeObjectURL(src);
      objectUrls.current.delete(src);
    }
  }, []);

  /* -------------------------------------------------------------- Upload */

  const addFiles = useCallback((list: FileList | File[]) => {
    const files = Array.from(list);
    const errors: UploadError[] = [];
    const items: UploadItem[] = [];
    files.forEach((file, i) => {
      if (i >= UPLOAD_LIMITS.maxFiles) errors.push({ name: file.name, reason: `only ${UPLOAD_LIMITS.maxFiles} files can be added at once` });
      else if (!isPng(file)) errors.push({ name: file.name, reason: "only PNG files work" });
      else if (file.size > UPLOAD_LIMITS.maxBytes) errors.push({ name: file.name, reason: "the file is bigger than 50 MB" });
      else {
        const src = URL.createObjectURL(file);
        objectUrls.current.add(src);
        items.push({ id: crypto.randomUUID(), name: file.name, title: titleFromFileName(file.name), src, progress: 0, status: "uploading" });
        // TODO(api): upload the file (multipart or a signed URL) and save it to My designs. Good files are kept even if others fail.
      }
    });
    setUploads((u) => [...u, ...items]);
    setUploadErrors(errors);
  }, []);

  const removeUpload = useCallback(
    (id: string) => {
      setUploads((u) => {
        revoke(u.find((x) => x.id === id)?.src);
        return u.filter((x) => x.id !== id);
      });
      // TODO(api): cancel the upload / remove the design from this batch.
    },
    [revoke],
  );

  const removeAllUploads = useCallback(() => {
    setUploads((u) => {
      u.forEach((x) => revoke(x.src));
      return [];
    });
    setUploadErrors([]);
  }, [revoke]);

  const uploading = uploads.some((u) => u.status === "uploading");
  useEffect(() => {
    if (!uploading) return;
    // Mock progress: three files at a time, so the pictures appear one by one.
    const timer = setInterval(() => {
      setUploads((list) => {
        let active = 0;
        return list.map((item) => {
          if (item.status !== "uploading" || active >= 3) return item;
          active++;
          const progress = Math.min(100, item.progress + 6 + Math.random() * 8);
          return progress >= 100 ? { ...item, progress: 100, status: "done" } : { ...item, progress };
        });
      });
    }, 160);
    return () => clearInterval(timer);
  }, [uploading]);

  /* -------------------------------------------------------------- AI */

  const updateAi = useCallback((patch: Partial<AiState>) => setAi((a) => ({ ...a, ...patch })), []);

  const generate = useCallback(() => {
    const count = aiCountValue(ai);
    if (!count || count > tokens || (!ai.prompt.trim() && !ai.link) || ai.status === "generating") return;
    // TODO(api): POST /ai/generate { prompt, link, count }. 1 token = 1 design. Runs in the background; designs are saved in My designs.
    setTokens((t) => t - count);
    setAi((a) => ({ ...a, status: "generating", run: a.run + 1, total: count, designs: [], deselected: [], refunded: 0 }));
  }, [ai, tokens]);

  const aiRef = useRef(ai);
  useEffect(() => {
    aiRef.current = ai;
  });

  const generating = ai.status === "generating";
  useEffect(() => {
    if (!generating) return;
    const timer = setInterval(() => {
      const current = aiRef.current;
      if (current.status !== "generating") return;
      if (current.failNext && current.designs.length >= 2) {
        // The AI service didn't answer: every token comes back and the text stays in the field.
        setTokens((t) => t + current.total);
        setAi((a) => ({ ...a, status: "failed", failNext: false, designs: [], refunded: a.total }));
        return;
      }
      setAi((a) => {
        if (a.status !== "generating") return a;
        const i = a.designs.length;
        const designs = [...a.designs, { id: `ai-${a.run}-${i}`, title: aiDesignTitle(i), src: demoImage(aiDesignTitle(i)) }];
        return { ...a, designs, status: designs.length >= a.total ? "done" : "generating" };
      });
    }, AI_MS_PER_DESIGN);
    return () => clearInterval(timer);
  }, [generating]);

  const toggleAiDesign = useCallback((id: string) => {
    setAi((a) => ({ ...a, deselected: a.deselected.includes(id) ? a.deselected.filter((x) => x !== id) : [...a.deselected, id] }));
  }, []);
  const selectAllAi = useCallback((on: boolean) => {
    setAi((a) => ({ ...a, deselected: on ? [] : a.designs.map((d) => d.id) }));
  }, []);

  /* -------------------------------------------------------------- Designs for steps 2 and 3 */

  const sourceDesigns: Design[] = useMemo(() => {
    if (source === "upload") return uploads.filter((u) => u.status === "done").map((u) => ({ id: u.id, title: u.title, src: u.src }));
    if (source === "ai") return ai.status === "done" ? ai.designs.filter((d) => !ai.deselected.includes(d.id)) : [];
    const batch = readyBatches.find((b) => b.id === pickedBatchId);
    return batch ? batch.titles.map((title, i) => ({ id: `${batch.id}-${i}`, title, src: demoImage(title) })) : [];
  }, [source, uploads, ai, pickedBatchId]);

  const usingDefaultDesigns = sourceDesigns.length === 0;
  const designs: Design[] = useMemo(
    () => (usingDefaultDesigns ? DEFAULT_DESIGNS : sourceDesigns).map((d) => (titles[d.id] !== undefined ? { ...d, title: titles[d.id] } : d)),
    [usingDefaultDesigns, sourceDesigns, titles],
  );
  const productCount = designs.length * models.length;

  const setTitle = useCallback((id: string, title: string) => setTitles((t) => ({ ...t, [id]: title })), []);

  /* -------------------------------------------------------------- Stores */

  const selectedStores = connectedStores.filter((s) => selectedStoreIds.includes(s.id));

  const toggleStore = useCallback((id: string) => {
    setSelectedStoreIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }, []);

  const connectStore = useCallback(
    (channel: StoreChannel, address: string) => {
      const name = address.replace(/^https?:\/\//, "").replace(/\.myshopify\.com.*$/, "").replace(/\/.*$/, "") || address;
      const store: Store = {
        id: `${name}-${Date.now()}`,
        name,
        channel,
        url: channel === "Shopify" ? `${name}.myshopify.com` : name,
        products: 0,
        connectedAt: "Today",
      };
      // TODO(api): start the Shopify OAuth / eBay consent flow; the store is added when it comes back.
      setConnectedStores((s) => [...s, store]);
      setSelectedStoreIds((ids) => [...ids, store.id]);
      toast("Store connected");
    },
    [toast],
  );

  /* -------------------------------------------------------------- Publishing */

  const buildTargets = useCallback(
    (stores: Store[]) => {
      const failures: PublishFailure[] = [];
      const targets: PublishTarget[] = stores.map((s) => {
        const sameChannel = stores.filter((x) => x.channel === s.channel).length > 1;
        let failed = 0;
        if (s.channel === "eBay") {
          designs.forEach((d) => {
            const count = tooLongCount(d.title, models, caseType);
            if (count > 0) {
              failures.push({ designId: d.id, storeId: s.id, count, reason: PUBLISH_FAIL_REASON_TOO_LONG });
              failed += count;
            }
          });
        }
        return { storeId: s.id, label: sameChannel ? `${s.channel} · ${s.name}` : s.channel, channel: s.channel, total: productCount, done: 0, failed };
      });
      return { targets, failures };
    },
    [designs, models, caseType, productCount],
  );

  const startPublish = useCallback(() => {
    if (!selectedStores.length || !productCount || publish.status === "publishing") return;
    // TODO(api): POST /batches { designs, titles, descriptions, models, caseType, storeIds }. Publishing runs on the server in the background.
    const { targets, failures } = buildTargets(selectedStores);
    setPublish({ status: "publishing", open: true, total: productCount, targets, failures });
  }, [selectedStores, productCount, publish.status, buildTargets]);

  const publishing = publish.status === "publishing";
  useEffect(() => {
    if (!publishing) return;
    const timer = setInterval(() => {
      setPublish((p) => {
        if (p.status !== "publishing") return p;
        const targets = p.targets.map((t, i) => ({ ...t, done: Math.min(t.total, t.done + PUBLISH_PER_TICK - (i % 2)) }));
        const finished = targets.every((t) => t.done >= t.total);
        return { ...p, targets, status: finished ? "done" : "publishing" };
      });
    }, PUBLISH_MS_PER_TICK);
    return () => clearInterval(timer);
  }, [publishing]);

  // Tell the user when publishing ends while the pop-up is closed.
  const prevPublishStatus = useRef(publish.status);
  useEffect(() => {
    if (prevPublishStatus.current === "publishing" && publish.status === "done" && !publish.open) toast("Your products are live");
    prevPublishStatus.current = publish.status;
  }, [publish.status, publish.open, toast]);

  const setPublishOpen = useCallback((open: boolean) => setPublish((p) => ({ ...p, open })), []);

  const retryFailure = useCallback(
    (designId: string, storeId: string) => {
      setPublish((p) => ({ ...p, failures: p.failures.map((f) => (f.designId === designId && f.storeId === storeId ? { ...f, retrying: true } : f)) }));
      // TODO(api): POST /batches/{id}/products/retry { designId, storeId, title }.
      setTimeout(() => {
        setPublish((p) => {
          const failure = p.failures.find((f) => f.designId === designId && f.storeId === storeId);
          if (!failure) return p;
          return {
            ...p,
            failures: p.failures.filter((f) => f !== failure),
            targets: p.targets.map((t) => (t.storeId === storeId ? { ...t, failed: Math.max(0, t.failed - failure.count) } : t)),
          };
        });
        toast("Products uploaded");
      }, 1200);
    },
    [toast],
  );

  /* -------------------------------------------------------------- Source */

  const setSource = useCallback((s: Source) => setSourceState(s), []);

  /* -------------------------------------------------------------- Reset and scenarios */

  const reset = useCallback(() => {
    objectUrls.current.forEach((u) => URL.revokeObjectURL(u));
    objectUrls.current.clear();
    setSourceState("upload");
    setUploads([]);
    setUploadErrors([]);
    setAi(initialAi);
    setPickedBatchId(null);
    setModels(defaultPhoneModels);
    setCaseType("Soft case");
    setTitles({});
    setCustomDescriptions({});
    setPublish(initialPublish);
    setDescriptionModal({ open: false, designId: null });
  }, []);

  const applyScenario = useCallback(
    (scenario: Scenario) => {
      const sampleAi: Partial<AiState> = { prompt: AI_SAMPLE_PROMPT, link: AI_SAMPLE_LINK, count: 25, failNext: false, refunded: 0 };
      const fakeUploads = (ready: number, total: number): UploadItem[] =>
        Array.from({ length: total }, (_, i) => ({
          id: `sample-${i}`,
          name: `design-${i + 1}.png`,
          title: defaultDesignTitles[i % defaultDesignTitles.length],
          src: demoImage(defaultDesignTitles[i % defaultDesignTitles.length]),
          progress: i < ready ? 100 : i === ready ? 40 : 0,
          status: i < ready ? "done" : "uploading",
        }));
      switch (scenario) {
        case "uploading":
          setSourceState("upload");
          setUploadErrors([]);
          setUploads(fakeUploads(7, 12));
          break;
        case "uploaded-with-errors":
          setSourceState("upload");
          setUploads(fakeUploads(10, 10));
          setUploadErrors([
            { name: "summer-cat.jpg", reason: "only PNG files work" },
            { name: "big-sunset.png", reason: "the file is bigger than 50 MB" },
          ]);
          break;
        case "first-time":
          setSourceState("ai");
          setAi(initialAi);
          setTokens(user.tokens);
          break;
        case "generated":
        case "copy-from-a-link": {
          setSourceState("ai");
          const run = 1;
          const list = generatedDesigns(run, 25);
          setAi({ ...initialAi, ...sampleAi, status: "done", run, total: 25, designs: list, deselected: [list[10].id] });
          break;
        }
        case "generating":
          setSourceState("ai");
          setTokens(user.tokens - 25);
          setAi({ ...initialAi, ...sampleAi, status: "generating", run: 1, total: 25, designs: generatedDesigns(1, 12) });
          break;
        case "not-enough-tokens":
          setSourceState("ai");
          setTokens(10);
          setAi({ ...initialAi, ...sampleAi });
          break;
        case "generation-failed":
          // Starts a real (mock) generation that fails after two designs and returns the tokens.
          setSourceState("ai");
          setTokens(user.tokens - 25);
          setAi({ ...initialAi, ...sampleAi, status: "generating", run: 1, total: 25, failNext: true });
          break;
        case "batch-picked":
          setSourceState("batches");
          setPickedBatchId(readyBatches[0].id);
          break;
        case "no-phone-model":
          setModels([]);
          break;
        case "default-description":
          setDescriptionModal({ open: true, designId: null });
          break;
        case "no-store":
          setConnectedStores([]);
          setSelectedStoreIds([]);
          break;
        case "publishing":
        case "done": {
          const stores = connectedStoresMock.filter((s) => DEFAULT_SELECTED_STORES.includes(s.id));
          setConnectedStores(connectedStoresMock);
          setSelectedStoreIds(DEFAULT_SELECTED_STORES);
          const { targets, failures } = buildTargets(stores);
          const progress = [168, 120];
          setPublish({
            status: scenario,
            open: true,
            total: productCount,
            failures,
            targets: targets.map((t, i) => ({ ...t, done: scenario === "done" ? t.total : Math.min(t.total, progress[i] ?? 100) })),
          });
          break;
        }
      }
    },
    [buildTargets, productCount],
  );

  return {
    // step 1
    source,
    setSource,
    uploads,
    uploadErrors,
    addFiles,
    removeUpload,
    removeAllUploads,
    tokens,
    ai,
    updateAi,
    generate,
    toggleAiDesign,
    selectAllAi,
    pickedBatchId,
    setPickedBatchId,
    // step 2
    models,
    setModels,
    caseType,
    setCaseType,
    // shared
    designs,
    usingDefaultDesigns,
    productCount,
    // step 3
    setTitle,
    defaultDescription,
    setDefaultDescription,
    saveDescriptionForNext,
    setSaveDescriptionForNext,
    customDescriptions,
    setCustomDescriptions,
    descriptionModal,
    setDescriptionModal,
    connectedStores,
    selectedStoreIds,
    selectedStores,
    toggleStore,
    connectStore,
    publish,
    startPublish,
    setPublishOpen,
    retryFailure,
    // misc
    reset,
    applyScenario,
  };
}

export type CreateBatch = ReturnType<typeof useCreateBatchState>;

const CreateBatchContext = createContext<CreateBatch | null>(null);

/** Keeps the Create batch state while the user moves between the three steps. */
export function CreateBatchProvider({ children }: { children: ReactNode }) {
  const value = useCreateBatchState();
  return <CreateBatchContext.Provider value={value}>{children}</CreateBatchContext.Provider>;
}

export function useCreateBatch() {
  const ctx = useContext(CreateBatchContext);
  if (!ctx) throw new Error("useCreateBatch must be used inside <CreateBatchProvider> (src/app/(app)/create/layout.tsx)");
  return ctx;
}
