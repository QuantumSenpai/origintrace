import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AccountForm from "@/components/account/AccountForm";
import AccountFrame from "@/components/account/AccountFrame";
import { getEligibleSession } from "@/lib/auth";

export const metadata = { title: "Account • OriginTrace" };

export default async function Account() {
  const session = await getEligibleSession(await headers());
  if (!session) redirect("/login");
  return (
    <AccountFrame title="Your account" description={`Signed in as ${session.user.email}`}>
      <AccountForm mode="account" />
    </AccountFrame>
  );
}
