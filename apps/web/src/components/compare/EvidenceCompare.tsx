"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Crop, Image as ImageIcon, Minimize2, RotateCcw, Scaling, Upload } from "lucide-react";
import ImageFrame from "@/components/compare/ImageFrame";
import Timeline, { type TimelineStep } from "@/components/compare/Timeline";
import { cn } from "@/lib/utils";
import {
  decodeImage,
  formatBytes,
  formatMime,
  sizeDelta,
  transformImage,
  validateFile,
  type ImageMeta,
  type OpId,
} from "@/lib/images";

type SourceData = { url: string; img: HTMLImageElement; meta: ImageMeta; mime: string };
type SourceState =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; data: SourceData };
type Edit = { op: OpId; url: string; meta: ImageMeta };
type Status = { tone: "ok" | "error"; message: string };

const OPS: { id: OpId; label: string; hint: string; icon: typeof Crop }[] = [
  { id: "crop", label: "Crop", hint: "Center square", icon: Crop },
  { id: "resize", label: "Resize", hint: "Longest side 800 px", icon: Scaling },
  { id: "compress", label: "Compress", hint: "JPEG quality 0.6", icon: Minimize2 },
];

const OP_LABEL: Record<OpId, string> = {
  crop: "Crop",
  resize: "Resize",
  compress: "Compress",
};

const SAMPLE_PATH = "/images/sample.png";

