FROM node:22 AS build

WORKDIR /app

ENV DATABASE_URL=:memory: \
    ORIGIN=http://localhost:8080 \
    BETTER_AUTH_SECRET=placeholder

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build \
  && npm prune --omit=dev --ignore-scripts

FROM node:22-slim AS runtime

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=8080 \
    DATABASE_URL=/data/myusic.db \
    IMAGE_CACHE_DIR=/data/cache/images

WORKDIR /app

COPY --from=build --chown=node:node /app/build ./build
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/package.json ./package.json
COPY --from=build --chown=node:node /app/drizzle ./drizzle

RUN mkdir -p /data && chown node:node /data
VOLUME /data

USER node

EXPOSE 8080

CMD ["node", "build"]