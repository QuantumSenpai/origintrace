"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Brand from "./Brand";
import { CookieSettingsButton } from "./CookiePreferences";
import FooterArtwork from "./FooterArtwork";
import styles from "./Footer.module.css";

export default function Footer() {
  const home = usePathname() === "/";

  return (
    <footer className={`site-footer ${home ? styles.home : styles.compact}`} data-treatment={home ? "home" : "compact"}>
      <div className="site-shell">
        <div className={styles.content}>
          <div className={styles.brand}>
            <Brand />
            {home && <p>Compare original work and document visible changes.</p>}
          </div>
          <nav className={styles.links} aria-label="Product">
            <h2>Product</h2>
            <Link href="/#walkthrough">How it works</Link>
            <Link href="/workspace">Workspace</Link>
            <Link href="/#faq">FAQ</Link>
          </nav>
          <nav className={styles.links} aria-label="Legal">
            <h2>Legal</h2>
            <Link href="/terms">Terms &amp; Conditions</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <CookieSettingsButton />
          </nav>
        </div>
      </div>
      {home && <FooterArtwork />}
      <div className={`site-shell ${styles.bottom}`}>
        <p>© {new Date().getUTCFullYear()} QuantumSenpai</p>
      </div>
    </footer>
  );
}
