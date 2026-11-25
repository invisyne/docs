# syntax=docker/dockerfile:1

# Stage 1: build
FROM node:22-bookworm-slim AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

# Optional: build a single-product site (e.g. DOCS_PRODUCT=edge for an offline
# Edge documentation image). Empty = full documentation.
ARG DOCS_PRODUCT=
ENV DOCS_PRODUCT=$DOCS_PRODUCT
# Optional: serve the site under a sub-path (e.g. DOCS_BASE=/docu when the device
# proxy publishes it at /docu/). Empty = served from the root.
ARG DOCS_BASE=
ENV DOCS_BASE=$DOCS_BASE
RUN if [ -n "$DOCS_PRODUCT" ]; then node scripts/filter-product.js "$DOCS_PRODUCT"; fi

ARG RELEASE_NOTES_PATH=
RUN if [ -n "$RELEASE_NOTES_PATH" ]; then \
      RELEASE_NOTES_PATH="$RELEASE_NOTES_PATH" node scripts/generate-changelogs.js; \
    else \
      mkdir -p /release-notes && RELEASE_NOTES_PATH=/release-notes node scripts/generate-changelogs.js || true; \
    fi \
 && npx astro build

# Stage 2: serve
FROM nginx:1.27-alpine

ARG DOCS_BASE=
# The site is built for DOCS_BASE, so the files must also live below that path
COPY --from=builder /app/dist /usr/share/nginx/html${DOCS_BASE}

COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN if [ -n "$DOCS_BASE" ]; then sed -i "s#/index.html;#${DOCS_BASE}/index.html;#" /etc/nginx/conf.d/default.conf; fi

EXPOSE 8080
