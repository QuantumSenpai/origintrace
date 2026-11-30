import type { ReactNode } from "react";
import "./account.css";

export default function AccountFrame({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main id="main" tabIndex={-1} className="account-screen site-shell">
      <section className="account-sheet" aria-labelledby="account-title">
        <div className="account-copy">
          <h1 id="account-title"><span>{title}</span></h1>
          <p className="account-intro">{description}</p>
        </div>
        <div className="account-fields">{children}</div>
      </section>
    </main>
  );
}
