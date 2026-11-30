import AccountForm from "@/components/account/AccountForm";
import AccountFrame from "@/components/account/AccountFrame";

export const metadata = { title: "Create an account • OriginTrace" };

export default async function Signup({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <AccountFrame title="Create an account" description="Use Google, GitHub, or your email address to join OriginTrace.">
      <AccountForm mode="signup" initialStatus={error ? { error: true,
        text: error === "email_not_verified" ? "The provider needs a verified email address to continue." : error === "access_denied" ? "Sign-up was cancelled. You can try again." : "This sign-up could not be completed. Try again or sign in if you already have an account." } : undefined} />
    </AccountFrame>
  );
}
