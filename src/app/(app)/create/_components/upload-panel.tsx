"use client";

import { useRef, useState, type DragEvent } from "react";
import { UploadIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { UPLOAD_LIMITS } from "@/lib/mock/create";
import { useCreateBatch } from "./create-batch-context";
import { ProgressBar, Tile } from "./step-shell";

/** Figma: Create batch 1 – Upload my own (+ uploading, uploaded with errors). */
export function UploadPanel() {
  const { uploads, uploadErrors, addFiles, removeUpload, removeAllUploads } = useCreateBatch();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const browse = () => inputRef.current?.click();
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };
  const dropProps = {
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      if (!dragging) setDragging(true);
    },
    onDragLeave: (e: DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
    },
    onDrop,
  };

  const ready = uploads.filter((u) => u.status === "done").length;
  const isUploading = ready < uploads.length;
  const hasFiles = uploads.length > 0 || uploadErrors.length > 0;

  const input = (
    <input
      ref={inputRef}
      type="file"
      accept={`${UPLOAD_LIMITS.accept},.png`}
      multiple
      hidden
      onChange={(e) => {
        if (e.target.files?.length) addFiles(e.target.files);
        e.target.value = "";
      }}
    />
  );

  const dropzoneBorder = cn("rounded-card border-[1.5px] border-dashed border-coral-500 transition-colors", dragging && "border-solid bg-coral-50");

  if (!hasFiles) {
    return (
      <div {...dropProps} className={cn(dropzoneBorder, "flex flex-col items-center justify-center gap-5 px-4 py-8 sm:py-12")}>
        {input}
        <span className="flex size-20 items-center justify-center rounded-full bg-coral-50">
          <UploadIcon size={44} />
        </span>
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="type-card text-navy-900">Drag & drop PNG files here</p>
          <p className="type-14 text-grey-600">Up to {UPLOAD_LIMITS.maxFiles} at once</p>
        </div>
        <Button onClick={browse}>Browse files</Button>
      </div>
    );
  }

  return (
    <>
      <div {...dropProps} className={cn(dropzoneBorder, "flex flex-wrap items-center gap-x-5 gap-y-4 px-4 py-4 sm:flex-nowrap sm:px-6 sm:py-5")}>
        {input}
        <span className="flex size-[52px] shrink-0 items-center justify-center rounded-full bg-coral-50">
          <UploadIcon size={30} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="type-card text-navy-900">{dragging ? "Drop the files here" : "Add more files"}</p>
          <p className="type-14 text-grey-600">PNG, up to {UPLOAD_LIMITS.maxFiles} at once, 50 MB each</p>
        </div>
        <Button variant="outline" onClick={browse} className="max-sm:w-full">
          Browse files
        </Button>
      </div>

      <section className="flex flex-col gap-4" aria-live="polite">
        {isUploading ? (
          <>
            <h2 className="type-card text-navy-900">Uploading {uploads.length} designs…</h2>
            <ProgressBar value={ready} max={uploads.length} label="Upload progress" />
            <p className="type-14 text-grey-600">
              {ready} of {uploads.length} ready
            </p>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2 className="type-card text-navy-900">
              {ready} {ready === 1 ? "design" : "designs"} uploaded
            </h2>
            <button type="button" onClick={removeAllUploads} className="py-2.5 type-14-bold text-teal-500 hover:text-teal-600 sm:py-0">
              Remove all
            </button>
          </div>
        )}

        {uploadErrors.length > 0 && (
          <div role="alert" className="flex flex-col gap-2 rounded-card bg-red-50 px-5 py-4">
            <p className="type-15-bold text-red-500">
              {uploadErrors.length} {uploadErrors.length === 1 ? "file was" : "files were"} not uploaded
            </p>
            {uploadErrors.map((e, i) => (
              <p key={`${e.name}-${i}`} className="flex flex-wrap gap-x-1.5 type-14 text-navy-900">
                <span className="break-all type-14-semibold">{e.name}</span>
                <span>- {e.reason}</span>
              </p>
            ))}
          </div>
        )}

        {uploads.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5">
            {uploads.map((u) => (
              <li key={u.id} className="group relative">
                <Tile src={u.status === "done" ? u.src : undefined} alt={u.title} className={cn("h-[165px] transition-opacity", u.status !== "done" && "opacity-45")} />
                {u.status === "done" && (
                  <button
                    type="button"
                    onClick={() => removeUpload(u.id)}
                    aria-label={`Remove ${u.name}`}
                    className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-white text-[13px] font-bold text-grey-600 opacity-0 shadow-dropdown transition-opacity before:absolute before:-inset-1.5 before:content-[''] hover:text-red-500 focus-visible:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
                  >
                    ✕
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
