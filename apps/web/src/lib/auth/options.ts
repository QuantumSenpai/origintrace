import { AsyncLocalStorage } from "node:async_hooks";
import type { BetterAuthOptions } from "better-auth";
import { addOAuthServerContext, APIError, createAuthMiddleware, getOAuthState } from "better-auth/api";
import nodemailer from "nodemailer";
import { Pool } from "pg";

export const signupConsent = new AsyncLocalStorage<boolean>();
export const termsVersion = "2026-11-29";
export const providers = ["google", "github"] as const;
export type Provider = (typeof providers)[number];

function providerConfig(provider: Provider) {
  const prefix = provider.toUpperCase();
  const clientId = process.env[`${prefix}_CLIENT_ID`];
  const clientSecret = process.env[`${prefix}_CLIENT_SECRET`];
  return clientId && clientSecret ? { clientId, clientSecret, requireEmailVerification: true, disableImplicitSignUp: true } : undefined;
}

export function isProviderConfigured(provider: Provider) {
  return Boolean(providerConfig(provider));
}

export function isMailConfigured() {
  return Boolean(process.env.AUTH_SMTP_URL && process.env.AUTH_EMAIL_FROM);
}

export function buildAuthOptions() {
  const databaseUrl = process.env.AUTH_DATABASE_URL;
  const baseURL = process.env.BETTER_AUTH_URL;
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!databaseUrl || !baseURL || !secret || secret.length < 32 || !URL.canParse(baseURL)) return null;
  const origin = new URL(baseURL);
  if (origin.origin !== baseURL.replace(/\/$/, "") || !/^https?:$/.test(origin.protocol)) return null;

  const mailer = isMailConfigured() ? nodemailer.createTransport(process.env.AUTH_SMTP_URL!) : null;
  async function sendMail(to: string, subject: string, url: string) {
    if (!mailer) throw new Error("Transactional email is unavailable.");
    await mailer.sendMail({ from: process.env.AUTH_EMAIL_FROM, to, subject, text: `${subject}\n\n${url}\n\nIf you didn't request this, you can ignore this email.` });
  }

  return {
    appName: "OriginTrace",
    baseURL: origin.origin,
    secret,
    onAPIError: { errorURL: new URL("/login", origin).href },
    database: new Pool({ connectionString: databaseUrl, max: 4 }),
    rateLimit: { enabled: true, storage: "database" },
    user: {
      additionalFields: {
        ageAttestedAt: { type: "string", required: false, input: false },
        termsAcceptedAt: { type: "string", required: false, input: false },
        termsVersion: { type: "string", required: false, input: false },
      },
    },
    account: {
      encryptOAuthTokens: true,
      accountLinking: { enabled: false },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === "/sign-in/social" && signupConsent.getStore() === true) {
          await addOAuthServerContext({ originTraceEligibility: termsVersion });
        }
      }),
    },
    databaseHooks: {
      user: {
        create: {
          before: async (_user, ctx) => {
            const eligible = ctx?.path === "/sign-up/email"
              ? signupConsent.getStore() === true
              : ctx?.path === "/callback/:id" &&
                (await getOAuthState())?.serverContext?.originTraceEligibility === termsVersion;
            if (!eligible) {
              throw new APIError("BAD_REQUEST", { message: "Age confirmation and Terms acceptance are required." });
            }
            const now = new Date().toISOString();
            return { data: { ageAttestedAt: now, termsAcceptedAt: now, termsVersion } };
          },
        },
      },
    },
    socialProviders: { google: providerConfig("google"), github: providerConfig("github") },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 12,
      requireEmailVerification: true,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => sendMail(user.email, "Reset your OriginTrace password", url),
    },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: isMailConfigured(),
      sendVerificationEmail: async ({ user, url }) => sendMail(user.email, "Verify your OriginTrace email address", url),
    },
  } satisfies BetterAuthOptions;
}
