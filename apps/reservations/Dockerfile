FROM node:alpine AS development

WORKDIR /app

COPY package.json pnpm-lock.yaml tsconfig.json nest-cli.json ./

RUN npm i -g pnpm --no-fund --no-audit && npm cache clean --force && pnpm i --frozen-lockfile

COPY apps/reservations ./apps/reservations
COPY libs ./libs

RUN cd apps/reservations && npx prisma generate && cd /app && ./node_modules/.bin/nest build reservations

FROM node:alpine AS production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /app

COPY --from=development /app/apps/reservations/package.prod.json ./package.json
COPY --from=development /app/apps/reservations/prisma ./prisma/
COPY --from=development /app/apps/reservations/prisma.config.ts ./prisma.config.ts

RUN npm install --omit=dev --ignore-scripts && npm cache clean --force

COPY --from=development /app/dist ./dist

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/apps/reservations/main.js"]