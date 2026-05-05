FROM node:alpine AS development

WORKDIR /app

COPY package.json pnpm-lock.yaml tsconfig.json nest-cli.json ./

RUN npm i -g pnpm --no-fund --no-audit && npm cache clean --force && pnpm i --frozen-lockfile

COPY apps/auth ./apps/auth
COPY libs ./libs

RUN cd apps/auth && npx prisma generate && cd /app && ./node_modules/.bin/nest build auth

FROM node:alpine AS production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /app

COPY --from=development /app/apps/auth/package.prod.json ./package.json
COPY --from=development /app/apps/auth/prisma ./prisma/
COPY --from=development /app/apps/auth/prisma.config.ts ./prisma.config.ts

RUN npm install --omit=dev --ignore-scripts && npm cache clean --force

COPY --from=development /app/dist ./dist

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/apps/auth/main.js"]