import type { Metadata } from "next";
import Link from "next/link";
import PolicyPage from "@/components/PolicyPage";

export const metadata: Metadata = { title: "Terms & Conditions | OriginTrace" };

export default function TermsPage() {
  return (
    <PolicyPage title="Terms & Conditions" related={{ href: "/privacy", label: "Read the Privacy Policy" }}>
      <section>
        <h2>Using OriginTrace</h2>
        <p>
          The public <Link href="/workspace">workspace</Link> lets you
          compare images and thumbnails or review a sample code diff. Use files you are permitted to
          handle and check any results before relying on them.
        </p>
      </section>
      <section>
        <h2>Accounts and eligibility</h2>
        <p>
          You must be 18 or older to create an account. Confirm your age yourself and separately accept
          these Terms &amp; Conditions. This applies to email and password, Google, and GitHub sign-ups.
          Keep your account credentials private.
        </p>
      </section>
      <section>
        <h2>What comparisons can show</h2>
        <p>
          The workspace can show visible changes and available file details. Use these observations as
          context for your own review or a platform report. The appropriate platform or legal process
          determines ownership, permissions, or infringement.
        </p>
      </section>
      <section>
        <h2>Copyright</h2>
        <p>
          Copyright in your work remains with its rights holders. The site copyright notice credits
          QuantumSenpai. Sample and third-party material retain their respective rights and licenses.
        </p>
      </section>
    </PolicyPage>
  );
}
