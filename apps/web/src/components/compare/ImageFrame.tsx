"use client";

import { AnimatePresence, motion } from "framer-motion";
import { durations, easing } from "@/lib/motion";

type ImageFrameProps = {
  label: string;
  url: string | null;
  alt: string;
  meta: string | null;
  emptyHint: string;
};

export default function ImageFrame({ label, url, alt, meta, emptyHint }: ImageFrameProps) {
  return (
    <figure className="min-w-0">
      <figcaption className="mb-2 font-meta uppercase text-secondary/80">{label}</figcaption>
      <div className="relative aspect-[16/10] overflow-hidden rounded-md border border-line bg-page/50">
        {url ? (
          <AnimatePresence initial={false}>
            <motion.img
              key={url}
              src={url}
              alt={alt}
              decoding="async"
              className="absolute inset-0 h-full w-full object-contain"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: durations.panel, ease: easing.standard }}
            />
          </AnimatePresence>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
            <p className="font-meta text-secondary/80">{emptyHint}</p>
          </div>
        )}
      </div>
      {meta ? (
        <p className="mt-2 truncate font-meta text-secondary/80">{meta}</p>
      ) : (
        <p className="mt-2 font-meta text-secondary/70">No metadata yet</p>
      )}
    </figure>
  );
}
