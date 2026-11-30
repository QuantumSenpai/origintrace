import { getAuth } from "@/lib/auth";
import { isMailConfigured, isProviderConfigured, signupConsent } from "@/lib/auth/options";

const callbacks = new Set(["callback/google", "callback/github", "verify-email"]);

function problem(message: string, status: number, code?: string) {
  return Response.json({ message, code }, { status, headers: { "Cache-Control": "no-store" } });
}

type Context = { params: Promise<{ path: string[] }> };

export async function GET(request: Request, context: Context) {
  const { path } = await context.params;
  if (!callbacks.has(path.join("/")) && !(path[0] === "reset-password" && path.length === 2)) {
    return problem("Not found.", 404);
  }
  const auth = getAuth();
  if (auth) return auth.handler(request);
  return Response.redirect(new URL("/login?error=configuration", request.url), 303);
}

export async function POST(request: Request, context: Context) {
  const { path } = await context.params;
  const action = path.join("/");
  if (!["sign-in/email", "sign-up/email", "sign-in/social", "request-password-reset", "reset-password", "sign-out"].includes(action)) {
    return problem("Not found.", 404);
  }

  const auth = getAuth();
  if (!auth) return problem("Account services are unavailable while authentication is being configured.", 503);

  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return problem("Expected JSON data.", 415);
  }
  const raw = await request.text();
  if (raw.length > 8192) return problem("Request is too large.", 413);
  let input: Record<string, unknown>;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid request");
    input = parsed;
  } catch {
    return problem("Invalid request.", 400);
  }

  const isSignup = action === "sign-up/email" || (action === "sign-in/social" && input.requestSignUp === true);
  if (isSignup && (input.ageAttested !== true || input.termsAccepted !== true)) {
    return problem("Confirm you are 18 or older and accept the Terms & Conditions to create an account.", 400);
  }

  let body: Record<string, unknown> = {};
  switch (action) {
    case "sign-in/email":
      body = { email: input.email, password: input.password, callbackURL: "/login?verified=1" };
      break;
    case "sign-up/email":
      if (!isMailConfigured()) return problem("Verification email is unavailable while delivery is being configured.", 503);
      body = { name: typeof input.email === "string" ? input.email.split("@")[0] || "OriginTrace member" : "",
        email: input.email, password: input.password, callbackURL: "/login?verified=1" };
      break;
    case "sign-in/social": {
      const provider = input.provider;
      if (provider !== "google" && provider !== "github") return problem("Unknown provider.", 400);
      if (!isProviderConfigured(provider)) return problem("This sign-in provider is being configured.", 503);
      const entry = isSignup ? "/signup" : "/login";
      body = { provider, requestSignUp: isSignup, callbackURL: "/account", errorCallbackURL: entry };
      break;
    }
    case "request-password-reset":
      if (!isMailConfigured()) return problem("Password reset email is unavailable while delivery is being configured.", 503);
      body = { email: input.email, redirectTo: "/reset-password" };
      break;
    case "reset-password":
      body = { token: input.token, newPassword: input.newPassword };
      break;
  }

  // Rebuild the request with only application-owned callback URLs and recognized fields.
  const headers = new Headers(request.headers);
  headers.delete("content-length");
  const providerRequest = new Request(request.url, { method: "POST", headers, body: JSON.stringify(body) });
  return signupConsent.run(isSignup, () => auth.handler(providerRequest));
}
