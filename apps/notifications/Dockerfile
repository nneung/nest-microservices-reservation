FROM node:alpine AS development

WORKDIR /app

COPY package.json pnpm-lock.yaml tsconfig.json nest-cli.json ./

RUN npm i -g pnpm --no-fund --no-audit && npm cache clean --force && pnpm i --frozen-lockfile

COPY apps/notifications ./apps/notifications
COPY apps/reservations/tsconfig.app.json ./apps/reservations/tsconfig.app.json
COPY libs ./libs

RUN ./node_modules/.bin/nest build notifications

FROM node:alpine AS production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /app

COPY apps/notifications/package.prod.json ./package.json

RUN npm install --omit=dev --ignore-scripts && npm cache clean --force

COPY proto proto
COPY --from=development /app/dist ./dist

CMD ["node", "dist/apps/notifications/main.js"]