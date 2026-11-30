"use client";

import Image from "next/image";
import { ArrowRight, FileImage } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./WorkflowScene.module.css";

const originalFile = "/images/field-study.webp";
const croppedFile = "/images/field-study-crop.webp";

function Original() {
  return (
    <div className={styles.originalScene}>
      <div className={styles.registration}><i /><i /><i /><i /></div>
      <div className={styles.file}>
        <FileImage size={13} aria-hidden="true" />
        <Image src={originalFile} alt="" width={1280} height={720} sizes="160px" unoptimized />
      </div>
      <p className={styles.fileDetail}>field-study.webp</p>
    </div>
  );
}

function Comparison() {
  return (
    <div className={styles.compareScene}>
      <div className={styles.before}>
        <Image src={originalFile} alt="" width={1280} height={720} sizes="190px" unoptimized />
        <i className={styles.cropMask} />
        <i className={styles.cropGuide} />
      </div>
      <div className={styles.after}>
        <Image src={croppedFile} alt="" width={720} height={720} sizes="120px" unoptimized />
      </div>
      <p className={styles.cropDetail}>Center crop · 1:1</p>
    </div>
  );
}

function Evidence() {
  return (
    <div className={styles.evidenceScene}>
      <div className={styles.evidenceSource}>
        <div className={styles.evidencePreview}>
          <Image className={styles.evidenceOriginal} src={originalFile} alt="" width={1280} height={720} sizes="70px" unoptimized />
          <i className={styles.evidenceSelection} />
          <Image className={styles.evidenceCrop} src={croppedFile} alt="" width={720} height={720} sizes="70px" unoptimized />
        </div>
      </div>
      <div className={styles.evidenceSheet}>
        <p>Crop evidence</p>
        <dl>
          <div><dt>Dimensions</dt><dd>720 × 720</dd></div>
          <div><dt>File type</dt><dd>WebP</dd></div>
        </dl>
      </div>
    </div>
  );
}

const scenes = [
  { title: "Add the original", description: "Start with your source file.", Artifact: Original },
  { title: "Compare versions", description: "See which parts of the image changed.", Artifact: Comparison },
  { title: "Review the evidence", description: "Check the result’s dimensions and format.", Artifact: Evidence },
];

export default function WorkflowScene() {
  const grid = useRef<HTMLOListElement>(null);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    const list = grid.current;
    if (!list || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-entered", "");
        observer.unobserve(entry.target);
      }
    }, { threshold: .2 });
    list.querySelectorAll("li").forEach((scene) => observer.observe(scene));
    return () => observer.disconnect();
  }, []);

  return (
    <ol className={styles.scenes} ref={grid}>
      {scenes.map(({ title, description, Artifact }, index) => (
        <li className={styles.scene} data-active={selected === index} key={title}>
          <h3>
            <button type="button" className={styles.trigger} aria-pressed={selected === index}
              onClick={() => setSelected((last) => last === index ? null : index)}>
              {title}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </h3>
          <div className={styles.artifact}><Artifact /></div>
          <p className={styles.description}>{description}</p>
        </li>
      ))}
    </ol>
  );
}
