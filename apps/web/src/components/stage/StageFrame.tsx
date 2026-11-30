import type { ReactNode } from "react";
import { formatBytes, type ImageMeta } from "@/lib/images";

type StageFrameProps = {
  label: string;
  url: string | null;
  alt: string;
  meta: ImageMeta | null;
  fileLabel: string;
  children?: ReactNode;
  empty?: ReactNode;
  busy?: boolean;
  frameAspect: number;
};

export default function StageFrame({ label, url, alt, meta, fileLabel, children, empty, busy, frameAspect }: StageFrameProps) {
  const contentStyle =
    meta === null
      ? undefined
      : meta.width / meta.height >= frameAspect
        ? { width: "100%", aspectRatio: `${meta.width} / ${meta.height}` }
        : { height: "100%", aspectRatio: `${meta.width} / ${meta.height}` };

  return (
    <figure className="workspace-frame">
      <figcaption>
        <span>{label}</span>
        {frameAspect === 16 / 9 && <span className="workspace-frame-ratio">16:9 frame</span>}
      </figcaption>
      <div className="workspace-mat" aria-busy={busy || undefined} style={{ aspectRatio: frameAspect }}>
        {url && meta ? (
          <div key={url} className="workspace-mat-layer">
            <div className="relative overflow-hidden" style={contentStyle}>
              {/* Local blob URLs are decoded by the browser. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={alt} className="h-full w-full object-contain" />
              {children}
            </div>
          </div>
        ) : (
          <div className="workspace-frame-empty">
            {empty}
          </div>
        )}
      </div>
      {meta && (
        <dl className="workspace-file-meta">
          <dt className="sr-only">{fileLabel}</dt>
          <dd>
            <span className="workspace-file-name">{meta.name}</span>
            <span>{meta.width} × {meta.height} · {meta.format} · {formatBytes(meta.size)}</span>
          </dd>
        </dl>
      )}
    </figure>
  );
}