export default function EvidenceCompare() {
  const [source, setSource] = useState<SourceState>({ kind: "loading" });
  const [edit, setEdit] = useState<Edit | null>(null);
  const [appliedOp, setAppliedOp] = useState<OpId | null>(null);
  const [steps, setSteps] = useState<TimelineStep[]>([]);
  const [selectedStepId, setSelectedStepId] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>({ tone: "ok", message: "" });

  const requestToken = useRef(0);
  const sourceDataRef = useRef<SourceData | null>(null);
  const sampleRef = useRef<SourceData | null>(null);
  const userUrlRef = useRef<string | null>(null);
  const editUrlRef = useRef<string | null>(null);
  const createdUrlsRef = useRef<Set<string>>(new Set());
  const stepIdRef = useRef(1);

  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const addStep = useCallback((label: string, detail: string) => {
    const id = stepIdRef.current;
    stepIdRef.current += 1;
    setSteps((prev) => [...prev.slice(-4), { id, label, detail }]);
    setSelectedStepId(id);
  }, []);

  const trackUrl = useCallback((url: string) => {
    createdUrlsRef.current.add(url);
    return url;
  }, []);

  const revokeEdit = useCallback(() => {
    if (editUrlRef.current) {
      URL.revokeObjectURL(editUrlRef.current);
      createdUrlsRef.current.delete(editUrlRef.current);
      editUrlRef.current = null;
    }
  }, []);

  const runOp = useCallback(
    async (op: OpId) => {
      const data = sourceDataRef.current;
      if (!data) return;
      requestToken.current += 1;
      const token = requestToken.current;
      setStatus({ tone: "ok", message: "" });
      try {
        const result = await transformImage(data.img, op, data.mime);
        if (requestToken.current !== token) return;
        const url = trackUrl(URL.createObjectURL(result.blob));
        if (requestToken.current !== token) {
          URL.revokeObjectURL(url);
          createdUrlsRef.current.delete(url);
          return;
        }
        revokeEdit();
        editUrlRef.current = url;
        const meta: ImageMeta = {
          name: data.meta.name,
          width: result.width,
          height: result.height,
          size: result.blob.size,
          format: formatMime(result.mime),
        };
        const delta = sizeDelta(result.blob.size, data.meta.size);
        const sizePhrase = delta === "same size" ? "the same size as the original" : `${delta} than the original`;
        const detail =
          op === "crop"
            ? `Center square crop, ${meta.width} × ${meta.height} px, ${formatBytes(meta.size)} ${meta.format}, ${sizePhrase}.`
            : op === "resize"
              ? `Longest side set to 800 px, now ${meta.width} × ${meta.height} px, ${formatBytes(meta.size)} ${meta.format}, ${sizePhrase}.`
              : `Re-encoded as JPEG at quality 0.6, ${formatBytes(meta.size)}, ${sizePhrase}.`;
        setEdit({ op, url, meta });
        setAppliedOp(op);
        addStep(`${OP_LABEL[op]} applied`, detail);
        setStatus({ tone: "ok", message: `${OP_LABEL[op]} applied.` });
      } catch {
        if (requestToken.current !== token) return;
        setStatus({ tone: "error", message: "The edit could not be applied. Try again." });
        addStep("Edit failed", "The image could not be processed in this browser.");
      }
    },
    [addStep, revokeEdit, trackUrl],
  );

  const applySource = useCallback(
    (data: SourceData, label: string, detail: string) => {
      sourceDataRef.current = data;
      setSource({ kind: "ready", data });
      setStatus({ tone: "ok", message: "" });
      revokeEdit();
      setEdit(null);
      setAppliedOp(null);
      addStep(label, detail);
    },
    [addStep, revokeEdit],
  );

  const loadSample = useCallback(async () => {
    requestToken.current += 1;
    const token = requestToken.current;
    if (sampleRef.current) {
      applySource(sampleRef.current, "Sample loaded", "Bundled sample image restored.");
      await runOp("resize");
      return;
    }
    setSource({ kind: "loading" });
    try {
      const res = await fetch(SAMPLE_PATH);
      if (!res.ok) throw new Error("Sample request failed");
      const blob = await res.blob();
      const url = trackUrl(URL.createObjectURL(blob));
      const img = await decodeImage(url);
      if (requestToken.current !== token) {
        URL.revokeObjectURL(url);
        createdUrlsRef.current.delete(url);
        return;
      }
      const meta: ImageMeta = {
        name: "sample.png",
        width: img.naturalWidth,
        height: img.naturalHeight,
        size: blob.size,
        format: formatMime(blob.type),
      };
      const data: SourceData = { url, img, meta, mime: blob.type };
      sampleRef.current = data;
      applySource(
        data,
        "Sample loaded",
        `Bundled sample, ${meta.width} × ${meta.height} px, ${formatBytes(meta.size)} ${meta.format}.`,
      );
      await runOp("resize");
    } catch {
      if (requestToken.current !== token) return;
      setSource({
        kind: "error",
        message: "The sample image could not be loaded. Choose one of your own images, or try again.",
      });
      setStatus({
        tone: "error",
        message: "The sample image could not be loaded. Choose one of your own images, or try again.",
      });
      addStep("Sample unavailable", "The bundled image could not be loaded in this browser.");
    }
  }, [addStep, applySource, runOp, trackUrl]);

  const chooseFile = useCallback(
    async (file: File) => {
      const problem = validateFile(file);
      if (problem) {
        setStatus({ tone: "error", message: problem });
        addStep("File rejected", problem);
        return;
      }
      requestToken.current += 1;
      const token = requestToken.current;
      const url = URL.createObjectURL(file);
      try {
        const img = await decodeImage(url);
        if (requestToken.current !== token) {
          URL.revokeObjectURL(url);
          return;
        }
        createdUrlsRef.current.add(url);
        if (userUrlRef.current) {
          URL.revokeObjectURL(userUrlRef.current);
          createdUrlsRef.current.delete(userUrlRef.current);
        }
        userUrlRef.current = url;
        const meta: ImageMeta = {
          name: file.name,
          width: img.naturalWidth,
          height: img.naturalHeight,
          size: file.size,
          format: formatMime(file.type),
        };
        applySource(
          { url, img, meta, mime: file.type },
          "Image chosen",
          `${file.name}, ${meta.width} × ${meta.height} px, ${formatBytes(meta.size)} ${meta.format}.`,
        );
      } catch {
        URL.revokeObjectURL(url);
        if (requestToken.current !== token) return;
        setStatus({
          tone: "error",
          message: "This file could not be opened. Try a JPG, PNG, or WebP.",
        });
        addStep("File rejected", "The image could not be decoded in this browser.");
      }
    },
    [addStep, applySource],
  );

  const reset = useCallback(() => {
    requestToken.current += 1;
    if (userUrlRef.current) {
      URL.revokeObjectURL(userUrlRef.current);
      createdUrlsRef.current.delete(userUrlRef.current);
      userUrlRef.current = null;
    }
    revokeEdit();
    setEdit(null);
    setAppliedOp(null);
    if (sampleRef.current) {
      applySource(sampleRef.current, "Reset", "Back to the bundled sample.");
      void runOp("resize");
    } else {
      void loadSample();
    }
  }, [applySource, loadSample, revokeEdit, runOp]);

  useEffect(() => {
    void loadSample();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sourceReady = source.kind === "ready";
  const sourceMeta = sourceReady ? source.data.meta : null;
  const originalMetaLine = sourceMeta
    ? `${sourceMeta.name} · ${sourceMeta.width} × ${sourceMeta.height} · ${formatBytes(sourceMeta.size)} · ${sourceMeta.format}`
    : null;
  const editedMetaLine = edit
    ? `${edit.meta.width} × ${edit.meta.height} · ${formatBytes(edit.meta.size)} · ${edit.meta.format} · ${sourceMeta ? sizeDelta(edit.meta.size, sourceMeta.size) : "same size"}`
    : null;

  return (
    <section id="compare" tabIndex={-1} className="py-24 md:py-32">
      <div className="mx-auto max-w-shell px-6">
        <div data-reveal className="mb-12 max-w-2xl">
          <p className="font-meta uppercase text-accent">Local inspection</p>
          <h2 className="mt-3 text-3xl md:text-5xl">Compare an original with its edit</h2>
          <p className="mt-4 leading-relaxed text-secondary">
            Pick the bundled sample or one of your own images, apply an edit, and read the
            evidence. Everything stays in this browser tab.
          </p>
        </div>

        <div
          data-reveal
          className="grid gap-8 rounded-lg border border-line bg-surface p-5 md:p-8 lg:grid-cols-[250px_1fr]"
        >
          <aside className="flex flex-col">
            <div>
              <h3 className="text-sm font-medium text-primary">Source</h3>
              <div className="mt-3 flex flex-col gap-2">
                <label className="group inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-line bg-inset px-4 py-2.5 text-sm text-primary transition-colors hover:border-accent/60 active:bg-inset/70">
                  <Upload size={14} aria-hidden="true" />
                  Choose an image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (file) void chooseFile(file);
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => void loadSample()}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-line bg-inset px-4 py-2.5 text-sm text-primary transition-colors hover:border-accent/60 active:bg-inset/70"
                >
                  <ImageIcon size={14} aria-hidden="true" />
                  Use the sample
                </button>
              </div>
            </div>

            <div className="mt-7 border-t border-line pt-6">
              <h3 className="text-sm font-medium text-primary">Edit</h3>
              <div className="mt-3 flex flex-col gap-2" role="group" aria-label="Image edits">
                {OPS.map((op) => {
                  const Icon = op.icon;
                  const selected = appliedOp === op.id;
                  return (
                    <button
                      key={op.id}
                      type="button"
                      onClick={() => void runOp(op.id)}
                      disabled={!sourceReady}
                      aria-pressed={selected}
                      className={cn(
                        "flex items-center gap-3 rounded-md border px-4 py-2.5 text-left transition-colors disabled:pointer-events-none disabled:opacity-40",
                        selected
                          ? "border-accent/70 bg-accent/10"
                          : "border-line bg-inset hover:border-secondary/50",
                      )}
                    >
                      <Icon
                        size={15}
                        aria-hidden="true"
                        className={selected ? "text-accent" : "text-secondary"}
                      />
                      <span className="min-w-0">
                        <span className={cn("block text-sm", selected ? "text-primary" : "text-secondary")}>
                          {op.label}
                        </span>
                        <span className="block font-meta text-secondary/80">{op.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 border-t border-line pt-6">
              <button
                type="button"
                onClick={reset}
                disabled={!sourceReady}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-line px-4 py-2.5 text-sm text-secondary transition-colors hover:border-accent/60 hover:text-primary active:bg-inset disabled:pointer-events-none disabled:opacity-40"
              >
                <RotateCcw size={14} aria-hidden="true" />
                Reset to sample
              </button>
            </div>

            <p className="mt-auto pt-7 font-meta text-secondary/80">
              Files never leave this browser tab.
            </p>
          </aside>

          <div className="min-w-0">
            <div className="grid gap-5 sm:grid-cols-2">
              <ImageFrame
                label="Original"
                url={sourceReady ? source.data.url : null}
                alt={sourceMeta ? `${sourceMeta.name}, original` : "Original image"}
                meta={originalMetaLine}
                emptyHint={
                  source.kind === "loading"
                    ? "Loading the bundled sample"
                    : source.kind === "error"
                      ? "Sample unavailable"
                      : "Choose an image to begin"
                }
              />
              <ImageFrame
                label="Edited"
                url={edit?.url ?? null}
                alt={edit ? `${OP_LABEL[edit.op]} result` : "Edited image"}
                meta={editedMetaLine}
                emptyHint="Choose an edit to see the result"
              />
            </div>
            <p
              role="status"
              aria-live="polite"
              className={cn(
                "mt-4 min-h-5 font-meta",
                status.tone === "error" ? "text-danger" : "sr-only",
              )}
            >
              {status.message}
            </p>
            <Timeline steps={steps} selectedId={selectedStepId} onSelect={setSelectedStepId} />
          </div>
        </div>
      </div>
    </section>
  );
}
