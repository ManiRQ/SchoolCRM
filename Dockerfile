# deps/build stage
FROM node:22-bookworm-slim AS deps
WORKDIR /app

# better-sqlite3 compiles a native addon on install; needs a full toolchain,
# not just a bare compiler.
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 build-essential \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# runtime stage — same base image as deps, since the compiled better-sqlite3
# native addon is ABI-tied to this exact base image.
FROM node:22-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080
ENV DATABASE_URL=file:/app/data/dev.db

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/package.json ./package.json
COPY --from=deps /app/next.config.ts ./next.config.ts
COPY --from=deps /app/.next ./.next
COPY --from=deps /app/drizzle ./drizzle
COPY --from=deps /app/drizzle.config.ts ./drizzle.config.ts
COPY --from=deps /app/src/db ./src/db

RUN mkdir -p /app/data

EXPOSE 8080

# Apply the SQLite migration, then start the server. This keeps the schema
# up to date even when the container's /app/data volume is fresh.
CMD ["sh", "-c", "npx drizzle-kit migrate && npm run start"]
