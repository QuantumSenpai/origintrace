import AccountForm from "@/components/account/AccountForm";
import AccountFrame from "@/components/account/AccountFrame";

export const metadata = { title: "Sign in • OriginTrace" };

export default async function Login({ searchParams }: {
  searchParams: Promise<{ error?: string; verified?: string; reset?: string }>;
}) {
  const { error, verified, reset } = await searchParams;
  const status = typeof error === "string" && error
    ? { error: true, text: error === "configuration" ? "Account services are being configured."
        : error === "email_not_verified" ? "The provider needs a verified email address to continue." : error === "access_denied" ? "Sign-in was cancelled. You can try again."
          : error.toLowerCase().includes("signup") || error.toLowerCase().includes("sign_up")
            ? "Create an account with this provider before signing in."
            : "This sign-in or verification could not be completed. Try again or use a fresh link." }
    : verified || reset ? { error: false, text: verified ? "Email verified. Sign in to continue." : "Password updated. Sign in with your new password." } : undefined;
  return (
    <AccountFrame title="Sign in" description="Use the method you signed up with.">
      <AccountForm mode="login" initialStatus={status} />
    </AccountFrame>
  );
}
