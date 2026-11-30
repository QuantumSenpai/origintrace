import "server-only";

import { betterAuth } from "better-auth";
import { buildAuthOptions, termsVersion } from "./options";

function configureAuth() {
  const options = buildAuthOptions();
  return options ? betterAuth(options) : null;
}

let auth: ReturnType<typeof configureAuth> | undefined;

export function getAuth() {
  if (auth === undefined) auth = configureAuth();
  return auth;
}

export async function getEligibleSession(headers: Headers) {
  const session = await getAuth()?.api.getSession({ headers });
  const user = session?.user;
  return user?.emailVerified && user.ageAttestedAt && user.termsAcceptedAt && user.termsVersion === termsVersion
    ? session
    : null;
}
