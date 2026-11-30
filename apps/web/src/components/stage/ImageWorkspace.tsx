"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Images, SplitSquareHorizontal, Upload, RotateCcw, Crop, Scaling, Minimize2 } from "lucide-react";
import StageFrame from "@/components/stage/StageFrame";
import { cn } from "@/lib/utils";
import {
  cropRect,
  cropRemovalText,
  decodeImage,
  formatMime,
  sizeDelta,
  transformImage,
  validateFile,
  type ImageMeta,
  type OpId,
} from "@/lib/images";

type SourceData = { url: string; img: HTMLImageElement; meta: ImageMeta };
type SourceState =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; data: SourceData };
type SuspectedState =
  | { kind: "empty" }
  | { kind: "ready"; url: string; meta: ImageMeta };
type OpResult = { operation: OpId; url: string; meta: ImageMeta };
type InputMode = "simulate" | "compare";
type Status = { tone: "ok" | "error"; message: string };

const OPS: { id: OpId; label: string; icon: typeof Crop }[] = [
  { id: "crop", label: "Crop", icon: Crop },
  { id: "resize", label: "Resize", icon: Scaling },
  { id: "compress", label: "Compress", icon: Minimize2 },
];

const RESULT_LABEL: Record<OpId, string> = {
  crop: "Cropped",
  resize: "Resized",
  compress: "Compressed",
};

const INPUT_MODES = [
  { id: "simulate", label: "Simulate an edit", icon: Images },
  { id: "compare", label: "Compare two files", icon: SplitSquareHorizontal },
] as const;

const SAMPLE_PATHS: Record<"image" | "thumbnail", string> = {
  image: "/images/sample.png",
  thumbnail: "/images/thumb.png",
};

const SAMPLE_NAMES: Record<"image" | "thumbnail", string> = {
  image: "sample.png",
  thumbnail: "thumb.png",
};

type ImageWorkspaceProps = {
  mode: "image" | "thumbnail";
  frameAspect: number;
};

