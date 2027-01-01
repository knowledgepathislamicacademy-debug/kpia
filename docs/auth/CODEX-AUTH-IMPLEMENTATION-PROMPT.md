# Authentication Implementation Scope

Use the approved Auth.js Credentials architecture in ADR-003. Keep registration email/password only, require email verification and preserve the required phone/WhatsApp field for Parent and Student registration. Implement login/logout, generic forgot-password response, single-use recovery and verification tokens, PostgreSQL rate limits, session invalidation, role/approval boundaries and branded UI states.

Remove Supabase Auth/packages/configuration and social-auth instructions. Preserve existing academy Prisma models, profile relations, Auth.js implementation and initial migration. Do not reset or migrate an unverified database; wait for the owner to configure a verified fresh Supabase development target. Use pnpm and do not deploy production without release approval.
