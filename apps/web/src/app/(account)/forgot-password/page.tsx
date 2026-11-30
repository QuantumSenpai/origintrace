import Link from "next/link";
import AccountForm from "@/components/account/AccountForm";
import AccountFrame from "@/components/account/AccountFrame";

export const metadata = { title: "Password reset • OriginTrace" };

export default function ForgotPassword() {
  return (
    <AccountFrame title="Reset your password" description="Enter your account email to request a password reset link.">
      <AccountForm mode="forgot" />
      <Link className="account-back" href="/login">Back to sign in</Link>
    </AccountFrame>
  );
}
