# OriginTrace account setup

The public demo works without account services. Accounts use Better Auth with PostgreSQL, Google and GitHub OAuth, and a transactional SMTP server. Account sessions and OAuth state use essential cookies. Account eligibility requires separate self-attestation of age 18 or older and acceptance of the current Terms version. Keep the draft Terms and Privacy Policy under review before production.

## Configure

Copy `apps/web/.env.example` to `apps/web/.env.local` for development. In deployment, set the same variables in the hosting platform’s server environment.

| Variable | Value |
| --- | --- |
| `AUTH_DATABASE_URL` | Dedicated PostgreSQL connection string. Configure TLS for remote databases through the connection string and provider. |
| `BETTER_AUTH_URL` | Exact OriginTrace origin, with HTTPS in production. Use the same hostname consistently in development. |
| `BETTER_AUTH_SECRET` | At least 32 random characters. Generate a secret with `openssl rand -base64 32` and store it server-side. |
| `AUTH_SMTP_URL` | Transactional SMTP connection URL. Use `smtps://` in production and encode credentials for URL use. |
| `AUTH_EMAIL_FROM` | Verified sending address for account email. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth web application credentials. |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | GitHub OAuth app credentials. |

Run `npm run auth:migrate` from `apps/web` once before serving traffic and after a Better Auth schema change. Use Node.js 22.18 or newer for the migration command. The migration should run against the selected OriginTrace account database with schema-change access.

Register these OAuth callback URLs using the exact value of `BETTER_AUTH_URL`. Create separate provider apps if deployment environments need different credentials.

| Provider | Callback |
| --- | --- |
| Google | `<origin>/api/auth/callback/google` |
| GitHub | `<origin>/api/auth/callback/github` |

Verification emails return the visitor to `/login`. Reset emails send visitors through the provider’s token check to `/reset-password`. Test delivery using the configured sender. Test sign-in, sign-up, and cancellation for each OAuth app. Login with email requires a verified address. A signup is independent of the public comparison workspace.

Google and GitHub can be configured independently. Provider accounts require a verified email. Sign in with the original method after account creation. Automatic linking between methods is disabled.

Keep credentials out of client-facing environment variables and the repository.

- [Better Auth Next.js integration](https://better-auth.com/docs/integrations/next)
- [Better Auth database and migrations](https://better-auth.com/docs/concepts/database)
- [Better Auth email flows](https://better-auth.com/docs/concepts/email)
- [Google provider setup](https://better-auth.com/docs/authentication/google)
- [GitHub provider setup](https://better-auth.com/docs/authentication/github)
