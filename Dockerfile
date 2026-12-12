# syntax=docker/dockerfile:1
# Dobry Trop — obraz kontenera (opcjonalny, własne hostowanie / docker_context).
# Render render.yaml używa natywnego runtimes node (bez standalone i bez tego Dockerfile).
# Build: docker build -t dobry-trop .
# Uruchom: DATABASE_URL=... NEXT_PUBLIC_APP_URL=... docker run -p 3000:3000 dobry-trop

FROM node:24-alpine AS deps
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts

FROM node:24-alpine AS builder
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=builder /app/.next .next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
EXPOSE 3000
CMD ["sh", "-c", "exec next start -p \"$PORT\""]
