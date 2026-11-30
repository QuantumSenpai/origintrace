import type { Metadata } from "next";
import Link from "next/link";
import PolicyPage from "@/components/PolicyPage";

export const metadata: Metadata = { title: "Privacy Policy | OriginTrace" };

export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy Policy" related={{ href: "/terms", label: "Read the Terms & Conditions" }}>
      <section>
        <h2>Files you compare</h2>
        <p>
          The public <Link href="/workspace">workspace</Link> processes the image and thumbnail files
          you select in your browser. OriginTrace receives no copy of these selections. The Code tab
          displays a fixed example and asks for no source code.
        </p>
      </section>
      <section>
        <h2>Account information</h2>
        <p>
          If you register, OriginTrace uses your name, email address, age confirmation, and Terms
          acceptance to manage your account. Email sign-in uses a password hash. The account service
          stores account, session, and verification records. The email delivery service receives
          the address and message needed to deliver a verification or reset link.
        </p>
        <p>
          If you choose Google or GitHub, the selected provider handles your sign-in and shares
          the account identity and profile details required to complete it. The provider’s own
          privacy policy applies on its service.
        </p>
      </section>
      <section>
        <h2>Cookies and browser storage</h2>
        <p>
          Essential cookies support sign-in and maintain your session. Your cookie choice is stored
          locally in your browser. This site currently uses no optional analytics or advertising
          scripts. You can reopen Cookie settings in the footer at any time.
        </p>
      </section>
      <section>
        <h2>Managing your information</h2>
        <p>
          Sign out to end your current account session. You can clear browser site data to remove
          cookies and the locally saved preference.
        </p>
      </section>
    </PolicyPage>
  );
}
