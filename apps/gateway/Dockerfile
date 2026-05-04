FROM node:alpine AS development

WORKDIR /app

COPY package.json pnpm-lock.yaml tsconfig.json nest-cli.json ./

RUN npm i -g pnpm --no-fund --no-audit && npm cache clean --force && pnpm i --frozen-lockfile

COPY apps/gateway ./apps/gateway
COPY apps/gateway/tsconfig.app.json ./apps/gateway/tsconfig.app.json
COPY libs ./libs

RUN ./node_modules/.bin/nest build gateway

FROM node:alpine AS production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /app

COPY apps/gateway/package.prod.json ./package.json

RUN npm install --omit=dev --ignore-scripts && npm cache clean --force

COPY --from=development /app/dist ./dist

CMD ["node", "dist/apps/gateway/main.js"]