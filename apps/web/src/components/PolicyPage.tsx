import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./PolicyPage.module.css";

export default function PolicyPage({
  title,
  related,
  children,
}: {
  title: string;
  related: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <main id="main" className="site-shell" tabIndex={-1}>
      <article className={styles.policy} aria-labelledby="policy-title">
        <header className={styles.header}>
          <h1 id="policy-title">{title}</h1>
          <p>Draft for review before public release.</p>
        </header>
        <div className={styles.body}>
          {children}
          <div className={styles.related}>
            <Link href={related.href}>{related.label}</Link>
          </div>
        </div>
      </article>
    </main>
  );
}
