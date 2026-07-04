# Matters Platform

This is the production-grade TypeScript monorepo platform for Matters.
Built with pnpm workspaces, Turborepo, Next.js, Expo, Fastify, tRPC, Drizzle, and Neon DB.

## Architecture Guidelines

Please refer to \`AGENTS.md\` for the mandatory architecture, privacy, and code quality rules governing this repository.

## Local Development

For setup instructions and running the project locally, please read \`docs/local-development.md\`.

## Project Structure

- \`apps/api\`: Fastify tRPC server.
- \`apps/web\`: Next.js App Router frontend.
- \`apps/mobile\`: React Native Expo mobile app.
- \`packages/core\`: Server infrastructure, Auth parsing, Logger, and tenant procedures.
- \`packages/db\`: Drizzle ORM schema and Neon DB configuration.
- \`packages/config\`: Zod-validated environment configurations.
- \`packages/types\`: Shared TypeScript types and Zod schemas.
- \`packages/ui\`: Shared UI tokens and generic UI components.
- \`packages/i18n\`: Internationalization settings and strings.
- \`packages/capabilities\`: Vertical slices of business logic (Commands/Queries/Handlers).
