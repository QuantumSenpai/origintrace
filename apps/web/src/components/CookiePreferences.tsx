"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./CookiePreferences.module.css";

const preferenceKey = "origintrace:cookie-preferences:v1";
const openSettings = "origintrace:open-cookie-settings";
type Choice = "accept-all" | "reject-all" | "essential-only";

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(openSettings))}>
      Cookie settings
    </button>
  );
}

export default function CookiePreferences() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [choice, setChoice] = useState<Choice | null>();
  const showBanner = choice === null;

  useEffect(() => {
    function open() {
      const dialog = dialogRef.current;
      if (dialog && !dialog.open) dialog.showModal();
    }

    function readPreference() {
      try {
        const saved = localStorage.getItem(preferenceKey);
        setChoice(saved === "accept-all" || saved === "reject-all" || saved === "essential-only" ? saved : null);
      } catch {
        setChoice(null);
      }
    }

    readPreference();
    window.addEventListener(openSettings, open);
    window.addEventListener("storage", readPreference);
    return () => {
      window.removeEventListener(openSettings, open);
      window.removeEventListener("storage", readPreference);
    };
  }, []);

  function save(choice: Choice) {
    try {
      localStorage.setItem(preferenceKey, choice);
    } catch {
      // Apply for this page even when the browser blocks storage.
    }
    dialogRef.current?.close();
    setChoice(choice);
  }

  return (
    <>
      <aside className={styles.banner} data-visible={showBanner} inert={!showBanner} aria-labelledby="cookie-banner-title">
        <div className={styles.bannerContent}>
          <div className={styles.bannerCard}>
            <h2 id="cookie-banner-title">Cookie preferences</h2>
            <p>Essential cookies keep accounts working. Your choice is saved in this browser. <Link href="/privacy">Privacy Policy</Link></p>
            <div className={styles.actions}>
              <button type="button" onClick={() => save("accept-all")}>Accept all</button>
              <button type="button" onClick={() => save("reject-all")}>Reject all</button>
              <button type="button" className={styles.customize} onClick={() => dialogRef.current?.showModal()}>Customize</button>
            </div>
          </div>
        </div>
      </aside>
      <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="cookie-settings-title" aria-describedby="cookie-settings-description">
        <div className={styles.heading}>
          <h2 id="cookie-settings-title">Cookie settings</h2>
          <button type="button" className={styles.close} aria-label="Close cookie settings" onClick={() => dialogRef.current?.close()}>
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <p id="cookie-settings-description">OriginTrace currently uses no optional cookies or tracking scripts.</p>
        <dl className={styles.category}>
          <div>
            <dt>Essential</dt>
            <dd>Always active</dd>
          </div>
          <div>
            <dt className="sr-only">Purpose</dt>
            <dd>Keep account sessions and sign-in working, and remember your preference on this browser.</dd>
          </div>
        </dl>
        <div className={styles.actions}>
          <button type="button" onClick={() => save("accept-all")}>Accept all</button>
          <button type="button" onClick={() => save("reject-all")}>Reject all</button>
          <button type="button" onClick={() => save("essential-only")}>Save preferences</button>
        </div>
      </dialog>
    </>
  );
}

