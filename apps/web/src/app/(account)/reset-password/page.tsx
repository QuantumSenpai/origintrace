import Link from "next/link";
import AccountForm from "@/components/account/AccountForm";
import AccountFrame from "@/components/account/AccountFrame";

export const metadata = { title: "Set a new password • OriginTrace" };

export default async function ResetPassword({ searchParams }: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;
  const valid = typeof token === "string" && token.length > 0 && !error;
  return (
    <AccountFrame title="Set a new password" description={valid ? "Choose a new password for your OriginTrace account." : "This password reset link is missing or expired."}>
      {valid ? <AccountForm mode="reset" token={token} /> : <Link className="account-back" href="/forgot-password">Request a new reset link</Link>}
    </AccountFrame>
  );
}
