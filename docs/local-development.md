# Local Development

## Prerequisites

- Node.js >= 22.22.1
- pnpm 10.30.3

## Setup

1. **Install dependencies**

   ```sh
   pnpm install
   ```

2. **Environment Variables**
   Copy `.env.development.example` to `.env.development` and populate placeholders (Neon keys, Clerk keys).

   ```sh
   cp .env.development.example .env.development
   ```

3. **Database Setup**

   ```sh
   pnpm db:generate
   pnpm db:migrate
   ```

4. **Run Dev Servers**
   ```sh
   pnpm dev
   ```
