# Suggested Project Structure

This is a target direction, not an instruction to create every directory immediately. Audit the current repository and adapt rather than replacing working structure.

```text
.
├── AGENTS.md
├── AGENTS_AUTH_ADDENDUM.md
├── README.md
├── package.json
├── pnpm-lock.yaml
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── public/
│   ├── images/
│   └── brand/
├── docs/
│   ├── PROJECT_OVERVIEW.md
│   ├── PRODUCT_REQUIREMENTS.md
│   ├── architecture/
│   ├── database/
│   ├── security/
│   ├── modules/
│   ├── integrations/
│   ├── ui/
│   ├── operations/
│   ├── references/
│   └── auth/
└── src/
    ├── app/
    │   ├── (marketing)/
    │   ├── (auth)/
    │   ├── (portal)/
    │   └── api/
    ├── components/
    │   ├── ui/
    │   └── shared/
    ├── features/
    │   ├── auth/
    │   ├── programmes/
    │   ├── students/
    │   ├── tutors/
    │   └── ...
    ├── lib/
    │   ├── auth/
    │   ├── db/
    │   ├── storage/
    │   └── integrations/
    ├── server/
    │   ├── services/
    │   └── policies/
    ├── config/
    ├── hooks/
    ├── types/
    └── styles/
```

## Boundary guidance

- `app/` owns routing, layouts and thin route composition.
- `features/` owns feature UI, schemas, types and client-safe logic.
- `server/` owns business services and server-only policies.
- `lib/` owns shared infrastructure clients.
- `components/ui/` contains shadcn-generated primitives; avoid editing generated primitives unnecessarily.
- Do not import server-only modules into Client Components.
- Avoid circular imports between features.
