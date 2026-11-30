"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Code2, Crop, Focus } from "lucide-react";
import { useState } from "react";
import { CODE_SAMPLE } from "@/components/stage/codeSample";
import styles from "./Tools.module.css";

const tools = [
  { id: "image", title: "Image comparison", description: "Try a crop, resize or compression, or compare two files side by side.", action: "Compare images" },
  { id: "thumbnail", title: "Thumbnail comparison", description: "See which details stay in view when you reframe a thumbnail.", action: "Compare thumbnails" },
  { id: "code", title: "Code comparison", description: "Follow a line-numbered sample diff between two snippets.", action: "View the code sample" },
] as const;

function ImagePreview() {
  const [active, setActive] = useState(false);
  return (
    <figure className={styles.preview} data-active={active}>
      <div className={styles.media}>
        <Image src="/images/field-study.webp" alt="A radio dish and a figure on a desert plain" width={1280} height={720} unoptimized />
        <div className={styles.cropMat} aria-hidden="true" />
        <div className={styles.cropBoundary} aria-hidden="true"><i /><i /></div>
      </div>
      <figcaption className={styles.caption}>
        <button type="button" aria-pressed={active} onClick={() => setActive(!active)}>
          <Crop size={16} aria-hidden="true" /> Example crop · 1:1
        </button>
        <span>Field study</span>
      </figcaption>
    </figure>
  );
}

function ThumbnailPreview() {
  const [active, setActive] = useState(false);
  return (
    <figure className={`${styles.preview} ${styles.thumbnail}`} data-active={active}>
      <div className={styles.thumbnailFrame}>
        <Image src="/images/thumb.png" alt="City Lights sample thumbnail, with a pixel-art skyline beneath a moon" width={1280} height={720} unoptimized />
        <div className={styles.thumbnailGuides} aria-hidden="true"><i /><i /><i /><i /></div>
      </div>
      <figcaption className={styles.caption}>
        <button type="button" aria-pressed={active} onClick={() => setActive(!active)}>
          <Focus size={16} aria-hidden="true" /> Tighter framing · 16:9
        </button>
        <span>City Lights</span>
      </figcaption>
    </figure>
  );
}

function CodePreview() {
  const [active, setActive] = useState(false);
  const sample = [CODE_SAMPLE.original[1], CODE_SAMPLE.original[2], CODE_SAMPLE.variant[2], CODE_SAMPLE.original[3]];
  return (
    <figure className={`${styles.preview} ${styles.code}`} data-active={active}>
      <figcaption className={styles.caption}>
        <button type="button" aria-pressed={active} onClick={() => setActive(!active)}>
          <Code2 size={16} aria-hidden="true" /> Highlight changed lines
        </button>
        <span>Sample · {CODE_SAMPLE.filename.split("/").at(-1)}</span>
      </figcaption>
      <pre className={styles.codeScroll} tabIndex={0} aria-label="Sample code diff"><code>{sample.map((line, index) => (
        <span key={index} className={index === 1 ? styles.removed : index === 2 ? styles.added : undefined}>
          <span aria-hidden="true">{line.n}</span><span>{index === 1 ? "−" : index === 2 ? "+" : " "}</span>{line.code}
        </span>
      ))}</code></pre>
    </figure>
  );
}

const previews = { image: ImagePreview, thumbnail: ThumbnailPreview, code: CodePreview };

export default function Tools() {
  return (
    <section id="tools" tabIndex={-1} className={`home-section ${styles.section}`} aria-labelledby="tools-heading">
      <h2 id="tools-heading" className="section-title">Tools</h2>
      {tools.map((tool) => {
        const Preview = previews[tool.id];
        return (
          <article className={`tool-row ${styles.row}`} key={tool.id}>
            <div className={styles.copy}>
              <h3>{tool.title}</h3>
              <p>{tool.description}</p>
              <Link className="text-action" href={`/workspace?tool=${tool.id}`}>
                {tool.action} <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <Preview />
          </article>
        );
      })}
    </section>
  );
}