export default function ImageWorkspace({ mode, frameAspect }: ImageWorkspaceProps) {
  const [inputMode, setInputMode] = useState<InputMode>("simulate");
  const [source, setSource] = useState<SourceState>({ kind: "loading" });
  const [suspected, setSuspected] = useState<SuspectedState>({ kind: "empty" });
  const [activeResult, setActiveResult] = useState<OpResult | null>(null);
  const [pendingOp, setPendingOp] = useState<OpId | null>(null);
  const [openingSource, setOpeningSource] = useState(false);
  const [revealedCrop, setRevealedCrop] = useState<string>();
  const [status, setStatus] = useState<Status>({ tone: "ok", message: "" });

  const sourceToken = useRef(0);
  const editToken = useRef(0);
  const openingSourceRef = useRef(false);
  const suspectedToken = useRef(0);
  const sourceDataRef = useRef<SourceData | null>(null);
  const sampleRef = useRef<SourceData | null>(null);
  const userUrlRef = useRef<string | null>(null);
  const suspectedUrlRef = useRef<string | null>(null);
  const resultUrlRef = useRef<string | null>(null);
  const createdUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      sourceToken.current += 1;
      editToken.current += 1;
      suspectedToken.current += 1;
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const releaseUrl = useCallback((url: string) => {
    URL.revokeObjectURL(url);
    createdUrlsRef.current.delete(url);
  }, []);

  const clearResult = useCallback(() => {
    editToken.current += 1;
    if (resultUrlRef.current) releaseUrl(resultUrlRef.current);
    resultUrlRef.current = null;
    setActiveResult(null);
    setPendingOp(null);
    setRevealedCrop(undefined);
  }, [releaseUrl]);

  const runOp = useCallback(
    async (operation: OpId) => {
      const data = sourceDataRef.current;
      if (!data || openingSourceRef.current) return;
      const token = ++editToken.current;
      setPendingOp(operation);
      setStatus({ tone: "ok", message: "" });
      let url: string | undefined;
      try {
        const result = await transformImage(data.img, operation);
        if (editToken.current !== token) return;
        url = URL.createObjectURL(result.blob);
        createdUrlsRef.current.add(url);
        await decodeImage(url);
        if (editToken.current !== token) {
          releaseUrl(url);
          return;
        }
        if (resultUrlRef.current) releaseUrl(resultUrlRef.current);
        resultUrlRef.current = url;
        setActiveResult({
          operation,
          url,
          meta: {
            name: data.meta.name,
            width: result.width,
            height: result.height,
            size: result.blob.size,
            format: formatMime(result.mime),
          },
        });
        setStatus({ tone: "ok", message: `${RESULT_LABEL[operation]} result ready.` });
      } catch {
        if (url) releaseUrl(url);
        if (editToken.current !== token) return;
        setStatus({ tone: "error", message: "The edit could not be applied. Try again." });
      } finally {
        if (editToken.current === token) setPendingOp(null);
      }
    },
    [releaseUrl],
  );

  const applySource = useCallback(
    (data: SourceData) => {
      sourceDataRef.current = data;
      setSource({ kind: "ready", data });
      clearResult();
    },
    [clearResult],
  );

  const loadSample = useCallback(async () => {
    sourceToken.current += 1;
    const token = sourceToken.current;
    if (sampleRef.current) {
      applySource(sampleRef.current);
      await runOp("crop");
      return;
    }
    setSource({ kind: "loading" });
    try {
      const res = await fetch(SAMPLE_PATHS[mode]);
      if (!res.ok) throw new Error("Sample request failed");
      const [blob, img] = await Promise.all([res.blob(), decodeImage(SAMPLE_PATHS[mode])]);
      if (sourceToken.current !== token) return;
      const meta: ImageMeta = {
        name: SAMPLE_NAMES[mode],
        width: img.naturalWidth,
        height: img.naturalHeight,
        size: blob.size,
        format: formatMime(blob.type),
      };
      const data: SourceData = { url: SAMPLE_PATHS[mode], img, meta };
      sampleRef.current = data;
      applySource(data);
      await runOp("crop");
    } catch {
      if (sourceToken.current !== token) return;
      setSource({
        kind: "error",
        message: "The sample image could not be loaded. Choose one of your own images, or reset to try again.",
      });
      setStatus({
        tone: "error",
        message: "The sample image could not be loaded. Choose one of your own images, or reset to try again.",
      });
    }
  }, [applySource, mode, runOp]);

  const chooseOriginal = useCallback(
    async (file: File) => {
      const problem = validateFile(file);
      if (problem) {
        setStatus({ tone: "error", message: problem });
        return;
      }
      const token = ++sourceToken.current;
      editToken.current += 1;
      setPendingOp(null);
      openingSourceRef.current = true;
      setOpeningSource(true);
      setStatus({ tone: "ok", message: "Opening source image." });
      const url = URL.createObjectURL(file);
      try {
        const img = await decodeImage(url);
        if (sourceToken.current !== token) {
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
        applySource({ url, img, meta });
        setStatus({ tone: "ok", message: `Original set to ${file.name}.` });
      } catch {
        URL.revokeObjectURL(url);
        if (sourceToken.current !== token) return;
        const message = "This file could not be opened. Try a JPG, PNG, or WebP.";
        if (!sourceDataRef.current) setSource({ kind: "error", message });
        setStatus({ tone: "error", message });
      } finally {
        if (sourceToken.current === token) {
          openingSourceRef.current = false;
          setOpeningSource(false);
        }
      }
    },
    [applySource],
  );

  const chooseSuspected = useCallback(
    async (file: File) => {
      const problem = validateFile(file);
      if (problem) {
        setStatus({ tone: "error", message: problem });
        return;
      }
      suspectedToken.current += 1;
      const token = suspectedToken.current;
      const url = URL.createObjectURL(file);
      try {
        const img = await decodeImage(url);
        if (suspectedToken.current !== token) {
          URL.revokeObjectURL(url);
          return;
        }
        createdUrlsRef.current.add(url);
        if (suspectedUrlRef.current) {
          URL.revokeObjectURL(suspectedUrlRef.current);
          createdUrlsRef.current.delete(suspectedUrlRef.current);
        }
        suspectedUrlRef.current = url;
        setSuspected({
          kind: "ready",
          url,
          meta: {
            name: file.name,
            width: img.naturalWidth,
            height: img.naturalHeight,
            size: file.size,
            format: formatMime(file.type),
          },
        });
        setStatus({ tone: "ok", message: `Suspected copy set to ${file.name}.` });
      } catch {
        URL.revokeObjectURL(url);
        if (suspectedToken.current !== token) return;
        setStatus({
          tone: "error",
          message: "This file could not be opened. Try a JPG, PNG, or WebP.",
        });
      }
    },
    [],
  );

  const reset = useCallback(() => {
    setInputMode("simulate");
    sourceToken.current += 1;
    suspectedToken.current += 1;
    if (userUrlRef.current) {
      URL.revokeObjectURL(userUrlRef.current);
      createdUrlsRef.current.delete(userUrlRef.current);
      userUrlRef.current = null;
    }
    if (suspectedUrlRef.current) {
      URL.revokeObjectURL(suspectedUrlRef.current);
      createdUrlsRef.current.delete(suspectedUrlRef.current);
      suspectedUrlRef.current = null;
    }
    setSuspected({ kind: "empty" });
    openingSourceRef.current = false;
    setOpeningSource(false);
    if (sampleRef.current) {
      applySource(sampleRef.current);
      void runOp("crop");
    } else {
      clearResult();
      sourceDataRef.current = null;
      void loadSample();
    }
  }, [applySource, clearResult, loadSample, runOp]);

  useEffect(() => {
    void loadSample();
  }, [loadSample]);

  const sourceReady = source.kind === "ready";
  const sourceMeta = source.kind === "ready" ? source.data.meta : null;
  const activeOp = activeResult?.operation;
  const cropOverlay = sourceMeta && inputMode === "simulate" && activeOp === "crop" && activeResult
    ? cropRect(sourceMeta.width, sourceMeta.height)
    : null;
  const suspectedReady = suspected.kind === "ready";
  const suspectedMeta = suspectedReady ? suspected.meta : null;

  const resultLabel =
    inputMode === "compare"
      ? "Suspected copy"
      : activeOp
        ? `${RESULT_LABEL[activeOp]} · generated`
        : "Generated edit";
  const resultUrl = inputMode === "compare" ? (suspectedReady ? suspected.url : null) : (activeResult?.url ?? null);
  const resultMeta = inputMode === "compare" ? suspectedMeta : (activeResult?.meta ?? null);
  const resultAlt =
    inputMode === "compare"
      ? (suspectedMeta ? `${suspectedMeta.name}, suspected copy` : "Suspected copy")
      : activeOp
        ? `${RESULT_LABEL[activeOp]} result`
        : "Generated variant";

  const detail = (() => {
    if (!sourceMeta || !resultMeta) return null;
    if (inputMode === "compare") {
      return `Suspected copy is ${sizeDelta(resultMeta.size, sourceMeta.size)}.`;
    }
    if (activeOp === "crop") {
      const removal = cropRemovalText(sourceMeta.width, sourceMeta.height);
      return sourceMeta.width === sourceMeta.height ? removal : `Center crop ${removal}.`;
    }
    if (activeOp === "resize") return "Longest side set to 800 px. Aspect ratio preserved.";
    return `Re-encoded as ${resultMeta.format} at quality 0.6.`;
  })();

  function suspectedPicker(replace: boolean) {
    return (
      <label className="workspace-control workspace-upload">
        <Upload size={14} aria-hidden="true" />
        {replace ? "Replace second file" : "Choose second file"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void chooseSuspected(file);
          }}
        />
      </label>
    );
  }

  return (
    <div className="workspace-desk">
      <div className="workspace-toolbar" role="group" aria-label="Comparison controls">
        <label className="workspace-control workspace-upload workspace-upload-primary">
          <Upload size={16} aria-hidden="true" />
          {openingSource ? "Opening source…" : "Choose source"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void chooseOriginal(file);
            }}
          />
        </label>
        <div role="group" aria-label="Input mode" className="workspace-mode">
          {INPUT_MODES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (id === "compare" && pendingOp) {
                  editToken.current += 1;
                  setPendingOp(null);
                }
                setInputMode(id);
              }}
              aria-pressed={inputMode === id}
              className="workspace-control"
            >
              <Icon size={15} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {inputMode === "simulate" && (
          <div role="group" aria-label="Edits" className="workspace-edits">
            {OPS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => void runOp(id)}
                disabled={!sourceReady || openingSource}
                aria-pressed={activeOp === id}
                data-pending={pendingOp === id || undefined}
                className="workspace-control"
              >
                <Icon size={15} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        )}
        {inputMode === "compare" && suspectedReady && suspectedPicker(true)}
        <button type="button" onClick={reset} className="workspace-control workspace-reset">
          <RotateCcw size={15} aria-hidden="true" />
          Reset to sample
        </button>
      </div>

      <p role="status" className={cn(status.tone === "error" ? "workspace-error" : "sr-only")}>
        {status.message}
      </p>
      <div className="workspace-frames">
        <StageFrame
          label="Original"
          url={sourceReady ? source.data.url : null}
          alt={sourceMeta ? `${sourceMeta.name}, original` : "Original image"}
          meta={sourceMeta}
          fileLabel="Original file"
          frameAspect={frameAspect}
          empty={source.kind === "loading" ? "Loading sample…" : "Choose an image to start."}
        >
          {cropOverlay && sourceMeta && activeResult && sourceMeta.width !== sourceMeta.height && (
            <div
              aria-hidden="true"
              key={activeResult.url}
              className="workspace-crop"
              data-entering={revealedCrop !== activeResult.url || undefined}
              onAnimationEnd={() => setRevealedCrop(activeResult.url)}
              style={{
                left: `${(cropOverlay.x0 / sourceMeta.width) * 100}%`,
                top: `${(cropOverlay.y0 / sourceMeta.height) * 100}%`,
                width: `${(cropOverlay.size / sourceMeta.width) * 100}%`,
                height: `${(cropOverlay.size / sourceMeta.height) * 100}%`,
              }}
            />
          )}
        </StageFrame>
        <StageFrame
          label={resultLabel}
          url={resultUrl}
          alt={resultAlt}
          meta={resultMeta}
          fileLabel="Result file"
          frameAspect={frameAspect}
          busy={inputMode === "simulate" && pendingOp !== null}
          empty={inputMode === "compare"
            ? <div className="workspace-empty-action"><p>Inspect another image alongside your source.</p>{suspectedPicker(false)}</div>
            : pendingOp || source.kind === "loading" ? "Preparing result…" : "Apply an edit to see the result."}
        />
      </div>

      <div className="workspace-notes">
        {detail && <p>{detail}</p>}
        <p>Files stay in this browser. <Link href="/preview">View example</Link></p>
      </div>
    </div>
  );
}
